# Pinned CLI correction

Bun applies `@tscircuit/cli@0.1.2505.patch` on install. This is the CLI package
bundled by the project's pinned `tscircuit@0.0.3341` dependency.

`tsci quote estimate` used a bundled Gerber converter that attempted to create
an inner solder-mask layer for native inner copper pours. Core emits those pours
with `covered_with_solder_mask: false` because inner layers have no solder mask.
The estimator threw `Inner layer inner1 only supports copper gerbers` before
returning any estimate. The converter's other bundled copy already guards this
operation with an outer-layer check.

The patch adds the same outer-layer condition to the estimator's converter. It
does not change copper, routing, clearances, DRC, price tables or manufacturing
approval. Inner copper still exports; nonexistent inner solder mask is skipped.

`tests/quote-inner-plane.test.ts` invokes the real local CLI on genuine committed
multi-layer Circuit JSON and validates the resulting offline estimate. A local
ignored `debug/inner-pour-gerber/` copy holds the pre-fix `test.failing`, real
Circuit JSON and genuine SVG snapshots. The failure was reproduced before the
patch; the fixed CLI passes the normal test. Rendering is unchanged. No upstream
PR was opened and no fabrication/order request was made.

## Reserved plane via sites

The `capacity-autorouter@0.0.1176` patch changes only the via-site pad predicate
in `createViaSiteSampler` (`isViaClearOfPads`):

```diff
 (obstacle) =>
+  !obstacle.isCopperPour &&
   getSegmentToObstacleDistance({ start: point, end: point, obstacle }) < padReach - 1e-9
```

The documented `unbroken` plane property reserves the layer against unrelated
wires, while allowing through vias with antipads. Treating that reservation as
a physical pad marks every via site unavailable once fixed traces are present.
Physical pads/holes and fixed trace copper still constrain via placement; the
plane still excludes wires. No DRC rule or clearance value changes.

`tests/plane-via.test.ts` runs the native CLI on a four-resistor reproduction,
checks zero build errors and interior vias, then runs the independent shorts
check against actual Gerber copper. The identical reproduction failed without
the predicate change and passed with it. It does not prove that the complete
pump board is routed. A different no-fixed-trace reproduction still exposes
an unrelated native board-edge routing issue and is retained only under debug/.

The upstream package is minified on one long line, so Bun's patch file is large.
The readable semantic change above and the executable regression are the review
surface. The patch pins the exact package version. No upstream PR was opened.
