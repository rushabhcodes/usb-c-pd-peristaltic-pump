#include "drive.h"
void pump_drive_apply(pump_drive *d,bool qualified,bool request,bool released,bool pending,unsigned duty) {
 const bool rising=request && !d->previous_request;
 d->previous_request=request;
 if(!qualified || !request || !released || pending || duty>90) {
  d->write(d->context,DRIVE_ENABLE,0); // Disable before changing PWM.
  d->write(d->context,DRIVE_PWM,0);d->write(d->context,DRIVE_REVERSE,0);
  d->enabled=false;return;
 }
 if(rising) {
  d->write(d->context,DRIVE_PWM,0);d->write(d->context,DRIVE_REVERSE,0);
  d->write(d->context,DRIVE_ENABLE,1);d->enabled=true;
 }
 // A forced stop while request stays high cannot auto-rearm after release.
 if(d->enabled)d->write(d->context,DRIVE_PWM,duty);
}
