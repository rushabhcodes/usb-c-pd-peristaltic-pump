> Historical A0 notes. Current A1 source and open issues: [a1-design-review.md](a1-design-review.md).

# A0 electrical review

A0 is a **disabled development capture**, not a functioning controller or a
manufacturing release. TSX is canonical. No PCB or pump was assembled or tested.
The first review covers actual supplier footprints, wiring and placement.

| Block | Implemented | Still blocks fabrication/actuation |
|---|---|---|
| PD | STUSB4500QTR, CC/dead-battery ties, local decoupling, resistive sense/discharge, separate I2C programming header | NVM image/readback; 15 V/2 A contract validation; attach/current/actual-voltage qualification; reverse-blocking switch/eFuse, UV/OV, fuse, TVS, inrush and discharge design |
| Buck | LMR33630ADDAR, bootstrap/VCC network, 12 V divider, SRP7028A-100M, input/output capacitors | Enable pulled LOW; exact capacitor MPNs/effective capacitance, transient response, thermal and return layout |
| Motor | DRV8876PWPR, charge pump, PWM-mode control, current regulation network, motor connector | Sleep pulled LOW with no high source; hardware stop/enable latch, regenerative-energy clamp and thermal qualification |
| USB/MCU | Separate data USB-C, dual Rd, ESD, AP2112, RP2040, 2 MB flash, 12 MHz crystal, SWD/BOOT/RESET | USB impedance/ESD layout, inrush/suspend/backfeed measurements, production VID/PID, clock/flash recovery bench checks |
| Telemetry | Local IPROPI test point, nFAULT input | IPROPI is deliberately isolated from the ADC pending powered-off analog isolation; no motor-voltage divider yet |

## Fail-off boundaries

`PD_RAW` and `PD_PROTECTED` have **no connection** in A0. Do not bridge them.
`BUCK_EN` is pulled down. `DRV_SLEEP` has only its driver input and 10 kΩ
pulldown. `ENABLE_REQUEST` goes to a test point, not the driver. `PD_QUALIFIED`
and `CURRENT_ADC` are held low; they do not pretend to be valid measurements.
The firmware A0 definition separately prohibits actuation.

The local STOP switch currently reports to firmware. Its direct hardware inhibit
and latched rearm gate remain unimplemented. A0's permanent hardware inhibition
is the reason this incomplete stop path cannot energize a motor. Replacing the
inhibition requires a new reviewed circuit and fault tests, not a jumper or a
firmware flag change.

Host 5 V, PD VBUS, 3.3 V and the motor rail remain distinct nets with shared GND.
No PD status or I2C signal is connected to the unpowered host domain. nFAULT is
open drain with a host-side pullup. DRV control inputs tolerate input voltage
before VM per TI §7.3.2; power sequencing still needs bench verification.

## Component choices and footprint provenance

Supplier codes in the brief were treated as candidates. Exact and broader
`tsci search --jlcpcb` queries are retained in `evidence/`. C841384 and C575551
import successfully even when exact-name search returns nothing. Direct supplier
JSON-LD confirms current listings for the buck and driver. Assembly eligibility
and a quote remain unverified. ST's direct page returned HTTP 429; its cached
catalogue result is not a fresh JLC stock check. A subsequent direct LCSC listing
confirmed STUSB4500QTR in stock (4,013 displayed units); JLC assembly eligibility
still requires a quote.

Core ICs use `tsci import --use-exact-footprint` after the automatic footprinter
conversion emitted numbered-pad mismatch warnings. The DRV import's four
unfilled vias inside the exposed pad were removed, retaining its numbered pads;
thermal stitching/heat spreading still needs a reviewed layout. Driver bypass
and charge-pump capacitors were moved adjacent to the exact package power pins;
loop geometry and return paths still require manufacturer-layout review. Mounting-hole drill clearance
is captured; screw-head, standoff and enclosure clearances are not qualified. No via-in-pad
fabrication allowance was silently enabled. USB receptacles are represented as connectors; missing VM/ESD power and driver
EP attributes were added from the manufacturer pin tables. Bare copper test
points are marked not for assembly. Generic 0603/1210 footprints are
provisional until exact rated passive MPNs are chosen. The crystal uses the
standard 3225 four-pad land pattern and Abracon's 1/3 signal, 2/4 case-ground
mapping; verify solder lands against the current vendor drawing before release.

Supplier CAD models were downloaded and inspected locally. Their redistribution
terms have not been established: binary vendor CAD is excluded from Git. TSX
retains observed public CDN URLs and `model-provenance.json` records hashes.
No manufacturer PDF or reference-design artwork is copied into this repository.
Circuits were derived from the cited datasheets. No project-wide software or
hardware redistribution licence has yet been selected by the owner.

## References reviewed

- ST STUSB4500 DS12499 rev 8, pin table and §§2.2, 6.1. VDD from raw VBUS;
  unused VSYS grounded. CC1DB/CC2DB join CC1/CC2; no parallel discrete Rd.
- TI LMR33630 SNVSAN3F, DDA pin table, §9.2 design equations and §11 layout.
- TI DRV8876 SLVSDS7B, PWP pin table, PWM truth table, IMODE and IPROPI equations.
- Raspberry Pi *Hardware design with RP2040*, power/flash/clock/USB sections.
- Abracon ABM8-272-T3 rev B, 12 MHz, CL 10 pF, ESR ≤50 Ω, 1 kΩ damping,
  15 pF loads per Raspberry Pi reference guidance. DigiKey lists this exact part;
  no JLC match was found. JLC assembly sourcing remains unresolved.
- Bourns SRP7028A: 10 µH ±20%, Irms 3.5 A, Isat 6 A at 20% inductance drop,
  DCR 85 mΩ maximum. Temperature/short-circuit behavior needs verification.

## Review gates

Netlist and independent pin/domain tests do not establish a routed or safe PCB.
See `validation.md` for actual command outcomes. Unrouted nets, copper shorts,
clearance/style violations, USB geometry, power/return placement, component
ratings, mechanical fit and every unfinished protection function block release.
The two-layer routing attempts failed, including shorts in staged copper. A0 now
uses four layers with an inner GND pour to improve return-path continuity and
breakout room; 40 × 50 mm is retained. Four layers do not by themselves qualify
power/thermal layout, USB impedance or the assembly process. Driver charge-pump
and bypass placement still require manufacturer-layout review.

No assembly/manufacturing quote is meaningful yet. Quantities 2/5/10/20/50/200
remain unquoted, with fabrication, assembly, programming/test, shipping and taxes
unknown. No carts, reservations, procurement requests or orders were created.
