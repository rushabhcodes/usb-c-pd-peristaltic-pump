#include "drive.h"
#include <assert.h>
#include <stdio.h>
static unsigned edges,level,pwm;
static void write_pin(void *ctx,drive_signal pin,unsigned value) {
 (void)ctx;
 if(pin==DRIVE_ENABLE) {if(value && !level)++edges;level=value;}
 if(pin==DRIVE_PWM) {if(value)assert(level);pwm=value;}
 if(pin==DRIVE_REVERSE)assert(!value);
}
int main(void) {
 pump_drive d={.write=write_pin};
 pump_drive_apply(&d,true,false,true,false,0);assert(!level && !pwm);
 pump_drive_apply(&d,true,true,true,false,0);assert(edges==1 && level && !pwm);
 for(unsigned i=0;i<10000;i++)pump_drive_apply(&d,true,true,true,false,60);
 assert(edges==1 && pwm==60); // Actual HAL abstraction, not a mock of its implementation.
 pump_drive_apply(&d,true,true,false,true,60);assert(!level && !pwm);
 pump_drive_apply(&d,true,true,true,false,60);assert(!level && edges==1);
 pump_drive_apply(&d,true,false,true,false,0);
 pump_drive_apply(&d,true,true,true,false,60);assert(level && edges==2);
 pump_drive_apply(&d,false,true,true,false,60);assert(!level && !pwm);
 pump_drive_apply(&d,true,true,true,false,60);assert(!level && edges==2);
 puts("drive HAL: stable enable edge, forced stop and explicit rearm checks passed");
}
