#ifndef PUMP_H
#define PUMP_H
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
#define PUMP_MAX_FRAME 255u
#define PUMP_MAX_RUN_MS 30000u
#define PUMP_HEARTBEAT_MS 1000u
#define PUMP_WAKE_MS 2u

typedef enum { DISARMED, ARMED, RUNNING, FAULT } pump_state;
typedef struct {
    bool usb_connected, stop_released, pd_ok, driver_ok, feedback_ok, board_qualified, gate_ack;
} pump_inputs;
typedef void (*pump_output)(void *context, bool enable, unsigned duty_pct);
typedef struct {
    pump_state state;
    const char *reason, *identity;
    uint32_t sequence, last_run_id, heartbeat_ms, started_ms, duration_ms;
    bool heartbeat_seen;
    unsigned duty_pct;
    pump_output output;
    void *context;
    char frame[PUMP_MAX_FRAME + 1];
    size_t used;
    bool overflow;
} pump;
void pump_init(pump *, pump_output, void *, const char *identity);
void pump_tick(pump *, uint32_t now, pump_inputs);
void pump_stop(pump *, const char *reason, bool latch);
// Valid protocol is a strict, flat JSON subset; no allocation or recursion.
void pump_handle(pump *, const char *frame, uint32_t now, pump_inputs,
                 char *reply, size_t capacity);
// Returns true when reply contains a complete response. Overflow stops immediately.
bool pump_feed(pump *, char byte, uint32_t now, pump_inputs, char *, size_t);
const char *pump_state_name(pump_state);
#endif
