import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["CLK"],
  pin2: ["D"],
  pin3: ["N_Q"],
  pin4: ["GND"],
  pin5: ["Q"],
  pin6: ["N_CLR"],
  pin7: ["N_PRE"],
  pin8: ["VCC"]
} as const

const pinAttributes = {
  pin4: {requiresGround: true, mustBeConnected: true},
  pin8: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true},
  pin1: {isInput: true},
  pin2: {isInput: true},
  pin3: {isOutput: true, canUsePushPull: true},
  pin5: {isOutput: true, canUsePushPull: true},
  pin6: {isInput: true, mustBeConnected: true},
  pin7: {isInput: true, mustBeConnected: true}
} satisfies NonNullable<ChipProps["pinAttributes"]>

export const SN74LVC1G74DCUR = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C70285"
  ]
}}
      manufacturerPartNumber="SN74LVC1G74DCUR"
      footprint={<footprint>
        <smtpad portHints={["pin1"]} pcbX="1.35001mm" pcbY="-0.750062mm" width="0.6999986mm" height="0.2599944mm" shape="rect" />
<smtpad portHints={["pin2"]} pcbX="1.35001mm" pcbY="-0.249936mm" width="0.6999986mm" height="0.2599944mm" shape="rect" />
<smtpad portHints={["pin3"]} pcbX="1.35001mm" pcbY="0.249936mm" width="0.6999986mm" height="0.2599944mm" shape="rect" />
<smtpad portHints={["pin4"]} pcbX="1.35001mm" pcbY="0.750062mm" width="0.6999986mm" height="0.2599944mm" shape="rect" />
<smtpad portHints={["pin5"]} pcbX="-1.35001mm" pcbY="0.750062mm" width="0.6999986mm" height="0.2599944mm" shape="rect" />
<smtpad portHints={["pin6"]} pcbX="-1.35001mm" pcbY="0.249936mm" width="0.6999986mm" height="0.2599944mm" shape="rect" />
<smtpad portHints={["pin7"]} pcbX="-1.35001mm" pcbY="-0.249936mm" width="0.6999986mm" height="0.2599944mm" shape="rect" />
<smtpad portHints={["pin8"]} pcbX="-1.35001mm" pcbY="-0.750062mm" width="0.6999986mm" height="0.2599944mm" shape="rect" />
<silkscreenpath route={[{"x":-1.149908799999821,"y":1.0999215999997887},{"x":1.1501120000000356,"y":1.0999215999997887}]} />
<silkscreenpath route={[{"x":1.1501120000000356,"y":-1.1001248000002306},{"x":0.33261300000015126,"y":-1.1001248000002306}]} />
<silkscreenpath route={[{"x":-1.149908799999821,"y":-1.1001248000002306},{"x":-0.28237179999985074,"y":-1.1001248000002306}]} />
<silkscreenpath route={[{"x":-0.2823463999998239,"y":-1.10009940000009},{"x":0.33284160000016527,"y":-1.0989818000000469}]} />
<silkscreencircle pcbX="1.67005mm" pcbY="-1.229868mm" radius="0.143256mm" />
<silkscreentext text="{NAME}" pcbX="0.040894mm" pcbY="2.08839mm" anchorAlignment="center" fontSize="1mm" />
<courtyardoutline outline={[{"x":-1.9500093000000334,"y":1.2498963999998978},{"x":1.950009300000147,"y":1.2498963999998978},{"x":1.950009300000147,"y":-1.2500996000001123},{"x":-1.9500093000000334,"y":-1.2500996000001123},{"x":-1.9500093000000334,"y":1.2498963999998978}]} />
      </footprint>}
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C70285.obj?uuid=8d74239684c249c491a8d7817d4618b2",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C70285.step?uuid=8d74239684c249c491a8d7817d4618b2",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: -0.00008890000015071564, y: 0.00010160000010728254, z: 0 },
      }}
      {...props}
    />
  )
}