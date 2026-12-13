# Final A1 fabrication review

The current routed board supersedes the failed 179-trace candidate. Editable
TSX remains authoritative. The native tsci build has zero error records, 557
traces, 248 through vias and four copper regions (one continuous L2 GND and
three top thermal regions). Placement, source, pin specification, schematic
placement, routing difficulty, shorts and PCB style checks pass. Twenty circuit
tests (11,942 assertions) pass; these include USB geometry/reference, MCU bypass,
source/domain/pin checks and exact import provenance/copper comparisons.

## Actual routing and power review

The pinned native capacity router could not finish this dense design. The
standard KiCad DSN -> FreeRouting SES route is now reproducible through format
adapters; tsci still generates and checks the final native board. There is no
custom path-search router and no editing of generated Circuit JSON. FreeRouting
reports zero open connections and zero violations. Existing-via through-pad
contacts preserve actual copper/drills and are independently checked against
final L2. See routing/README.md and the original session/log.

Buck VCC now has only its specified local bypass, with no optocoupler load.
VOM618A-3T low-current optocouplers and host-side 15k pullup replace the original
CTR assumption. The exact 25 C datasheet bounds and conservative connected-PD
current screening assumption are recorded in a1-power-layout-review.json;
temperature/aging and real connected operation require prototype validation.
Critical buck/eFuse/driver loops and all 14 high-current feed paths pass explicit
geometry/connectivity checks. Main high-current paths use 1.5 mm copper with
short authored pin necks; a separate KiCad graph audit excludes thin router
fallbacks. RP2040 bypass length limits remain unchanged, including the 3.6 mm
core path. USB4105 lands now follow the physical 12-land manufacturer drawing.
The USB pair model is 86.08 ohms on JLC04161H-7628, with continuous final L2.

## Fabrication scope and remaining work

The bare-PCB package has four copper layers, two masks, two silkscreens, the
closed 60 mm outline and separate PTH/NPTH drill files. All 265 plated features
(including eight shell slots) and eight NPTHs reconcile to the final native
source. The package contains unchanged real tsci output, not a mockup. Fabricator
CAM/stackup/impedance acceptance is a normal pre-order step, not yet a quotation
or order. Detailed requirements are in output/fabrication/README.md.

This review does not approve PCBA or production use. Y1 supplier pickup/pin-1
rotation and consignment/manual placement must be resolved with the assembler.
All assembly polarity/rotation/paste assumptions require assembly DFM. Public
USB identity, live STUSB NVM/readback, PD fallback/detach/backfeed, STOP/latch,
watchdog, stall/regen/thermal, USB and dosing performance remain physical
prototype gates. Public firmware remains disabled accordingly. No merge, order,
release or package publication has occurred.
