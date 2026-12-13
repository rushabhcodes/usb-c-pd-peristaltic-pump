#include "pump.h"
#include <stdio.h>
#include <string.h>
#include <limits.h>

typedef struct { uint32_t v, id, duty, duration; char cmd[16], direction[16]; unsigned fields; } request;
static const unsigned ALL_REQUIRED = 7u, RUN_FIELDS = 63u;
static void ws(const char **s) { while (**s == ' ' || **s == '\t' || **s == '\r' || **s == '\n') ++*s; }
static bool string(const char **s, char *out, size_t size) {
    if (*(*s)++ != '"') return false;
    size_t n = 0;
    while (**s && **s != '"') {
        unsigned char c = (unsigned char)*(*s)++;
        // Protocol names/IDs are ASCII; escaped strings and controls are rejected.
        if (c < 32 || c > 126 || c == '\\' || n + 1 >= size) return false;
        out[n++] = (char)c;
    }
    if (**s != '"') return false;
    ++*s; out[n] = 0; return true;
}
static bool number(const char **s, uint32_t *out) {
    if (**s < '0' || **s > '9') return false;
    if (**s == '0' && (*s)[1] >= '0' && (*s)[1] <= '9') return false;
    uint32_t n = 0;
    do {
        unsigned d = (unsigned)(*(*s)++ - '0');
        if (n > (UINT32_MAX - d) / 10) return false;
        n = n * 10 + d;
    } while (**s >= '0' && **s <= '9');
    *out = n; return true;
}
static bool parse(const char *s, request *r) {
    memset(r, 0, sizeof *r);
    if (strlen(s) > PUMP_MAX_FRAME) return false;
    ws(&s); if (*s++ != '{') return false;
    for (unsigned i = 0; i < 6; ++i) {
        char key[20]; ws(&s);
        if (!string(&s,key,sizeof key)) return false;
        ws(&s); if (*s++ != ':') return false; ws(&s);
        unsigned mask = 0;
        if (!strcmp(key,"v")) { mask=1; if (!number(&s,&r->v)) return false; }
        else if (!strcmp(key,"id")) {
            char id[11]; const char *p;
            mask=2; if (!string(&s,id,sizeof id)) return false;
            p=id; if (!number(&p,&r->id) || *p || !r->id) return false;
        } else if (!strcmp(key,"cmd")) { mask=4; if (!string(&s,r->cmd,sizeof r->cmd)) return false; }
        else if (!strcmp(key,"direction")) { mask=8; if (!string(&s,r->direction,sizeof r->direction)) return false; }
        else if (!strcmp(key,"duty_pct")) { mask=16; if (!number(&s,&r->duty)) return false; }
        else if (!strcmp(key,"duration_ms")) { mask=32; if (!number(&s,&r->duration)) return false; }
        else return false;
        if (r->fields & mask) return false;
        r->fields |= mask; ws(&s);
        if (*s == '}') { ++s; ws(&s); return !*s && r->v == 1 && (r->fields & ALL_REQUIRED) == ALL_REQUIRED; }
        if (*s++ != ',') return false;
    }
    return false;
}
const char *pump_state_name(pump_state state) {
    static const char *names[] = {"disarmed","armed","running","fault"};
    return names[state];
}
void pump_init(pump *p, pump_output out, void *ctx, const char *identity) {
    memset(p,0,sizeof *p); p->reason="boot"; p->identity=identity; p->output=out; p->context=ctx;
    out(ctx,false,0);
}
void pump_stop(pump *p, const char *reason, bool latch) {
    // Never clear a latched fault through STOP, completion, or reconnect.
    p->output(p->context,false,0); p->duty_pct=0;
    if (p->state == FAULT && !latch) return;
    p->state = latch ? FAULT : DISARMED; p->reason=reason; ++p->sequence;
}
static const char *interlock(pump_inputs i) {
    if (!i.usb_connected) return "usb_disconnected";
    if (!i.stop_released) return "local_stop";
    if (!i.pd_ok) return "pd_invalid";
    if (!i.driver_ok) return "driver_fault";
    if (!i.feedback_ok) return "feedback_invalid";
    if (!i.board_qualified) return "board_unqualified";
    return NULL;
}
static bool fresh(pump *p, uint32_t now) { return p->heartbeat_seen && (uint32_t)(now-p->heartbeat_ms) < PUMP_HEARTBEAT_MS; }
void pump_tick(pump *p, uint32_t now, pump_inputs inputs) {
    if (!inputs.usb_connected) {
        p->heartbeat_seen=false;
        if (p->state == ARMED || p->state == RUNNING) pump_stop(p,"usb_disconnected",true);
    }
    if (p->state != ARMED && p->state != RUNNING) { p->output(p->context,false,0); return; }
    const char *fault=interlock(inputs);
    if (fault) { pump_stop(p,fault,true); return; }
    if (!fresh(p,now)) { pump_stop(p,"host_timeout",true); return; }
    if (p->state == RUNNING) {
        uint32_t elapsed=now-p->started_ms;
        if (elapsed >= p->duration_ms) pump_stop(p,"completed",false);
        else if (elapsed >= PUMP_WAKE_MS && !inputs.gate_ack) pump_stop(p,"hardware_gate",true);
        else p->output(p->context,true,elapsed < PUMP_WAKE_MS ? 0 : p->duty_pct);
    }
}
static void respond(pump *p, const request *r, const char *error, uint32_t now,
                    pump_inputs in, char *reply, size_t capacity) {
    char id[14]="null";
    if (r) (void)snprintf(id,sizeof id,"\"%lu\"",(unsigned long)r->id);
    (void)snprintf(reply,capacity,
        "{\"v\":1,\"type\":\"reply\",\"id\":%s,\"ok\":%s,\"error\":\"%s\","
        "\"state\":\"%s\",\"reason\":\"%s\",\"sequence\":%lu,\"uptime_ms\":%lu,"
        "\"last_run_id\":%lu,\"elapsed_ms\":%lu,\"pd_ok\":%s,\"qualified\":%s,"
        "\"current_ma\":null,\"motor_mv\":null,\"device_id\":\"%s\","
        "\"firmware\":\"0.2.0\",\"hardware\":\"A1\",\"max_run_ms\":30000}",
        id,error?"false":"true",error?error:"",pump_state_name(p->state),p->reason,
        (unsigned long)p->sequence,(unsigned long)now,(unsigned long)p->last_run_id,
        (unsigned long)(p->state==RUNNING ? (uint32_t)(now-p->started_ms) : 0),
        in.pd_ok?"true":"false",in.board_qualified?"true":"false",p->identity);
}
void pump_handle(pump *p, const char *frame, uint32_t now, pump_inputs in, char *reply, size_t capacity) {
    request r; const char *error=NULL;
    pump_tick(p,now,in);
    if (!parse(frame,&r)) {
        if (p->state==ARMED || p->state==RUNNING) pump_stop(p,"protocol_error",true);
        respond(p,NULL,"invalid_frame",now,in,reply,capacity); return;
    }
    bool run=!strcmp(r.cmd,"run");
    if (r.fields != (run ? RUN_FIELDS : ALL_REQUIRED)) error="unexpected_fields";
    else if (!strcmp(r.cmd,"stop")) pump_stop(p,"operator_stop",false);
    else if (!strcmp(r.cmd,"info") || !strcmp(r.cmd,"status")) { /* read only */ }
    else if (!strcmp(r.cmd,"heartbeat")) {
        p->heartbeat_ms=now; p->heartbeat_seen=in.usb_connected;
    } else if (!strcmp(r.cmd,"arm") || !strcmp(r.cmd,"clear_fault")) {
        error=interlock(in);
        if (!error && !fresh(p,now)) error="heartbeat_required";
        if (!error && p->state==RUNNING) error="busy";
        if (!error && !strcmp(r.cmd,"arm") && p->state==FAULT) error="fault_latched";
        if (!error) {
            p->state=!strcmp(r.cmd,"arm") ? ARMED : DISARMED;
            p->reason=!strcmp(r.cmd,"arm") ? "explicit_arm" : "fault_cleared";
            ++p->sequence; p->output(p->context,false,0);
        }
    } else if (run) {
        if (r.id <= p->last_run_id) error="duplicate_run";
        else if (p->state!=ARMED) error="not_armed";
        else if (strcmp(r.direction,"forward")) error="direction_unqualified";
        else if (r.duty<1 || r.duty>90 || r.duration<10 || r.duration>PUMP_MAX_RUN_MS) error="range";
        else if ((error=interlock(in))) { /* rejected */ }
        else if (!fresh(p,now)) error="heartbeat_required";
        else {
            p->last_run_id=r.id; p->started_ms=now; p->duration_ms=r.duration;
            p->duty_pct=r.duty; p->state=RUNNING; p->reason="bounded_run"; ++p->sequence;
            p->output(p->context,true,0); // wake before PWM; coast during tWAKE
        }
    } else error="unknown_command";
    if (error && (p->state==ARMED || p->state==RUNNING) && strcmp(error,"duplicate_run"))
        pump_stop(p,"command_rejected",true);
    respond(p,&r,error,now,in,reply,capacity);
}
bool pump_feed(pump *p, char byte, uint32_t now, pump_inputs in, char *reply, size_t capacity) {
    if (byte=='\n') {
        if (p->overflow) {
            p->overflow=false; p->used=0;
            respond(p,NULL,"frame_too_long",now,in,reply,capacity); return true;
        }
        p->frame[p->used]=0; p->used=0;
        pump_handle(p,p->frame,now,in,reply,capacity); return true;
    }
    if (p->overflow) return false;
    if (byte==0 || p->used==PUMP_MAX_FRAME) {
        p->overflow=true; p->used=0;
        if (p->state==ARMED || p->state==RUNNING) pump_stop(p,"protocol_error",true);
        return false;
    }
    p->frame[p->used++]=byte; return false;
}
