# Companion load-cell interface inspected

Initial `main` contained only a README. A later branch/PR lookup found open
[PR #2](https://github.com/rushabhcodes/usb-c-load-cell/pull/2), inspected at
`cfc676dcc947cdb352d09067daaf5fc1d4779da3`. No changes or comments were made
to that repository. It remains unmerged and may change.

- [Actual wire protocol](https://github.com/rushabhcodes/usb-c-load-cell/blob/cfc676dcc947cdb352d09067daaf5fc1d4779da3/firmware/protocol.md): literal
  `info`, `start`, `stop` with LF; JSON V1 records, signed 24-bit `raw`,
  `seq`, `uptime_ms`, cumulative `dropped`, and `ok/saturated/timeout` status.
- [Host calibration contract](https://github.com/rushabhcodes/usb-c-load-cell/blob/cfc676dcc947cdb352d09067daaf5fc1d4779da3/host/loadcell/__init__.py):
  `device_id`, `tare_offset`, `counts_per_unit`, `unit`.
- Mass = `(raw - tare_offset) / counts_per_unit`; this adapter requires `unit=g`
  and a finite nonzero factor. No raw-count-as-mass or force/unit conversion.
- V1 info has no reliable unique serial. The operator must verify the physical
  scale/port and its host calibration label; matching the label alone cannot
  prove physical identity.

`host/pumpctl/companion.py` is independently implemented against these public
contracts, without vendoring upstream code. It synchronizes bounded command
replies, checks sample continuity and estimates sample time from synchronized
uptime plus host monotonic receipt. It detects growing backlog, but USB timing
is not a certified measurement timestamp. A container tare only applies a
temporary local mass offset; the original calibration file/factor stays intact.

Mock transport tests use the real documented record shapes, calibration,
sequence/uptime wrap, resets, gaps, dropped samples, status errors and stale
backlog, including bursts queued during a pump segment. Every intermediate
record is checked before the newest measurement is used. Neither physical device was available; no real mass dispense or
sensor accuracy was measured.
