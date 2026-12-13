import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["IN1"],
  pin2: ["IN2"],
  pin3: ["UVLO"],
  pin4: ["NC1"],
  pin5: ["OVP"],
  pin6: ["MODE"],
  pin7: ["N_SHDN"],
  pin8: ["RTN"],
  pin9: ["GND"],
  pin10: ["IMON"],
  pin11: ["ILIM"],
  pin12: ["dVdT"],
  pin13: ["NC2"],
  pin14: ["N_FLT"],
  pin15: ["OUT2"],
  pin16: ["OUT1"],
  pin17: ["EP"]
} as const

const pinAttributes = {
  pin4: {doNotConnect: true},
  pin9: {requiresGround: true},
  pin13: {doNotConnect: true}
} as const

export const TPS26600PWPR = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C544399"
  ]
}}
      manufacturerPartNumber="TPS26600PWPR"
      footprint={<footprint>
        <smtpad portHints={["pin1"]} pcbX="-2.275078mm" pcbY="-2.865755mm" width="0.3430016mm" height="1.7314926mm" radius="0.1715008mm" shape="pill" />
<smtpad portHints={["pin2"]} pcbX="-1.625092mm" pcbY="-2.865755mm" width="0.3430016mm" height="1.7314926mm" radius="0.1715008mm" shape="pill" />
<smtpad portHints={["pin3"]} pcbX="-0.975106mm" pcbY="-2.865755mm" width="0.3430016mm" height="1.7314926mm" radius="0.1715008mm" shape="pill" />
<smtpad portHints={["pin4"]} pcbX="-0.324866mm" pcbY="-2.865755mm" width="0.3430016mm" height="1.7314926mm" radius="0.1715008mm" shape="pill" />
<smtpad portHints={["pin5"]} pcbX="0.32512mm" pcbY="-2.865755mm" width="0.3430016mm" height="1.7314926mm" radius="0.1715008mm" shape="pill" />
<smtpad portHints={["pin6"]} pcbX="0.975106mm" pcbY="-2.865755mm" width="0.3430016mm" height="1.7314926mm" radius="0.1715008mm" shape="pill" />
<smtpad portHints={["pin7"]} pcbX="1.625092mm" pcbY="-2.865755mm" width="0.3430016mm" height="1.7314926mm" radius="0.1715008mm" shape="pill" />
<smtpad portHints={["pin8"]} pcbX="2.275078mm" pcbY="-2.865755mm" width="0.3430016mm" height="1.7314926mm" radius="0.1715008mm" shape="pill" />
<smtpad portHints={["pin16"]} pcbX="-2.275078mm" pcbY="2.865755mm" width="0.3430016mm" height="1.7314926mm" radius="0.1715008mm" shape="pill" />
<smtpad portHints={["pin15"]} pcbX="-1.625092mm" pcbY="2.865755mm" width="0.3430016mm" height="1.7314926mm" radius="0.1715008mm" shape="pill" />
<smtpad portHints={["pin14"]} pcbX="-0.975106mm" pcbY="2.865755mm" width="0.3430016mm" height="1.7314926mm" radius="0.1715008mm" shape="pill" />
<smtpad portHints={["pin13"]} pcbX="-0.324866mm" pcbY="2.865755mm" width="0.3430016mm" height="1.7314926mm" radius="0.1715008mm" shape="pill" />
<smtpad portHints={["pin12"]} pcbX="0.32512mm" pcbY="2.865755mm" width="0.3430016mm" height="1.7314926mm" radius="0.1715008mm" shape="pill" />
<smtpad portHints={["pin11"]} pcbX="0.975106mm" pcbY="2.865755mm" width="0.3430016mm" height="1.7314926mm" radius="0.1715008mm" shape="pill" />
<smtpad portHints={["pin10"]} pcbX="1.625092mm" pcbY="2.865755mm" width="0.3430016mm" height="1.7314926mm" radius="0.1715008mm" shape="pill" />
<smtpad portHints={["pin9"]} pcbX="2.275078mm" pcbY="2.865755mm" width="0.3430016mm" height="1.7314926mm" radius="0.1715008mm" shape="pill" />
<smtpad portHints={["pin17"]} pcbX="0mm" pcbY="0.000127mm" width="2.2999954mm" height="2.5100026mm" shape="rect" />
<silkscreenpath route={[{"x":-2.576220400000011,"y":-1.7712943999998743},{"x":-2.576220400000011,"y":1.7715484000000288},{"x":2.576220400000011,"y":1.7715484000000288},{"x":2.576220400000011,"y":-1.7712943999998743},{"x":-2.576220400000011,"y":-1.7712943999998743}]} />
<silkscreencircle pcbX="-2.032mm" pcbY="-1.270127mm" radius="0.150114mm" />
<silkscreencircle pcbX="-2.898902mm" pcbY="-2.865755mm" radius="0.150114mm" />
<silkscreentext text="{NAME}" pcbX="-0.2413mm" pcbY="4.556127mm" anchorAlignment="center" fontSize="1mm" />
<courtyardoutline outline={[{"x":-2.749994999999899,"y":3.981501299999991},{"x":2.7499950000001263,"y":3.981501299999991},{"x":2.7499950000001263,"y":-3.981501299999877},{"x":-2.749994999999899,"y":-3.981501299999877},{"x":-2.749994999999899,"y":3.981501299999991}]} />
      </footprint>}
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C544399.obj?uuid=d4db5918918043f092f303406a6e9440",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C544399.step?uuid=d4db5918918043f092f303406a6e9440",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0, y: 0, z: -0.65 },
      }}
      {...props}
    />
  )
}