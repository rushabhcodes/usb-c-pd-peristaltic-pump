# RP2040 development firmware

The default A1 board definition **cannot enable the motor** until the revised
hardware and feedback are qualified. A1 captures a hardware stop/rearm latch and
reads its acknowledgement on GPIO20; these circuits are not physically validated.
Repeated PWM updates preserve the enable level instead of creating rearm edges.

## Build and recovery

Pinned SDK 2.2.0: `a1438dff1d38bd9c65dbd693f0e5db4b9ae91779`, TinyUSB submodule
`86ad6e56c1700e85f1c5678607a762cfe3aa2f47`. Tested with xPack ARM GCC
15.2.1-1.1, CMake 4.5.1 and Ninja 1.13.2 on x86-64 Linux. The bootstrap script
fetches the pinned SDK/compiler and checks the compiler archive SHA256. Install
CMake/Ninja through your normal tool manager first.

From repository root:

```sh
./firmware/bootstrap.sh
export PICO_SDK_PATH="$PWD/.tools/pico-sdk"
export PICO_TOOLCHAIN_PATH="$PWD/.tools/xpack-arm-none-eabi-gcc-15.2.1-1.1"
cmake -S firmware -B firmware/build -G Ninja -DPICO_BOARD=pico
cmake --build firmware/build
./firmware/tests/run.sh
cc -std=c11 -Wall -Wextra -Werror -Ifirmware/src firmware/src/pump.c firmware/tests/sim_server.c -o firmware/build-native/sim_server
```

`firmware/build/pump_controller.uf2` is genuinely compiled. The default build
keeps USB disconnected because this project has no allocated production VID/PID.
It holds motor outputs low. The source supports TinyUSB CDC for private testing:

```sh
cmake -S firmware -B firmware/build-private -G Ninja -DPICO_BOARD=pico -DPUMP_PRIVATE_USB_TEST=ON
cmake --build firmware/build-private
```

The optional **1209:0001** identity is explicitly reserved by
[pid.codes](https://pid.codes/1209/0001/) for private testing. It is non-unique and
**must not be used on redistributed, sold or manufactured devices**. The default
UF2 contains no such identity. A distributed CDC build requires a legitimate
production identity and owner-selected project licensing; neither was obtained.
Private-test UF2s are not committed or published.

Initial programming/recovery requires BOOTSEL held during reset or power-up,
then copying a genuinely built UF2 to the RP2040 ROM volume, or SWD. This procedure
has not been tested on an assembled A1. The Pico board build supplies RP2040,
12 MHz and 2 MB Winbond-compatible boot defaults; A0 GPIO mapping is explicit in
`src/board.h`, independent of Pico board connector numbering.

## Control behavior

See [the protocol](protocol.md). The SDK-independent core uses fixed buffers,
strict flat JSON, no allocation/recursion, bounded 32-byte USB work per loop,
30 s run deadlines, a 1 s heartbeat timeout and a 500 ms hardware watchdog.
The driver gets a 2 ms wake period with zero PWM. PWM is provisionally 20 kHz,
1–90%; neither stable minimum duty nor flow is qualified. Reverse is rejected.

STOP, disconnect/DTR closure, suspend, loss of PD, local stop, feedback failure,
driver fault, watchdog/reset and TX backpressure inhibit operation. Faults latch;
normal completion also disarms. Explicit clear and a separate explicit arm are
required after a fault. An interrupt immediately drops GPIO/PWM on local stop
and queues the latched state transition; output application checks that flag.
The firmware qualification flags remain false; A1 hardware requires separate review.

The ready LED indicates host logic power, not a valid PD contract. Status LED is
on during a simulated/qualified run and blinks on fault. Current/voltage are null;
raw ADC values are not presented as calibrated measurements.

## Verification limits

Native ASan/UBSan tests exercise parser types/duplicates/overflow, frame limits,
2,000 adversarial binary streams, replay prevention, STOP, interlocks, heartbeat,
maximum duration and 32-bit time wrap. The Python suite additionally communicates
with this actual C core through a test-only process with simulated inputs.

No USB enumeration, suspend current, watchdog-to-output latency, fault response,
clock/flash recovery, motor operation or dose accuracy was physically measured.
Do not treat host or simulated tests as hardware acceptance.

PD NVM preparation and readback comparison: [pd-programming.md](pd-programming.md).
