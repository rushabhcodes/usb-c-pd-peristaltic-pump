# Preliminary review artifacts — do not fabricate

These are genuine tsCircuit build/export/snapshot results from the editable TSX.
The build has an unresolved DRC exception, one independently observed via-count
violation and six style findings. A0's incomplete power/interlock path is disabled.
See [validation](../research/validation.md) and [provenance](build-provenance.json).

`schematic/` renders all five sheets. `__snapshots__/` contains the CLI schematic,
PCB and 3D snapshots. The BOM and component placements are preliminary review
data, with unqualified passives, coordinates, rotations and assembly sourcing.
