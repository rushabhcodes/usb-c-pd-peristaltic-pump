#!/bin/sh
set -eu
mkdir -p firmware/build-native
cc -std=c11 -Wall -Wextra -Werror -pedantic -g -fsanitize=address,undefined \
  -Ifirmware/src firmware/src/pump.c firmware/tests/test_pump.c -o firmware/build-native/test_pump
ASAN_OPTIONS=detect_leaks=1 firmware/build-native/test_pump
cc -std=c11 -Wall -Wextra -Werror -pedantic -g -fsanitize=address,undefined \
  -Ifirmware/src firmware/src/drive.c firmware/tests/test_drive.c -o firmware/build-native/test_drive
ASAN_OPTIONS=detect_leaks=1 firmware/build-native/test_drive
