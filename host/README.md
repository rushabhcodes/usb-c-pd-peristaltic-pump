# Python host interface

Python ≥3.11 and pinned pyserial 3.5. No GUI, automatic device selection or
reconnect/retry/resume. New connections first send STOP, and counter/uptime
rollback poisons an existing session so a reset between dose segments cannot
resume a dispense. A0 cannot drive a pump; the example run will be refused.

```sh
python3 -m venv .venv
.venv/bin/pip install -e ./host
.venv/bin/pumpctl list
.venv/bin/pumpctl --port /dev/ttyACM0 info
.venv/bin/pumpctl --port /dev/ttyACM0 run --arm --duty 60 --duration-ms 2500
.venv/bin/pumpctl simulate-mass
```

Use an explicit port; a private-test VID/PID is not unique. `info` checks the
flash-derived device identity. The `Pump` context starts a heartbeat worker and
always attempts STOP before closing. Failed/mismatched transactions poison that
session; there is no implicit retry. Device deadlines/watchdog remain independent
of host cleanup. `arm` at the CLI holds an armed connection until Ctrl-C, then
stops. An isolated CLI `arm` does not create a persistent unattended session.

```python
from pumpctl import Pump
with Pump('/dev/ttyACM0') as pump:
    pump.arm()  # explicit operator action; rejected by disabled A0
    result = pump.run(duty_pct=60, duration_ms=2500)
```

Open-loop volume is an **estimate** at one measured pump/tubing/duty operating
point. Prime with water and measure flow/repeatability first. `calibrate` stores
user measurements and an explicitly validated duration range; `dose` checks the
exact device/pump/tubing key and refuses nonfinite/negative values and duration
extrapolation. No accuracy percentage is claimed. Changing tubing, pressure,
liquid or duty invalidates the operating point.

`pumpctl.mass.Scale` is a transport-independent adapter returning calibrated
`WeightSample` values in grams with host-monotonic sample timestamps. A fresh branch/PR check found the companion firmware in open PR #2;
`CompanionScale` now implements its actual V1 ASCII commands/JSON sample protocol
and host calibration format. See [the pinned interface](../research/companion-interface.md).
Its calibration requires a manually verified physical device label because V1
has no reliable USB serial. Container tare is a temporary relative zero and
never rewrites the load-cell calibration. `dispense_mass` requires explicit arming,
a stable tare, fresh increasing timestamps and finite calibrated grams. It uses
250 ms segments, settle periods, a coast margin, a 10 s total motor-run limit,
30 s total deadline, 250 g target ceiling, 2 g overshoot cap and conservative
jump/no-flow aborts. Those limits are provisional bench assumptions, not measured
pump characteristics. Any error aborts without retry and attempts STOP.

`simulate-mass` reports `simulation:true`: the artificial 50 g result is not a
physical performance measurement. No real closed-loop dispense was demonstrated.

Run `./firmware/tests/run.sh`, build `firmware/tests/sim_server.c` as described in
the firmware README, then `.venv/bin/python -m unittest discover -s host/tests -v`.
Tests use the actual C parser/state machine with simulated inputs and mocked scale
faults; they require no hardware.

A later qualified bench setup can select both ports explicitly:

```sh
pumpctl --port /dev/ttyACM0 mass --arm --scale-port /dev/ttyACM1 \
  --scale-device-id fixture-01 --scale-calibration fixture-01.json --target-g 50
```

The adapter drains stop/start acknowledgements before establishing sample timing.
After each segment it checks every queued sample and uses the newest within a
bounded drain, so 10/80 SPS streaming does not accumulate one sample per segment.
It converts counts with the existing signed counts-per-gram factor and aborts on
saturation, timeout, duplicate/gapped sequence, reset, newly dropped samples or
growing sample backlog. Calibration and firmware protocol stability still need
physical validation. A0 rejects motor arming, including through this command.
