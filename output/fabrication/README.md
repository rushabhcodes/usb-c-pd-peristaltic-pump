# A1 bare PCB fabrication package

This is the routed bare-PCB review package, not an assembly order or a tested
product release. The accompanying `manifest.json` binds every unchanged native
Gerber/drill file to the validated Circuit JSON. No fabrication, purchases or
merges are authorized by this package. Vendor CAM acceptance is required before
any future order; report changes back to the editable TSX and rebuild.

## Fabrication specification

- 60 x 60 mm rectangular FR4 PCB, 1.6 mm, four layers, ENIG.
- Top to bottom: F_Cu (signals/power), In1_Cu (continuous GND reference),
  In2_Cu (signals/power), B_Cu (signals/power). Use JLC04161H-7628 or an
  explicitly reviewed equivalent; nominal outer copper 35 um, inner 15.2 um,
  L1-L2 / L3-L4 dielectric 0.2104 mm and core 1.065 mm.
- USB data pair: L1, 0.27 mm width / 0.15 mm gap over L2 GND. Target
  90 ohm differential +/-10%; JLC calculator model is 86.08 ohm, not a
  measurement. Preserve the tested L2 reference and obtain supplier impedance
  confirmation/coupon specification before an order. Do not substitute stackup
  or edit copper without rechecking it.
- Minimum nominal trace 0.20 mm; trace-to-pad / pad-to-pad clearance 0.15 mm;
  nonplated-hole-to-track 0.20 mm; board-edge copper clearance 0.30 mm.
  Through vias: minimum 0.20 mm drill / 0.50 mm pad, tented on both faces.
  No blind/buried vias, filled vias or via-in-pad process is requested.
- 265 plated drill/slot features, including 248 through vias and eight USB
  shell slots. Eight NPTHs: four 2.2 mm M2 holes and four 0.649986 mm USB
  locating holes. The two drill files are separate plated/NPTH operations.
- Green solder mask, white silkscreen, both sides. Clip silkscreen at exposed
  pads according to the fabricator's normal process; do not modify copper.
- All coordinates share the native origin at board centre. The outline is
  the closed 60 x 60 mm rectangle in Edge_Cuts.gbr; never mill F_Fab outlines.

`scripts/export_fabrication.py` copies eleven native files byte for byte, checks
all native drill positions, diameters and slot identities against the final
Circuit JSON, and creates `output/pump-controller-bare-pcb.zip`. The original
CLI archive also includes assembly/fab/paste data; use the bare-PCB ZIP for
bare board CAM. Source and artifact hashes are in `output/build-provenance.json`
and `output/a1-validation.json`.

## Separate assembly and qualification work

BOM/CPL remain preliminary assembly inputs: Y1 has a selected ABM8-272-T3 MPN
but no JLC code or verified supplier pin-1/pickup rotation; manual assembly or
supplier-approved consignment is required. Confirm all assembly rotations,
polarity, paste and thermal-pad process with the assembler before PCBA. The
controller has not been assembled or electrically tested. STUSB NVM programming
and readback, public USB identity, PD/backfeed/STOP/watchdog/stall/regen/thermal,
USB signal integrity and dosing tests remain prototype gates. Firmware shipping
configuration intentionally disables actuation and public USB enumeration.
