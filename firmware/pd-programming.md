# A1 PD configuration preparation

The host RP2040 is intentionally not connected to STUSB4500's I2C bus. Use the
local J_PD_PROG header with an external 3.3 V I2C programmer; pin labels in the
schematic are GND, SCL, SDA and VIO_EXT. VIO_EXT feeds the local pullups only.
The controller also needs power on its PD input. Keep the pump unplugged while
programming. Verify header orientation and ground before attaching the adapter.
Do not connect a UART or a 5 V logic adapter.

Use ST's STSW-STUSB002 GUI or the public STUSB4500 NVM flasher to read all five
8-byte sectors into a **40-byte raw binary backup for this individual IC**. Keep
that backup. The flasher protocol is in ST's published USBPD_CUST_NVM_API.c; the
Python helper below does not contact, erase or program a device.

```sh
python3 scripts/pd_nvm.py prepare board-backup.bin board-a1-desired.bin
python3 scripts/pd_nvm.py inspect board-a1-desired.bin
# Program the prepared 40 bytes with the ST tool, then read every sector again.
python3 scripts/pd_nvm.py verify board-a1-desired.bin board-readback.bin
```

Preparation preserves every unspecified bit from the backup. It sets two active
PDOs: PDO1 5 V / 0.5 A and PDO2 15 V / 2 A. PDO3 is disabled by the PDO count.
POWER_OK_CFG is 2; POWER_ONLY_ABOVE_5V is 1. REQ_SRC_CURRENT is 0, so the sink
requests its configured current. Both voltage and current must match the source.
PDO2 UV/OV tolerances are 10%; the separate eFuse has the tighter hardware window.
The PD port claims neither USB communication nor unconstrained external power.

Readback verification compares **all 40 bytes**, not only the configured fields.
Power-cycle and read the live DPM PDO registers (0x85 / 0x89, four-byte little
endian, current bits 9:0 in 10 mA units, voltage bits 19:10 in 50 mV units) and PDO
count (0x70). Record the actual contract with a PD analyzer. A source offering
only 5/9/20 V, or 15 V below 2 A, must leave the motor path disabled. Verify detach,
hard reset and loss of contract at the hardware gate before qualification.

This is an offline, tested preparation utility. No real backup, live programming,
readback or contract measurement has been performed in this workspace. The
public firmware's hardware qualification flags remain false.

References: ST DS12499 Rev 8 sections 3.3, 5 and 6.1.2;
[ST NVM flasher](https://github.com/usb-c/STUSB4500/tree/master/NVM_Flasher);
[SparkFun field mapping](https://github.com/sparkfun/SparkFun_STUSB4500_Arduino_Library/blob/master/src/SparkFun_STUSB4500.cpp).
The ST example used in tests is a reference vector, not a production image.
