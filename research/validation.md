# Actual A0 validation

Recorded 2026-12-12 on Linux, Bun 1.4.5, TypeScript 5.9.3 and tsCircuit/tsci
0.0.3341. Editable source is `index.circuit.tsx`, not routed JSON. The final
40 × 50 mm four-layer build contains 221 PCB traces and 155 vias. The board
cannot drive a pump: protection, qualification, hardware stop/rearm and analog
isolation remain incomplete, and the power/enable paths are permanently off.

## Commands and results

`python3 scripts/validate_hardware.py` records actual command arguments, exit
statuses and timings in [`output/checks/results.json`](../output/checks/results.json).
It rejects concurrent runs, deletes stale build JSON before generation, exports
the real build and tests its source hashes. It returns nonzero for this A0.

| Check | Exit / result |
|---|---|
| `bun run typecheck` | 0 |
| `tsci check netlist index.circuit.tsx` | 0 |
| `tsci check schematic-placement index.circuit.tsx` | 0 |
| `tsci check placement index.circuit.tsx` | 0, no placement issues |
| `tsci build index.circuit.tsx --pcb-png --schematic-png --autorouter-timeout 180s --autorouter-debug` | **1**, routing DRC exception; genuine geometry was produced |
| `python3 scripts/export_review.py` | 0 |
| `bun test tests` | 0, six tests; source freshness, actual physical pads, critical pins, domains and disabled paths |
| `tsci check source dist/index/circuit.json` | 0 |
| `tsci check pin_specification dist/index/circuit.json` | 0 |
| `tsci check shorts dist/index/circuit.json` | 0, independent Gerber-derived check reported no shorts |
| `tsci check pcb-style dist/index/circuit.json` | **1**, six odd-angle findings |
| `tsci check routing-difficulty dist/index/circuit.json` | 0 |
| `python3 scripts/review_gate.py` | **1**, manufacturing prohibited |
| `bun run snapshot:test` | 0, both genuine 2D snapshots match |

The DRC exception is `checkCopperPourShorts` failing a boolean operation on
`source_net_0_mst34_0`. Therefore **routing DRC did not complete**. A passing
independent shorts check does not establish clearance or complete DRC success.
Individual checks on the unmodified final build also found one clock-related
trace with two vias despite a zero-via constraint; see
[`via-count.json`](../output/checks/via-count.json). Port/source connectivity,
length, trace overlap, pad/trace clearance, via/trace clearance, continuity and
board-edge functions returned no findings when invoked independently; these
partial checks do not replace the interrupted full suite. Six style findings
remain in [`pcb-style.log`](../output/checks/pcb-style.log).

Two-layer and other four-layer routing attempts are recorded separately in
[`routing-attempts.json`](routing-attempts.json). No clearance rules were loosened
to obtain a pass, and no generated copper was manually substituted for TSX.

## Genuine review artifacts

`output/pump-controller.circuit.json` is a byte copy of `dist/index/circuit.json`.
[`build-provenance.json`](../output/build-provenance.json) records its SHA256,
source hashes and actual error. After a fresh build/export, use:

```sh
tsci export output/pump-controller.circuit.json -f schematic-svg -o pump-controller.schematic.svg
tsci export output/pump-controller.circuit.json -f pcb-svg -o pump-controller.pcb.svg
tsci export output/pump-controller.circuit.json -f readable-netlist -o pump-controller.netlist.txt
bun run review:sheets
bun run snapshot:update
bun run snapshot:test
tsci snapshot --3d --update output/pump-controller.circuit.json
```

All exports and snapshot comparison above completed successfully. The five sheet
SVGs use the native renderer on the complete unmodified JSON, selecting each
schematic sheet. The MCU sheet uses ANSI B to fit its actual pins. PCB and 3D
images were inspected; density, power returns, USB geometry, thermal layout,
silkscreen and mechanical clearances still require engineering review.
[`output/__snapshots__`](../output/__snapshots__) contains genuine CLI SVG/PNG
artifacts, not hand-drawn previews. No external preview was published.

CLI adaptations: version 0.0.3341 has no `tsci check routing` subcommand
(attempt returned exit 2); the build and independent checks above were used.
`tsci export -o` resolves relative to the input directory: an initial
`-o output/...` failed with ENOENT and was corrected to basenames above.
Snapshots consume the real build JSON so review and comparisons use exactly the
same routed copper; source-hash tests prevent stale source from passing review.

## Local upstream reproduction

`debug/routing-boolean/` is intentionally ignored and kept local. It contains
the byte-identical final Circuit JSON, genuine PCB/schematic SVG snapshots,
individual-check isolation and a Bun `test.failing` calling
`runAllRoutingChecks`. `bun test debug/routing-boolean/repro.test.ts` returns 0
because the documented failure is reproduced; it is **not a passing DRC test**.
See [`local-upstream-repro.log`](../output/checks/local-upstream-repro.log).
The case is not yet minimized; no safe checker fix has been prepared, so a
stacked upstream fix is unavailable. No upstream PR was opened.

## Manufacturing remains blocked

The preliminary BOM/CPL are derived from the real geometry; testpoint copper is
excluded from assembly. MPN ratings, orientation/origin conventions, assembly
eligibility, crystal sourcing and effective capacitor values remain unresolved.
Vendor CAD binaries are excluded until redistribution terms are established.
Do not upload these files for assembly. Gerber/drill manufacturing output and
comparable quantities 2/5/10/20/50/200 quotes are deferred until protection and
layout gates pass. No quote was fabricated, no components reserved or ordered,
and no board assembled or physically validated.
