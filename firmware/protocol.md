# CDC JSON protocol v1

One ASCII JSON object per newline, at most **255 bytes before newline**. No
arrays, nested objects, escaped strings, duplicate/unknown fields, booleans in
numeric fields, nonfinite numbers, fractions or exponent notation. These are
intentional restrictions on the JSON wire subset. CR/space/tab whitespace is
accepted. Overlong or embedded-NUL frames stop immediately and discard through
the next newline. Malformed commands during armed/running operation latch a
protocol fault. The stop path does not wait for a run deadline.

Every request has integer `v:1`, decimal-string `id` in `1..4294967295`, and `cmd`.
Commands other than `run` permit exactly those three fields:
`info`, `status`, `heartbeat`, `arm`, `stop`, `clear_fault`.

```json
{"v":1,"id":"1","cmd":"heartbeat"}
{"v":1,"id":"2","cmd":"arm"}
{"v":1,"id":"3","cmd":"run","direction":"forward","duty_pct":60,"duration_ms":2500}
{"v":1,"id":"4","cmd":"stop"}
```

Run additionally requires direction `forward`, integer duty 1–90 and integer
duration 10–30000 ms. It requires armed state, a heartbeat younger than 1000 ms
and every hardware interlock. Heartbeat is normally sent every 250 ms. No queued
motion and no automatic arming/retries/reconnect resume. The default A1 build rejects arming because hardware/feedback qualification
is still false. A hardware latch acknowledgement is required after the wake
period; a lost latch faults even if a short external fault pulse was missed.

Accepted run IDs must strictly increase within one boot. Any run ID ≤ the last
accepted ID returns `duplicate_run` and cannot begin or extend a dose, including
after completion. This high-water mark has no bounded-cache eviction. `info`
returns `last_run_id`; a newly connected host starts IDs above that value. IDs
must not wrap; reconnect does not reset the counter. A reset boots disarmed.

Every completed frame produces a reply with `v`, `type:"reply"`, matching string
`id`, boolean `ok`, `error` (empty string on success), `state`, `reason`,
`sequence`, `uptime_ms`, `last_run_id`, `elapsed_ms`, `pd_ok`, `qualified`,
`current_ma:null`, `motor_mv:null`, `device_id`, `firmware`, `hardware` and
`max_run_ms`. Invalid uncorrelatable frames use `id:null`.

States: `disarmed`, `armed`, `running`, `fault`. Normal completion is
`disarmed/completed`; fault/reset/disconnect is distinguishable through state,
reason, last run ID and monotonic sequence/uptime within the boot. Times use
unsigned 32-bit milliseconds. `stop` always disables outputs and preserves any
latched fault. `clear_fault` only returns to disarmed, never armed. Invalid run
arguments while armed/running also disarm/latch; duplicate run retries leave an
existing bounded run's original deadline intact.

No physical current or voltage calibration exists. Optional load-cell mass data
belongs to a separate USB device and host adapter; no scale wire protocol is
invented here.
