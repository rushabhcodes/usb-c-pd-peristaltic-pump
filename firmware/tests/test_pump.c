#include "pump.h"
#include <assert.h>
#include <stdio.h>
#include <string.h>
static bool enabled; static unsigned duty;
static void output(void *unused, bool e, unsigned d) { (void)unused; enabled=e; duty=d; }
static pump_inputs good={true,true,true,true,true,true,true};
static char reply[768];
static void cmd(pump *p,const char *s,uint32_t t) { pump_handle(p,s,t,good,reply,sizeof reply); }
static void arm(pump *p,uint32_t t) {
 cmd(p,"{\"v\":1,\"id\":\"1\",\"cmd\":\"heartbeat\"}",t);
 cmd(p,"{\"v\":1,\"id\":\"2\",\"cmd\":\"arm\"}",t); assert(p->state==ARMED);
}
static const char *run="{\"v\":1,\"id\":\"3\",\"cmd\":\"run\",\"direction\":\"forward\",\"duty_pct\":60,\"duration_ms\":500}";
int main(void) {
 pump gate;pump_init(&gate,output,NULL,"gate-test");arm(&gate,0);cmd(&gate,run,0);
 pump_inputs gate_failed=good;gate_failed.gate_ack=false;
 pump_tick(&gate,2,gate_failed);assert(gate.state==FAULT && !enabled && !strcmp(gate.reason,"hardware_gate"));
 pump p; pump_init(&p,output,NULL,"test"); assert(!enabled && p.state==DISARMED);
 cmd(&p,run,0); assert(p.state==DISARMED && strstr(reply,"not_armed"));
 arm(&p,0); cmd(&p,run,0); assert(enabled && duty==0);
 pump_tick(&p,2,good); assert(duty==60);
 cmd(&p,run,10); assert(p.state==RUNNING && p.started_ms==0 && strstr(reply,"duplicate_run"));
 pump_tick(&p,500,good); assert(!enabled && p.state==DISARMED && !strcmp(p.reason,"completed"));
 arm(&p,501); cmd(&p,run,501); assert(!enabled && p.state==ARMED); // never redose
 pump_tick(&p,1501,good); assert(p.state==FAULT && !enabled);
 cmd(&p,"{\"v\":1,\"id\":\"4\",\"cmd\":\"stop\"}",1501); assert(p.state==FAULT);
 cmd(&p,"{\"v\":1,\"id\":\"5\",\"cmd\":\"heartbeat\"}",1502);
 cmd(&p,"{\"v\":1,\"id\":\"6\",\"cmd\":\"arm\"}",1502); assert(p.state==FAULT);
 cmd(&p,"{\"v\":1,\"id\":\"7\",\"cmd\":\"clear_fault\"}",1502); assert(p.state==DISARMED);
 // All independent interlocks stop an in-progress run and latch, including detach.
 for (unsigned k=0;k<6;k++) {
  pump_init(&p,output,NULL,"test");arm(&p,100);cmd(&p,run,100);
  pump_inputs bad=good;
  switch(k) {case 0:bad.usb_connected=false;break;case 1:bad.stop_released=false;break;
   case 2:bad.pd_ok=false;break;case 3:bad.driver_ok=false;break;
   case 4:bad.feedback_ok=false;break;default:bad.board_qualified=false;}
  pump_tick(&p,101,bad);assert(!enabled && p.state==FAULT);
  pump_tick(&p,102,good);assert(p.state==FAULT);
 }
 // Wraparound: elapsed arithmetic is modulo 2^32, durations are < 2^31.
 pump_init(&p,output,NULL,"test");arm(&p,UINT32_MAX-100);cmd(&p,run,UINT32_MAX-100);
 pump_tick(&p,399,good);assert(!enabled && p.state==DISARMED);
 // Strict parser: duplicates, types, overflow, nesting, embedded NUL, trailing data.
 const char *bad[]={"{}","[]","{\"v\":1,\"id\":\"1\",\"cmd\":\"stop\",\"cmd\":\"run\"}",
 "{\"v\":true,\"id\":\"1\",\"cmd\":\"stop\"}","{\"v\":1,\"id\":\"01\",\"cmd\":\"stop\"}",
 "{\"v\":1,\"id\":\"1\",\"cmd\":\"stop\"}x","{\"v\":1,\"id\":\"4294967296\",\"cmd\":\"stop\"}",
 "{\"v\":1,\"id\":\"1\",\"cmd\":{}}","{\"v\":1,\"id\":\"1\",\"cmd\":\"st\\u006fp\"}",
 "{\"v\":01,\"id\":\"1\",\"cmd\":\"stop\"}"};
 for (unsigned k=0;k<sizeof bad/sizeof *bad;k++) {
  pump_init(&p,output,NULL,"test");arm(&p,0);cmd(&p,run,0);cmd(&p,bad[k],1);
  assert(!enabled && p.state==FAULT && strstr(reply,"invalid_frame"));
 }
 pump_init(&p,output,NULL,"test");arm(&p,0);cmd(&p,run,0);
 for(unsigned k=0;k<256;k++) assert(!pump_feed(&p,'x',1,good,reply,sizeof reply));
 assert(!enabled && p.state==FAULT);
 assert(pump_feed(&p,'\n',2,good,reply,sizeof reply));assert(strstr(reply,"frame_too_long"));
 // Malformed input flood has finite work; next valid STOP still parses.
 const char *stop="{\"v\":1,\"id\":\"9\",\"cmd\":\"stop\"}\n";
 for(const char *s=stop;*s;s++) pump_feed(&p,*s,3,good,reply,sizeof reply);
 assert(strstr(reply,"\"id\":\"9\"") && !enabled);
 // Boundary validation includes the full 30 s deadline while heartbeats continue.
 const unsigned durations[]={0,9,10,30000,30001};
 for(unsigned k=0;k<5;k++) {
  pump_init(&p,output,NULL,"test");arm(&p,0);
  char frame[256];snprintf(frame,sizeof frame,"{\"v\":1,\"id\":\"3\",\"cmd\":\"run\",\"direction\":\"forward\",\"duty_pct\":90,\"duration_ms\":%u}",durations[k]);
  cmd(&p,frame,0);
  assert((p.state==RUNNING)==(durations[k]>=10 && durations[k]<=30000));
 }
 pump_init(&p,output,NULL,"test");arm(&p,0);
 cmd(&p,"{\"v\":1,\"id\":\"3\",\"cmd\":\"run\",\"direction\":\"forward\",\"duty_pct\":90,\"duration_ms\":30000}",0);
 for(uint32_t t=900;t<30000;t+=900)cmd(&p,"{\"v\":1,\"id\":\"4\",\"cmd\":\"heartbeat\"}",t);
 pump_tick(&p,30000,good);assert(p.state==DISARMED && !enabled);
 // Deterministic adversarial binary stream, under ASan/UBSan, including NUL/overflow.
 uint32_t seed=0x71234567;
 for(unsigned frame=0;frame<2000;frame++) {
  pump_init(&p,output,NULL,"test");
  for(unsigned n=0;n<300;n++) {
   seed=1664525u*seed+1013904223u;
   pump_feed(&p,(char)(seed>>24),n,good,reply,sizeof reply);
  }
  pump_feed(&p,'\n',300,good,reply,sizeof reply);assert(!enabled);
 }
 puts("pump core: parser, interlocks, timing, replay and overflow checks passed");
}
