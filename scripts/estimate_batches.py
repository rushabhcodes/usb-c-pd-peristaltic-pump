#!/usr/bin/env python3
"""Read-only tsci offline batch estimates; no unit-cost or retail-price decision."""
import datetime
import hashlib
import json
import subprocess
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'proposal'
CIRCUIT=ROOT/'output/pump-controller.circuit.json'
EXCLUDES='freight, tax, crystal placement/consignment, programming/test, retail packaging, pump/charger/cables'
rows=[]
for quantity in [2,5,10,20,50,100,200]:
    command=['bunx','--no-install','tsci','quote','estimate',str(CIRCUIT),'--quantity',str(quantity),'--assembled',str(quantity),'--finish','enig','--pcba','standard','--json']
    result=subprocess.run(command,cwd=ROOT,capture_output=True,text=True,timeout=120,check=True)
    quote=json.loads(result.stdout)
    subtotal=sum(r['total'] for r in quote['summary']['rows'] if r['key'] in ['fabrication','assembly','parts'])
    if abs(subtotal-quote['total'])>0.02: raise ValueError('Unexpected estimate subtotal categories')
    (OUT/f'a1-cost-estimate-{quantity}.json').write_text(result.stdout)
    allowance=round(0.69*quantity,2)
    rows.append(dict(quantity=quantity,currency=quote['currency'],model_subtotal=quote['total'],model_low=quote['lowTotal'],model_high=quote['highTotal'],crystal_material_allowance=allowance,subtotal_with_crystal_material=round(quote['total']+allowance,2),excludes=EXCLUDES))
    print(f'{quantity}: batch subtotal USD {quote["total"]:.2f}',flush=True)

hundred=json.loads((OUT/'a1-cost-estimate-100.json').read_text())
def line(row):
    return f'{row["quantity"]} boards: model subtotal USD {row["model_subtotal"]:,.2f}; range {row["model_low"]:,.2f}-{row["model_high"]:,.2f}; crystal material allowance USD {row["crystal_material_allowance"]:,.2f}.'
paragraphs=[
    'PRELIMINARY batch planning estimates, not supplier quotations or unit-cost commitments. Actual tsci quote estimate outputs use the 2026-11-12 offline price table, Standard PCBA, both sides, 60 x 60 mm, four-layer FR4 and ENIG. They use the current routed native board; supplier quotation and assembly DFM remain separate.',
    '\n'.join(map(line,rows[:4])), '\n'.join(map(line,rows[4:])),
    'The model excludes Y1 (no JLC part number). The separate crystal material allowance uses the observed DigiKey single-piece price USD 0.69 for ABM8-272-T3; it is not a quantity quotation and does not include consignment or placement fees. Header MPNs are selected; the crystal needs manual assembly or a supplier-approved consignment/placement definition.',
    f'At 100 boards: fabrication USD {hundred["fabricationTotal"]:,.2f}; assembly USD {next(r["total"] for r in hundred["summary"]["rows"] if r["key"]=="assembly"):,.2f}; modelled parts USD {next(r["total"] for r in hundred["summary"]["rows"] if r["key"]=="parts"):,.2f}. Adding only USD 69.00 crystal material gives USD {rows[5]["subtotal_with_crystal_material"]:,.2f} before the exclusions below. The range is the model output, not a statistical confidence interval.',
    'Freight, taxes, destination-specific duties, crystal handling/placement, programming/test and retail packaging remain unpriced here. Pump, tubing, charger and cables are outside the proposed sellable unit. Raw CLI totals assume US delivery (35% import duty and 8.625% sales tax); those defaults are deliberately excluded from this appendix because the delivery destination is unknown.'
]
(OUT/'batch-estimates.json').write_text(json.dumps(dict(status='offline planning estimate for the routed prototype; not a supplier quotation',generated_utc=datetime.datetime.now(datetime.timezone.utc).isoformat(),circuit_sha256=hashlib.sha256(CIRCUIT.read_bytes()).hexdigest(),price_table_version=hundred['priceTableVersion'],rows=rows,paragraphs=paragraphs),indent=2)+'\n')
