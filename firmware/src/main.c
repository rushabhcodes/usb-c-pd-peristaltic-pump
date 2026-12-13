#include <string.h>
#include "pico/stdlib.h"
#include "pico/unique_id.h"
#include "hardware/pwm.h"
#include "hardware/watchdog.h"
#include "hardware/sync.h"
#include "tusb.h"
#include "pump.h"
#include "board.h"
#include "drive.h"

static pump controller;
static volatile bool stop_pending;
static void write_drive(void *context,drive_signal signal,unsigned value) {
 (void)context;
 if(signal==DRIVE_ENABLE)gpio_put(PIN_ENABLE_REQUEST,value);
 else if(signal==DRIVE_PWM)pwm_set_gpio_level(PIN_IN1,(uint16_t)(6250u*value/100u));
 else gpio_put(PIN_IN2,false);
}
static pump_drive drive={.write=write_drive};
static void output(void *context,bool enable,unsigned duty) {
 (void)context;
 uint32_t interrupt_state=save_and_disable_interrupts();
 pump_drive_apply(&drive,BOARD_ACTUATION_QUALIFIED,enable,gpio_get(PIN_STOP_N),stop_pending,duty);
 restore_interrupts(interrupt_state); // A pending stop edge runs before returning to the loop.
}
static pump_inputs inputs(void) {
 return (pump_inputs){
  .usb_connected=PUMP_PRIVATE_USB_TEST && tud_mounted() && !tud_suspended() && tud_cdc_connected(),
  .stop_released=gpio_get(PIN_STOP_N),.driver_ok=gpio_get(PIN_FAULT_N),
  .pd_ok=gpio_get(PIN_PD_QUALIFIED),.feedback_ok=BOARD_FEEDBACK_QUALIFIED,
  .board_qualified=BOARD_ACTUATION_QUALIFIED,.gate_ack=gpio_get(PIN_ARM_LATCH)
 };
}
static void trip(const char *reason) { pump_stop(&controller,reason,true); }
void tud_umount_cb(void) {trip("usb_disconnected");}
void tud_suspend_cb(bool remote_wakeup_en) {(void)remote_wakeup_en;trip("usb_suspended");}
void tud_cdc_line_state_cb(uint8_t itf,bool dtr,bool rts) {(void)itf;(void)rts;if(!dtr)trip("host_closed");}
static void stop_irq(uint gpio,uint32_t events) {
 (void)gpio;(void)events;stop_pending=true;
 gpio_put(PIN_ENABLE_REQUEST,false);pwm_set_gpio_level(PIN_IN1,0);gpio_put(PIN_IN2,false);
}
int main(void) {
 const unsigned outputs[]={PIN_ENABLE_REQUEST,PIN_IN1,PIN_IN2,PIN_STATUS_LED};
 for(unsigned i=0;i<4;i++){gpio_init(outputs[i]);gpio_put(outputs[i],false);gpio_set_dir(outputs[i],GPIO_OUT);}
 const unsigned ins[]={PIN_STOP_N,PIN_FAULT_N,PIN_PD_QUALIFIED,PIN_ARM_LATCH};
 for(unsigned i=0;i<4;i++){gpio_init(ins[i]);gpio_set_dir(ins[i],GPIO_IN);gpio_pull_down(ins[i]);}
 // STOP_N/nFAULT use external pullups; PD qualification retains its pulldown.
 gpio_disable_pulls(PIN_STOP_N);gpio_disable_pulls(PIN_FAULT_N);
 gpio_set_function(PIN_IN1,GPIO_FUNC_PWM);
 uint slice=pwm_gpio_to_slice_num(PIN_IN1);pwm_config cfg=pwm_get_default_config();
 pwm_config_set_wrap(&cfg,6249);pwm_init(slice,&cfg,true);
 char identity[2*PICO_UNIQUE_BOARD_ID_SIZE_BYTES+1];pico_get_unique_board_id_string(identity,sizeof identity);
 pump_init(&controller,output,NULL,identity);
 gpio_set_irq_enabled_with_callback(PIN_STOP_N,GPIO_IRQ_EDGE_FALL,true,stop_irq);
 tusb_init();
 if(!PUMP_PRIVATE_USB_TEST)tud_disconnect();
 watchdog_enable(500,false);
 char reply[768];
 while(true) {
  if(stop_pending){pump_stop(&controller,"local_stop",true);stop_pending=false;}
  uint32_t now=to_ms_since_boot(get_absolute_time());pump_inputs in=inputs();
  pump_tick(&controller,now,in);
  if(PUMP_PRIVATE_USB_TEST)tud_task();
  // Fixed byte budget bounds parser work, even under a hostile USB stream.
  for(unsigned n=0;n<32 && in.usb_connected && tud_cdc_available();n++) {
   int ch=tud_cdc_read_char();if(ch<0)break;
   if(pump_feed(&controller,(char)ch,now,in,reply,sizeof reply)) {
    size_t len=strlen(reply);
    if(tud_cdc_write_available()>=len+1) {tud_cdc_write(reply,(uint32_t)len);tud_cdc_write_char('\n');tud_cdc_write_flush();}
    else pump_stop(&controller,"usb_tx_backpressure",true);
   }
   pump_tick(&controller,to_ms_since_boot(get_absolute_time()),inputs());
  }
  gpio_put(PIN_STATUS_LED,controller.state==RUNNING || (controller.state==FAULT && (now/125u)%2u));
  watchdog_update();sleep_us(100);
 }
}
