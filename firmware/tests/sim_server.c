// Test-only stdin/stdout transport; all qualified inputs are simulated.
#include "pump.h"
#include <stdio.h>
#include <string.h>
#include <time.h>
static void output(void *ctx,bool enable,unsigned duty) {(void)ctx;(void)enable;(void)duty;}
static uint32_t now(void) {struct timespec t;timespec_get(&t,TIME_UTC);return (uint32_t)((uint64_t)t.tv_sec*1000+t.tv_nsec/1000000);}
int main(void) {
 pump p;pump_init(&p,output,NULL,"SIMULATED-PUMP");
 pump_inputs in={true,true,true,true,true,true,true};char line[1024],reply[768];
 while(fgets(line,sizeof line,stdin)) {
  if(!strcmp(line,"!reset\n")) {pump_init(&p,output,NULL,"SIMULATED-PUMP");puts("ok");fflush(stdout);continue;}
  if(!strcmp(line,"!pd_off\n")) {in.pd_ok=false;puts("ok");fflush(stdout);continue;}
  pump_handle(&p,line,now(),in,reply,sizeof reply);puts(reply);fflush(stdout);
 }
 return 0;
}
