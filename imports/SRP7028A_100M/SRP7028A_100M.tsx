import type { InductorProps } from "@tscircuit/props"

export const SRP7028A_100M = (props: Omit<InductorProps, "inductance">) => {
  return (
    <inductor
      inductance="10uH"
      supplierPartNumbers={{
  "jlcpcb": [
    "C2687402"
  ]
}}
      manufacturerPartNumber="SRP7028A-100M"
      footprint={<footprint>
        <smtpad portHints={["pin1"]} pcbX="3.278124mm" pcbY="0mm" width="2.4239982mm" height="3.4200084mm" shape="rect" />
<smtpad portHints={["pin2"]} pcbX="-3.278124mm" pcbY="0mm" width="2.4239982mm" height="3.4200084mm" shape="rect" />
<silkscreenpath route={[{"x":-3.726205400000026,"y":1.8624042000000145},{"x":-3.726205400000026,"y":3.3761934000000338},{"x":3.7262053999999125,"y":3.3761934000000338},{"x":3.7262053999999125,"y":1.8624042000000145}]} />
<silkscreenpath route={[{"x":-3.726205400000026,"y":-1.8624041999999008},{"x":-3.726205400000026,"y":-3.3761934000000338},{"x":3.7262053999999125,"y":-3.3761934000000338},{"x":3.7262053999999125,"y":-1.8624041999999008}]} />
<silkscreentext text="{NAME}" pcbX="0mm" pcbY="4.3782mm" anchorAlignment="center" fontSize="1mm" />
<courtyardoutline outline={[{"x":-4.740123099999892,"y":3.5499933999999485},{"x":4.740123099999892,"y":3.5499933999999485},{"x":4.740123099999892,"y":-3.5499933999999485},{"x":-4.740123099999892,"y":-3.5499933999999485},{"x":-4.740123099999892,"y":3.5499933999999485}]} />
      </footprint>}
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C2687402.obj?uuid=fd41bc67ad4c4c5f978bcfd3746341ff",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C2687402.step?uuid=fd41bc67ad4c4c5f978bcfd3746341ff",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: -0.000012700000070253736, y: 0, z: 0 },
      }}
      {...props}
    />
  )
}