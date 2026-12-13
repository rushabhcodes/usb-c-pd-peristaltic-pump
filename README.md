# USB-C PD Peristaltic Pump Controller

A1 is a 60 x 60 mm, four-layer tsCircuit development candidate for one external
12 V brushed-DC peristaltic pump. It has separate USB-C PD power and USB CDC data,
RP2040, STUSB4500, TPS26600 protection, LMR33630 buck, DRV8876, a hardware
stop/rearm latch and powered-off ADC isolation.

**A1 is fully routed and its bare-PCB fabrication checks pass.** The final native
build has 557 traces, 248 through vias, zero native errors and zero shorts/style
findings. Twenty circuit tests pass. The genuine Gerbers and drills are in
[the fabrication package](output/fabrication/README.md), with hashes and a
separate bare-PCB ZIP. This is a review candidate; no order is authorized.
Assembly DFM (including Y1), production USB identity, NVM programming/readback
and physical prototype qualification remain. Default firmware disables actuation
and public USB enumeration. No assembled hardware or dosing was validated.

Editable source is [index.circuit.tsx](index.circuit.tsx), with helpers under src/.
Genuine CLI snapshots are in [output/__snapshots__](output/__snapshots__); all eight
schematic sheets are in [output/schematic](output/schematic). Routing geometry and reproducibility are documented in [routing](routing/README.md).

Read [the A1 engineering review](research/a1-design-review.md) and
[actual A1 validation](output/a1-validation.json). Earlier A0 decisions/checks are
historical; A0 had an open power path.

Bun 1.4.5 and tscircuit 0.0.3341 are pinned:

```sh
bun install --frozen-lockfile
bun run typecheck
bun run check:netlist
bun run check:placement
bun run build                 # imports the verified real routing session
bun run review:export
bun test tests
bun run snapshot:test
python3 scripts/export_fabrication.py
bun run review:gate
```

The CLI estimate correction is documented in [patches](patches/README.md).
Source connectivity tests do not certify routed copper.

Firmware build/protocol and Python CLI/calibration/companion integration are in
[firmware](firmware/README.md) and [host](host/README.md). The companion adapter
targets usb-c-load-cell PR #2 at cfc676dcc947cdb352d09067daaf5fc1d4779da3.

The product proposal generator adds actual renders and batch estimates to the
requested handbook form. Unit cost, target price and dependent profit fields
remain blank. The completed [proposal PDF](https://raw.githubusercontent.com/rushabhcodes/usb-c-pd-peristaltic-pump/main/proposal/usb-c-pd-pump-product-proposal.pdf) is available for download. Offline estimates are not supplier
quotations or purchasing approval.

Source publication and merging do not qualify assembled hardware. No component or board order has been placed.

The hardware package is [published on tsCircuit](https://tscircuit.com/rushabhcodes/usb-c-pd-peristaltic-pump)
with the GitHub repository linked. The published native build was read back and
matched the validated board byte for byte. Full firmware, host tools and review
records remain in this repository.
