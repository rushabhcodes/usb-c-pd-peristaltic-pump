# USB-C PD Peristaltic Pump Controller

A 40 × 50 mm, four-layer tsCircuit development capture for one external 12 V brushed DC
peristaltic pump, with separate USB-C PD power and USB CDC data ports.

**A0 cannot drive a pump.** The protected PD power path is open, buck enable and
driver sleep are held low, and telemetry qualification is absent. It is a
schematic/placement review, not a manufacturing release. No hardware was built.

```sh
bun install --frozen-lockfile
bun run typecheck
bun run check:netlist
bun run check:placement
bun run build
bun run review:export
bun test tests
bun run snapshot:test
bun run dev
```

The build and routing/release gate report real outstanding errors; see
[validation](research/validation.md). Genuine schematic/PCB snapshots are in
[`output/__snapshots__`](./output/__snapshots__). Each schematic sheet is also
rendered in [`output/schematic`](./output/schematic). `tsci dev` provides local schematic, PCB and 3D
inspection. Supplier CAD URLs are retained in TSX; network access is required
for supplier models. Their binary redistribution terms remain unverified.

Start review with [design decisions](research/design-decisions.md),
[power calculations](research/power-budget.md), [BOM](research/bom.csv) and
[firmware pin map](research/pin-net-table.md).

The companion [load-cell controller](https://github.com/rushabhcodes/usb-c-load-cell)
has an unmerged [firmware/host PR #2](https://github.com/rushabhcodes/usb-c-load-cell/pull/2).
Integration uses two USB devices with host-side calibration; firmware and host
implementation follows in a separate stacked review. Physical mass dosing,
flow accuracy, stall behavior and liquid compatibility remain unvalidated.

No components were ordered; no PRs are to be merged without owner instruction.
