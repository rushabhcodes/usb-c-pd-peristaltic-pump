#!/usr/bin/env python3
"""Fill the supplied handbook form; preserve requested blank cost/price fields.

Requires PyMuPDF. Uses native tsci artifacts, never a generated concept PCB.
PDFs stay local; this script does not post the form or contact any purchasing tool.
"""
import datetime
import html
import json
import hashlib
import urllib.request
from pathlib import Path
import fitz

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'proposal'
BLANK = {
    'cogs100_core', 'cogs100_assembly', 'cogs100_packaging', 'cogs100_other',
    'cogs100_total', 'target_price', 'proposed_price', 'cogs_budget',
    'cost_breakdown_lines', 'selling_cost_per_sale', 'launch_cost', 'first100_result',
}
DATE = '12 Dec 2026'
FIELDS = {
    'product_name': 'USB-C PD Peristaltic Pump Controller',
    'proposer': 'rushabhcodes - engineering proposal',
    'proposal_date': DATE,
    'product_description': 'Engineering proposal. Proposed unit: assembled controller PCB for an external 12 V brushed-DC peristaltic pump. Separate USB-C PD power and USB CDC control, RP2040 and DRV8876. Routed bare-PCB package prepared for review; assembly and bench qualification pending. Pump, tubing, charger and cables excluded.',
    'buyer_and_workaround': 'Automation developers and small labs transferring benign liquids on a supervised bench. Today they combine a USB microcontroller, motor-driver modules, a separate 12 V supply and custom control software.',
    'demand_evidence': 'The project owner explicitly requested this controller and integration with the companion USB-C load-cell controller. This is one engineering demand signal; no independent sales, purchase orders or market-size evidence has been collected.',
    'sales_channel': 'GitHub project and maker/automation communities; channels not yet validated.',
    'currency': 'USD',
    'concept_caption': 'Proposed sellable unit: assembled controller PCB. Actual tsCircuit 3D snapshot of the routed editable design; no pump, cables, enclosure or charger included. See the engineering appendix for validation status.',
    'concept_image': 'output/__snapshots__/pump-controller.circuit-3d.snap.png (native tsci)',
    'detail_caption': 'Real PCB layout and separate PD / USB DATA ports. A host controls the pump; an optional second USB device supplies calibrated mass readings. The load-cell board is not electrically connected or bundled.',
    'detail_image': 'output/pump-controller.pcb.svg; source: index.circuit.tsx',
    'cost_sources': 'Unit-cost and target-price fields are intentionally blank, as requested. The appendix reports separate batch estimates and their limitations. Offline models are not manufacturer quotations. Do not order from this proposal.',
    'cost_breakdown_largest': 'Unit-cost breakdown and chart deferred as requested. Confirm the final BOM, assembly service and logistics before commercial pricing.',
    'cost_breakdown_source': 'Separate batch estimate: proposal/batch-estimates.json; see appendix.',
    'competitive_case': 'Among the researched DIY options, Feather RP2040 + Motor FeatherWing has a $31.90 module subtotal. Headers, power supply, cabling and integration work are extra. Our intended differences are integrated PD conversion, stop/rearm logic and the Python/load-cell interface. No price advantage is claimed.',
    'decision_reason': 'Revise: complete and review the engineering release gates, validate an assembled prototype, and gather buyer evidence. Unit cost, target price, selling fees and first-100 profit remain deliberately undecided. This form is not manufacturing or purchasing approval.',
}


def svg_page(svg):
    if isinstance(svg,str):svg=svg.encode('utf8')
    with fitz.open(stream=svg, filetype='svg') as doc:
        return fitz.open('pdf', doc.convert_to_pdf())


def alternative_diagram(cpu, driver, subtitle):
    def esc(s): return html.escape(s)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="500" viewBox="0 0 1000 500">
    <rect width="1000" height="500" fill="#f5f8fb"/>
    <text x="50" y="55" font-family="sans-serif" font-size="25" fill="#172b4d">DIY configuration sketch - not a product photograph</text>
    <rect x="65" y="145" width="350" height="130" rx="12" fill="#dbeafe" stroke="#254b7c" stroke-width="3"/>
    <rect x="580" y="145" width="350" height="130" rx="12" fill="#def5e7" stroke="#29674a" stroke-width="3"/>
    <text x="240" y="200" text-anchor="middle" font-family="sans-serif" font-size="24">{esc(cpu)}</text>
    <text x="240" y="239" text-anchor="middle" font-family="sans-serif" font-size="19">USB host control + firmware</text>
    <text x="755" y="200" text-anchor="middle" font-family="sans-serif" font-size="24">{esc(driver)}</text>
    <text x="755" y="239" text-anchor="middle" font-family="sans-serif" font-size="19">External 12 V motor supply</text>
    <path d="M415 210 H580 M565 199 L580 210 L565 221" stroke="#172b4d" stroke-width="4" fill="none"/>
    <text x="500" y="330" text-anchor="middle" font-family="sans-serif" font-size="21">{esc(subtitle)}</text>
    <text x="500" y="380" text-anchor="middle" font-family="sans-serif" font-size="19">Reuses bench wiring, cables, supply and pump; integration work is additional.</text>
    <text x="500" y="425" text-anchor="middle" font-family="sans-serif" font-size="19">No USB-C PD conversion or matching stop/telemetry behavior is assumed.</text></svg>'''


def append_page(doc, title, paragraphs):
    page=doc.new_page(width=612,height=792)
    page.draw_rect(fitz.Rect(0,0,612,85),color=None,fill=(0.07,0.16,0.27))
    page.insert_text((42,48),title,fontsize=19,color=(1,1,1))
    y=113
    for text in paragraphs:
        rect=fitz.Rect(42,y,570,y+115)
        result=page.insert_textbox(rect,text,fontsize=10.5,lineheight=1.4,fontname='helv',color=(0.12,0.17,0.23))
        if result < 0: raise RuntimeError('Appendix text overflow: '+text[:50])
        y += 115-result+20
    page.insert_text((42,758),'Engineering proposal | '+DATE+' | No purchasing approval',fontsize=8,color=(0.35,0.4,0.45))


def main():
    template=OUT/'product-proposal-template.pdf'
    if not template.exists():
        url='https://raw.githubusercontent.com/tscircuit/handbook/main/guides/product-proposal.pdf'
        template.write_bytes(urllib.request.urlopen(url,timeout=30).read())
    if hashlib.sha256(template.read_bytes()).hexdigest()!='7eced0d0c4a9c6f65d6317388a957c0e2b72153e4af43a01527959ef7b0fd769':
        raise RuntimeError('Proposal template changed; review its fields before filling')
    doc=fitz.open(template)
    evidence=json.loads((OUT/'alternative-source-evidence.json').read_text())
    products={str(p['sku']):p for r in evidence for p in r.get('product',[])}
    combinations=[('4864','2448','Pico RP2040','TB6612 breakout'),
                  ('4884','2927','Feather RP2040','Motor FeatherWing'),
                  ('5786','2448','Metro RP2040','TB6612 breakout')]
    for n,(a,b,cpu,driver) in enumerate(combinations,1):
        first,second=products[a],products[b]
        price=sum(float(p['offers']['price']) for p in (first,second))
        extra=' (Metro out of stock)' if a=='5786' else ''
        FIELDS.update({f'alt{n}_name':f'DIY: {cpu} + {driver}',
            f'alt{n}_price':f'${price:.2f} modules; extras unpriced'+extra,
            f'alt{n}_source':f'https://adafruit.com/product/{a} ; https://adafruit.com/product/{b}',
            f'alt{n}_date':DATE,f'alt{n}_image':'Original DIY configuration sketch; listing prices sourced above.',
            f'alt{n}_tradeoff':'Module subtotal only. Reuses existing bench wiring, cables, pump and 12 V supply; headers, labor and integration are extra. No PD conversion or equivalent hardware stop/current telemetry is assumed.'})
        drawing=svg_page(alternative_diagram(cpu,driver,f'Module subtotal USD {price:.2f}; additional items/work not quoted.'))
        doc[5+n].show_pdf_page(fitz.Rect(47,300,565,585),drawing,0)
        drawing.close()
    for page in doc:
        for widget in page.widgets() or []:
            if widget.field_type==fitz.PDF_WIDGET_TYPE_TEXT:
                widget.field_value='' if widget.field_name in BLANK else FIELDS.get(widget.field_name,'')
                widget.text_font='Helv';widget.text_fontsize=9
                widget.text_color=(0.04,0.10,0.18)
                if widget.rect.height>=24:widget.field_flags |= fitz.PDF_TX_FIELD_IS_MULTILINE
                widget.update()
            elif widget.field_name=='recommendation':
                widget.field_value='Revise' if widget.on_state()=='Revise' else 'Off'
                widget.update()
    # Select the shared radio group last so later Off widgets cannot reset it.
    decision_page=doc[5]
    for widget in decision_page.widgets() or []:
        if widget.field_name=='recommendation' and widget.on_state()=='Revise':
            widget.field_value='Revise';widget.update()
    render=ROOT/'output/__snapshots__/pump-controller.circuit-3d.snap.png'
    doc[1].insert_image(fitz.Rect(47,149,565,595),filename=render,keep_proportion=True)
    with svg_page((ROOT/'output/pump-controller.pcb.svg').read_bytes()) as pcb:
        doc[2].show_pdf_page(fitz.Rect(47,149,565,595),pcb,0)
    status=json.loads((OUT/'engineering-status.json').read_text())
    append_page(doc,'Engineering status and actual artifacts',[
        status['summary'],
        'Checks: '+status['checks'],
        'Open gates: '+status['blockers'],
        'Sources: rushabhcodes/usb-c-pd-peristaltic-pump; canonical editable source index.circuit.tsx. Build hashes, command exits and logs accompany the repository. Images on pages 2 and 3 are genuine tsCircuit outputs. No board, dose accuracy or liquid compatibility has been physically validated.',
        'This PDF follows the supplied handbook template. It does not authorize Slack submission, merging, fabrication, purchases, package publication or a release. Unit-cost and target-price fields, and profit calculations dependent on them, remain blank at the owner\'s request.',
    ])
    estimates=json.loads((OUT/'batch-estimates.json').read_text())
    append_page(doc,'Separate batch estimate - no unit pricing',estimates['paragraphs'])
    output=OUT/'usb-c-pd-pump-product-proposal.pdf'
    doc.set_metadata({'title':'USB-C PD Peristaltic Pump Controller - Product Proposal',
                      'author':'rushabhcodes','subject':'Engineering proposal; unit cost and target price intentionally blank'})
    doc.save(output,garbage=4,deflate=True)
    doc.close()
    with fitz.open(output) as checked:
        values={w.field_name:w.field_value for p in checked for w in p.widgets() or []}
        assert all(not values.get(name) for name in BLANK), 'Requested blank field was filled'
        assert values['product_name']==FIELDS['product_name']
        for i in [0,1,3,6,9,10]:
            checked[i].get_pixmap(matrix=fitz.Matrix(1,1)).save(OUT/f'review-page-{i+1}.png')
        print(f'Created and read back {len(checked)} pages; all {len(BLANK)} requested/dependent cost fields blank: {output}')

if __name__=='__main__':main()
