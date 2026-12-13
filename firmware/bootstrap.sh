#!/usr/bin/env bash
set -euo pipefail
tool_root="${PUMP_TOOL_ROOT:-$PWD/.tools}"
mkdir -p "$tool_root"
if [[ ! -d "$tool_root/pico-sdk/.git" ]]; then
  git clone --depth 1 --branch 2.2.0 https://github.com/raspberrypi/pico-sdk.git "$tool_root/pico-sdk"
fi
sdk_revision=$(git -C "$tool_root/pico-sdk" rev-parse HEAD)
[[ "$sdk_revision" == a1438dff1d38bd9c65dbd693f0e5db4b9ae91779 ]] || { echo 'Unexpected Pico SDK revision' >&2; exit 1; }
git -C "$tool_root/pico-sdk" submodule update --init lib/tinyusb
compiler_dir="$tool_root/xpack-arm-none-eabi-gcc-15.2.1-1.1"
if [[ ! -x "$compiler_dir/bin/arm-none-eabi-gcc" ]]; then
  tool_archive="$tool_root/arm-gcc.tar.gz"
  curl --fail --location --output "$tool_archive" https://github.com/xpack-dev-tools/arm-none-eabi-gcc-xpack/releases/download/v15.2.1-1.1/xpack-arm-none-eabi-gcc-15.2.1-1.1-linux-x64.tar.gz
  printf '%s  %s\n' da6a49ad4003944b823c6c93702a8787c922ab34bd7e918ec0eaf6933a9b1ff6 "$tool_archive" | sha256sum --check
  tar -xzf "$tool_archive" -C "$tool_root"
fi
printf 'PICO_SDK_PATH=%s\nPICO_TOOLCHAIN_PATH=%s\n' "$tool_root/pico-sdk" "$compiler_dir"
