# Actual external routing, rendered and checked by tsci

`index.circuit.tsx` retains the editable parts, pin/net definitions, placement and
critical fixed copper. `src/routing-import.tsx` imports actual wires and plated
vias from FreeRouting's standard session. It performs no path search and never
patches Circuit JSON. The complete PCB is generated normally by `tsci build`.

The archived `authored.circuit.json` is the genuine **unrouted diagnostic input**,
not a fabrication file. Its open nets/via stubs are intentional. `pump.kicad_pcb`
and `pump.dsn` translate its pads, sides, drills, nets and fixed copper through the
KiCad 9 API. The converter verifies a geometry/net/layer round trip. Conservative
pad/keepout envelopes accommodate native DRC. `pump.ses` and `router.log` are real
FreeRouting output; `route-packet.json` contains the imported copper and hashes.
Downloaded vendor CAD binaries are excluded.

The import subtracts existing fixed copper, joins degree-two segments without
moving copper, and retains component terminals within DSN's 0.1 um resolution.
Existing GND-via traversals to L2 are encoded as native through-pad contacts;
these add no holes or copper. Tests compare the actual wires/vias and require
those annular contacts to meet the final continuous ground region. Normal builds
reject a packet whose bound native routing input has changed.

Reproduction requires KiCad 9's `/usr/bin/python3` API, Java 25, the verified
FreeRouting 2.6.0 JAR (SHA256
`a2929fe37767a71d119f52ac99a1615a9aa2b0538742fa514ddafd72a7785729`), Bun and the
repository's pinned/patched tsci dependencies:

```sh
python scripts/regenerate_routes.py --java /path/to/java25/bin/java --freerouting-jar /path/to/freerouting-2.6.0.jar
bunx --no-install tsci build index.circuit.tsx --pcb-png --schematic-png --autorouter-timeout 600s
python scripts/export_review.py
bun test tests
```

The archived capture log used an intentional exit 1; the updated capture-only
pass exits 78 immediately after writing the actual input; it is not a DRC
pass. Final build, shorts/style, output review and snapshot checks remain required.
No native clearance or decoupling limits are disabled. L2 remains GND; power
feeds/motor copper are fixed at deliberate widths and independently audited.
No orders, reservations, merges or releases are performed by these scripts.
