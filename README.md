# USB-C PD Peristaltic Pump Controller

A1 is a 60 x 60 mm, four-layer tsCircuit development candidate for one external
12 V brushed-DC peristaltic pump. It has separate USB-C PD power and USB CDC data,
RP2040, STUSB4500, TPS26600 protection, LMR33630 buck, DRV8876, a hardware
stop/rearm latch and powered-off ADC isolation.

**A1 is not fabrication ready.** The current native build has 179 traces,
201 disconnected ports and final copper violations. Authored MCU/USB paths pass
local checks; autorouted vias break the USB reference. The buck VCC optocoupler
load and remaining power/assembly review must be corrected. Offline NVM preparation
and complete readback comparison exist; live programming is untested. Default firmware keeps actuation disabled and USB
disconnected pending qualification and a legitimate production USB identity.
No assembled hardware or physical dosing was validated.

Editable source is [index.circuit.tsx](index.circuit.tsx), with helpers under src/.
Genuine CLI snapshots are in [output/__snapshots__](output/__snapshots__); all eight
schematic sheets are in [output/schematic](output/schematic). These are review
artifacts, not production files.

Read [the A1 engineering review](research/a1-design-review.md) and
[actual A1 validation](output/a1-validation.json). Earlier A0 decisions/checks are
historical; A0 had an open power path.

Bun 1.4.5 and tscircuit 0.0.3341 are pinned:

```sh
bun install --frozen-lockfile
bun run typecheck
bun run check:netlist
bun run check:placement
bun run build                 # currently nonzero: routing is incomplete
bun run review:export
bun test tests
bun run snapshot:test
```

The CLI estimate correction is documented in [patches](patches/README.md).
Source connectivity tests do not certify routed copper.

Firmware build/protocol and Python CLI/calibration/companion integration are in
[firmware](firmware/README.md) and [host](host/README.md). The companion adapter
targets usb-c-load-cell PR #2 at cfc676dcc947cdb352d09067daaf5fc1d4779da3.

The product proposal generator adds actual renders and batch estimates to the
requested handbook form. Unit cost, target price and dependent profit fields
remain blank. PDFs stay local for the user. Offline estimates are not supplier
quotations or purchasing approval.

No PR was merged, no components ordered, and no package or release published.
