# A1 preliminary review artifacts - do not fabricate

Current JSON, native snapshots and eight sheets are genuine tsCircuit results.
Routing remains incomplete. See a1-validation.json and ../research/a1-design-review.md.

Earlier A0 check logs remain for history. Current A1 logs use the a1- prefix.
BOM/CPL data is preliminary; no fabrication Gerbers are released. The A1 default
UF2 keeps actuation and USB disabled. The old A0 UF2 is historical.

The current native build fails independent Gerber shorts and PCB style checks.
Its 179 traces / 226 vias leave 201 disconnected ports and 61 further native DRC
findings. Authored-only geometry passes its local checks, but that does not qualify
the final autorouted board. The exported-copper USB reference test fails after
native routing. See a1-validation.json for exact exits and source hashes.
