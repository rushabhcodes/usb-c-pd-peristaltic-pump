> Historical review checkpoints below describe earlier failed routing attempts.
> The current result is in [the final fabrication review](final-fabrication-review.md)
> and [the native validation manifest](../output/a1-validation.json).

# A1 candidate - unfinished fabrication review

A1 is a genuine 60 x 60 mm, four-layer electrical/placement iteration. It is not
a fabrication release. TSX is editable source; generated route geometry was not
edited. Original A0 decisions and outputs remain in the earlier PRs/history.

## Captured electrical changes

- STUSB4500 POWER_OK2 and VBUS_EN_SNK each drive an optocoupler. Series output
  transistors permit TPS26600 only when both flags sink. POWER_OK2 alone is
  insufficient because ST documents that it can remain asserted after detach.
- TPS26600PWPR provides back-to-back reverse blocking, UV/OV window, controlled
  inrush, nominal 1.76 A current limit (6.8 kohm) and latch-off overload mode
  (402 kohm). FLT holds buck EN low until the protected path is enhanced.
- A verified Littelfuse 0466002.NRHF / C3105 2 A, 63 V fuse replaces the
  earlier 32 V capture. Datasheet: 50 A interrupt rating at 63 VDC; nominal cold
  resistance 31 milliohm and melting I2t 0.2326 A2s. Fuse/surge coordination
  and ambient derating still need prototype validation.
- VDD/sense resistors and 22 V zeners protect the PD controller separately from
  the raw-bus TVS. A Schottky bypass protects against reverse buck discharge.
- Buck output is nominal 11.989 V with 100 kohm / 9.1 kohm feedback. Input and
  output each have 100 uF / 25 V Panasonic polymer capacitors. The input also
  has two 10 uF / 50 V ceramics; output has two 22 uF / 25 V ceramics. The
  polymer's 80 uF tolerance minimum avoids assuming nominal MLCC capacitance
  survives DC bias. Stability and transient tests remain pending.
- Buck PG creates an isolated host-domain qualified-power input. An AND combines
  it with STOP and nFAULT; a 3.08 V / 200 ms supervisor participates in latch clear.
  A D flip-flop requires a fresh ENABLE_REQUEST rising edge after a fault. Sleep
  additionally requires enable high. GPIO20 reads the latch output.
- Firmware faults on missing latch acknowledgement after the 2 ms wake. Actual
  HAL code preserves enable during duty updates. Native tests exercise 10,000
  updates, forced stop, and explicit rearm without generating extra enable edges.
- TMUX1511 isolates both analog channels when host power is absent. Unused
  channels/controls are grounded. Current divider is 100 kohm / 100 kohm with a
  100 kohm ADC pulldown: enabled ratio 1/3, effective RIPROPI about 993.4 ohm,
  and nominal chop setting about 1.51 A at VREF=1.50 V. Mirror/rail errors remain.
- VM divider is 150 kohm / 10 kohm with 100 kohm ADC pulldown: enabled ratio
  2/35, giving 2.29 V at 40 V. Powered-off IPROPI divider stays below 2.875 V
  for the driver's 5.75 V pin bound, within TMUX's 3.6 V off-state range. Its
  specified 2 uA off leakage gives at most 0.2 V across the host pulldown.
  Current/voltage telemetry remains unqualified/null in firmware.
- Eighteen tented thermal vias are outside exposed pads. Local solid ground
  pours join them to the plane; no via-in-pad waiver was enabled. Manual clock
  routes retain the no-via/length constraints.

## Screening calculations, not measurements

At assumed 85% efficiency, 12 W motor output requires about 14.1 W before
protection losses; the 18 W startup case requires about 21.2 W. A fixed 15 V / 2 A
contract is required. PDO2 must be programmed 15 V / 2 A, PDO3 disabled, PDO1 5 V,
and POWER_OK mode 2. Review current matching and VBUS tolerances. Do not rely on
factory 1.5 A / three-PDO defaults. Programming/readback data is still unfinished.

100 nF eFuse slew gives roughly 13 ms at 15 V using TI's nominal 4.7 uA and
gain 24.6. At about 142 uF maximum nominal input bank, capacitor inrush is about
0.16 A. Buck startup charging of the maximum nominal output bank is about 0.70 A
at its 2.9 ms minimum soft-start; motor drive must stay off then. Parasitics and
physical transient behavior are not included in these first-order estimates.

## Release blockers and next work

1. The current native build reaches 179 traces / 226 vias and then exhausts CK.
   It leaves 201 disconnected ports and 61 additional DRC findings. Independent
   Gerber shorts and PCB style checks fail. Native per-phase success is not final
   DRC success; the partial autorouted copper must not be manufactured.
2. Twelve RP2040 bypass capacitors now have explicit power escapes/returns and
   tested conductor-length budgets including barrel depth. QSPI has six authored
   fanout vias. The USB pair stays on L1 at 0.27 mm width / 0.15 mm gap. JLC's
   calculator returns 86.08 ohms on JLC04161H-7628 (90 ohms +/-10% target).
   Authored-only checks pass, but final autorouting cuts the L2 reference: the
   exported-copper guard fails. Clock routes remain fixed.
3. On the fabrication-routing branch, buck VCC now supplies only its 1 uF /
   50 V capacitor. The PG-shunted optocoupler LED is fed from MOTOR_12V through
   6.8 kohm. Three VOM618A-3T optocouplers replace the earlier parts: their CTR
   and saturation are specified at 1 mA (25 C). The host pulldown is now 15 kohm
   to keep its load below the 0.25 mA saturation test current at a screened
   3.465 V host maximum. PD LED resistors are 7.5 kohm. Screening assumptions
   and actual stock/datasheet evidence are in evidence/a1-power-layout-review.json.
   Temperature/aging, dynamic PD supply draw and transient tests remain open.
   The buck/driver bypass and charge-pump loops, motor outputs, PD connector
   feed, eFuse/buck feed and 12 V driver feed now have explicit power copper.
   Eight authored-geometry tests pass (915 assertions); this does not establish
   full-board routing or fabrication readiness. The published output/ files
   still describe the failed PR5 candidate until the final import is verified.
4. M2 head/standoff keepouts (4 mm maximum diameter plus 0.5 mm radial margin)
   pass native placement. Headers now use B-2100S03P-A110 / C124376 and
   B-2100S04P-A110 / C124378 with reviewed 1.1 mm drills. MCU 0402 bypass MPNs
   have supplier stock evidence. ABM8-272-T3 still needs assembly sourcing; final
   supplier orientations and footprint warnings need review.
5. Complete final DRC, BOM/CPL and Gerber/drill review before fabrication release.
   The earlier partial candidate passed shorts/style checks; the current native build fails them. Previously, a real
   clock-to-ground short was fixed with an explicit TESTEN ground escape. The
   offline NVM helper prepares the 15 V / 2 A profile, preserves unspecified
   factory bits, and checks every readback byte. Live programming/readback and
   contract acceptance are still untested. Physical
   USB suspend/backfeed, watchdog/STOP, PD, current, motor/stall/regeneration and
   dosing tests follow prototype assembly.

Default firmware qualification stays false. Its public UF2 has no USB identity;
private test binaries are not redistributed. No board was assembled or ordered.

## Proposal and estimate

The local filled handbook PDF includes genuine A1 3D/PCB renders and separate
batch estimates. Unit-cost/target-price fields and dependent calculations are
blank. Current 100-board offline subtotal: USD 1,624.79 (see proposal/batch-estimates.json for the refreshed model range), excluding freight/tax and the crystal. An observed USD 0.69
single-piece crystal price adds USD 69 material allowance; handling/placement is
unknown. Final routing/BOM/logistics require a new estimate. No supplier quote
or purchase approval is implied.
