import { resistorCatalog, capacitorCatalog } from './passive-catalog'
type PassiveProps = {
  name: string; value: string; a: string; b?: string;
  pcbX: number; pcbY: number; schX: number; schY: number;
  maxDecouplingTraceLength?: number;
  sheet: string; pcbRotation?: number; schRotation?: number; layer?: "top" | "bottom"; footprint?: string; rating?: string;
}
export function R(p: PassiveProps) {
  const part=resistorCatalog[`${p.value}:${p.footprint ?? '0603'}`]
  if(!part)throw new Error(`Select resistor MPN: ${p.name} ${p.value}`)
  return <resistor layer={p.layer ?? "bottom"} name={p.name} resistance={p.value} footprint={p.footprint ?? '0603'}
    manufacturerPartNumber={part.mpn} supplierPartNumbers={{jlcpcb:[part.lcsc]}}
    pcbRotation={p.pcbRotation} pcbX={p.pcbX} pcbY={p.pcbY} schX={p.schX} schY={p.schY} schRotation={p.schRotation ?? 270}
    schSheetName={p.sheet} schSectionName={`${p.sheet}Section`}
    connections={{pin1: `net.${p.a}`, pin2: `net.${p.b ?? 'GND'}`}} />
}
export function C(p: PassiveProps) {
  const part=capacitorCatalog[`${p.value}:${p.footprint ?? '0603'}`]
  if(!part)throw new Error(`Select capacitor MPN: ${p.name} ${p.value}`)
  return <capacitor layer={p.layer ?? "top"} name={p.name} capacitance={p.value} footprint={p.footprint ?? '0603'}
    manufacturerPartNumber={part.mpn} supplierPartNumbers={{jlcpcb:[part.lcsc]}}
    maxVoltageRating={p.rating ?? '50V'} schShowRatings maxDecouplingTraceLength={p.maxDecouplingTraceLength}
    pcbRotation={p.pcbRotation} pcbX={p.pcbX} pcbY={p.pcbY} schX={p.schX} schY={p.schY} schRotation={p.schRotation ?? 270}
    schSheetName={p.sheet} schSectionName={`${p.sheet}Section`}
    connections={{pin1: `net.${p.a}`, pin2: `net.${p.b ?? 'GND'}`}} />
}
export function pins(mapping: Record<string, string>) {
  return Object.fromEntries(Object.entries(mapping).map(([pin, net]) => [pin, `net.${net}`]))
}
