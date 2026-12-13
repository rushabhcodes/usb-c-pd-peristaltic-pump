#ifndef PUMP_DRIVE_H
#define PUMP_DRIVE_H
#include <stdbool.h>
typedef enum { DRIVE_ENABLE, DRIVE_PWM, DRIVE_REVERSE } drive_signal;
typedef void (*drive_write)(void *, drive_signal, unsigned);
typedef struct { bool previous_request, enabled; drive_write write; void *context; } pump_drive;
// Call with interrupts disabled in the HAL. Repeated duty updates preserve the
// enable level: they MUST NOT create a fresh edge on the hardware rearm latch.
void pump_drive_apply(pump_drive *, bool qualified, bool request, bool stop_released,
                      bool stop_pending, unsigned duty);
#endif
