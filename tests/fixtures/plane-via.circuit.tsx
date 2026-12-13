export default () => <board width={20} height={20} layers={4} autorouterVersion="beta_pipeline9" pcbStyle={{viaPadDiameter:0.6,viaHoleDiameter:0.3}} minTraceToPadEdgeClearance={0.15}>
  <net name="GND" isGroundNet />
  <copperpour name="GND_PLANE" layer="inner1" connectsTo="net.GND" unbroken coveredWithSolderMask />
  <resistor name="R1" resistance="1k" footprint="0603" pcbX={-5.01} pcbY={0} layer="top" connections={{pin1:"R2.pin1",pin2:"net.GND"}} />
  <resistor name="R2" resistance="1k" footprint="0603" pcbX={5} pcbY={0} layer="bottom" connections={{pin2:"net.GND"}} />
  <resistor name="R3" resistance="1k" footprint="0603" pcbX={-5} pcbY={-5} connections={{pin2:"net.GND"}} />
  <resistor name="R4" resistance="1k" footprint="0603" pcbX={5} pcbY={-5} connections={{pin2:"net.GND"}} />
  <trace name="FIXED" from="R3.pin1" to="R4.pin1" pcbPath={[{x:-1.5,y:-1.5},{x:9.175,y:-1.5}]} />
</board>
