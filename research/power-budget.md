> Historical A0 notes. Current A1 source and open issues: [a1-design-review.md](a1-design-review.md).

# Preliminary calculations — not measured

Reference pump: Adafruit #1150, external 12 V brushed DC, vendor 200–300 mA
running and up to 100 mL/min. Startup/stall, actual flow, tubing and direction
remain unqualified. V1 firmware permits forward only. Use water on a bench.

| Case | Motor power | Input at assumed 85% efficiency | At 15 V |
|---|---:|---:|---:|
| 1 A continuous design envelope | 12 W | 14.12 W | 0.941 A |
| 1.5 A brief startup screening envelope | 18 W | 21.18 W | 1.412 A |

The requested contract is fixed **15 V / 2 A**, not an optional 12 V PDO. Both
host data power and qualified PD power are required. Controller/protection
losses and transients must be added to the estimates. Never apply 15 V PWM
directly to the 12 V pump. A 30 W label does not prove the charger offers the PDO.

LMR33630ADDA is the 400 kHz variant. Its 1 V reference with 100 kΩ/9.09 kΩ gives
12.001 V nominal. At 15 V input and 10 µH, ideal ripple is
`(15-12) × (12/15) / (400000 × 10e-6) = 0.60 A p-p`.
At 1/1.5 A load this gives 1.30/1.80 A nominal peak. The inductor's 6 A saturation
rating exceeds the regulator's 5.05 A specified maximum high-side current limit
at the datasheet conditions, but temperature, tolerance and saturation behavior
must still be checked. Inductor conduction loss at 1 A is ≤85 mW using its 25 °C
DCR; this is not a hot-board temperature calculation.

Input 10 µF/50 V, output 2×22 µF/25 V and driver 47 µF/25 V are nominal capture
values. Exact capacitor choices, DC-bias loss, ESR, load-step droop and control-loop
stability have NOT been qualified. In particular nominal 10 µF cannot be assumed
to satisfy TI's effective 10 µF input requirement. Bootstrap is 100 nF ≥10 V,
VCC is 1 µF/16 V, driver CPH–CPL is 22 nF/50 V and VCP–VM is 100 nF/16 V.

DRV8876 is PWM mode (PMODE high); IN1=IN2=0 coasts, 1/0 drives forward, 0/1
reverses, 1/1 brakes. Firmware never requests reverse/brake. IMODE is deliberately
Hi-Z: fixed off-time chopping, latched overcurrent, nFAULT only on overcurrent.
12 kΩ/10 kΩ from host 3.3 V produces VREF=1.50 V; RIPROPI=1 kΩ and gain
1000 µA/A give a **provisional 1.50 A** current-chop setpoint. TI specifies ±4%
mirror error at 0.5–2 A below 125 °C, ±5% above. Adding an assumed ±2% logic rail
and ±1% resistor extremes gives roughly 1.37–1.65 A worst-case (including ±5%
mirror error). Overshoot/blanking is additional. This is not an acceptable stall
limit until the actual motor and fault response are measured. Driver conduction
loss at 1 A using 0.7 Ω typical is about 0.7 W before switching/temperature effects;
at 1.5 A it is about 1.58 W. Thermal vias/planes and permissible duty need review.

The buck cannot be assumed to sink regenerative current. Coast does not remove
all inductive/regenerative energy. No qualified clamp/energy path is captured.
Power trace temperature rise, thermal vias, ground returns, regulator dropout at
minimum qualified VBUS and USB 90 Ω geometry remain manufacturing blockers.
