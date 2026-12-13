# Firmware interface and electrical pins

RP2040 QFN-56 with pin 57 exposed ground. Numbering is from the manufacturer
reference; supplier footprints retain physical numbered pads.

| RP2040 GPIO | Package pin | Net | A0 behavior |
|---|---:|---|---|
| 14 | 17 | PWM_FORWARD | Low; forward PWM only after a later qualified board revision |
| 15 | 18 | PWM_REVERSE | Low; reverse unsupported |
| 16 | 27 | ENABLE_REQUEST | Low, only a test point; no driver-sleep connection |
| 17 | 28 | STOP_N | External host-domain pullup; local button to ground |
| 18 | 29 | DRV_FAULT_N | Open-drain driver fault with host-domain pullup |
| 19 | 30 | PD_QUALIFIED | 10 kΩ to ground, so always invalid in A0 |
| 25 | 37 | STATUS_LED_GPIO | Run indicator / latched fault blink |
| 26 / ADC0 | 38 | CURRENT_ADC | 10 kΩ to ground; telemetry unavailable |

RP2040 IOVDD 1/10/22/33/42/49, ADC_AVDD 43, VREG_IN 44 and USB_VDD 48 are
host 3.3 V. VREG_OUT 45 feeds DVDD 23/50 at 1.1 V. TESTEN 19 and exposed
pad 57 are ground. USB D−/D+ are 46/47 through 27 Ω resistors. QSPI 51–56
connect the Winbond IO3/CLK/IO0/IO2/IO1/CS signals. RUN 26 has a pullup and
reset button; BOOTSEL grounds flash CS through 1 kΩ during reset. SWD is 24/25.

DRV8876 PWP: IN1=1, IN2=2, nSLEEP=3, nFAULT=4, VREF=5, IPROPI=6,
IMODE=7 (Hi-Z), OUT1=8, PGND=9, OUT2=10, VM=11, VCP=12, CPH=13,
CPL=14, GND=15, PMODE=16, exposed ground=17.

The native connectivity tests read genuine `tsci build` Circuit JSON, reconstruct
net membership from source traces and verify the critical numbered connections,
rail separation, fail-off gaps and physical copper pads. These tests do not
validate signal integrity, backfeed leakage, tolerances or real stop latency.
