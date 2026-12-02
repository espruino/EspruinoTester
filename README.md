Espruino Automatic test harness
===============================

This repository is a test harness designed to test Espruino boards
connected to a Raspberry Pi. It's currently set up to program and
test a connected Pixl.js board with the latest firmware. Please can you 
run it and make any improvements needed. It'd be nice if you could
see if you can make flashing any quicker.



Installation
------------

* Get a Raspberry Pi with default Raspbian, ensure SSH is enabled
* ssh in

```
# install relevant stuff
sudo apt install nodejs npm openocd libudev-dev dfu-util libgpiod-dev python3-venv
npm install

# esptool for ESP32 - from pip, as Debian's package lacks the stub flasher (much slower)
python3 -m venv .venv
.venv/bin/pip install esptool

# give us GPIO priviledges
sudo usermod -aG gpio $USER

# let dfu-util flash STM32 boards (Espruino WiFi) without sudo - users in 'plugdev'
sudo cp udev/99-espruino-tester.rules /etc/udev/rules.d/ && sudo udevadm control --reload
sudo usermod -aG plugdev $USER

# give node bluetooth priviledges
sudo setcap cap_net_raw+eip $(eval readlink -f $(which node))

# Ensure Bluetooth is enabled
rfkill list
#0: hci0: Bluetooth
#	Soft blocked: no
#	Hard blocked: no
```

```
objcopy --input-target=ihex --output-target=binary
s132_nrf52_3.1.0_softdevice.hex s132_nrf52_3.1.0_softdevice.bin
```


Usage
-----

```
./index.js                  # download latest firmware, flash every board in boards/ and run its tests
./index.js --board BANGLEJS2 --board PIXLJS
./index.js --no-flash       # just reset the board and run the tests
./index.js --test NFC       # only run tests whose path contains 'NFC'
./index.js --bench-only     # only run the benchmarks (--no-bench skips them)
./index.js --help           # all options
```

Output is kept short - the full debug log of each run is written to `logs/`.
The exit code is 0 only if every test (and benchmark) passed.

After the tests, each board runs the benchmarks in `benchmarks/<dir>/` listed in its `benchmarks`
entry (default `["generic"]`). They print the time each part took, measured with `Date.now()` on
the board itself, so upload speed doesn't affect them. The summary shows a table of times for all
boards, and they're saved to `logs/<date>-benchmarks.json`.

RESULTS FILES
-------------

Each board's results are also written to `results/<git hash>.<BOARD>.json` (firmware size, test and
benchmark results) for tools that graph and compare results. Runs for the same firmware are merged, so a
run with `--test` only updates the tests it ran. The format is in `results/README.md`.

A test passes if it prints a line containing just `PASS`, and fails if it prints `FAIL`,
throws an uncaught exception, or doesn't finish within 20s. All tests for a board are run
over one connection.

### Flashing (nRF52)

nRF52 boards are flashed over SWD bit-banged from the Pi's GPIO using the system
OpenOCD (`lib/flash.js` writes `openocd/tester.cfg`):

* `interface/raspberrypi-native.cfg` calibrates GPIO timing for whichever Pi we're on
* A working area is set so OpenOCD's on-chip flash loader is used (~9s rather than ~48s for Pixl.js)
* If the image on the chip already matches (CRC checked on-chip in ~1s) it isn't rewritten - the
  area after it (Storage) is just erased. Use `--force-flash` to always write.
* Full images (starting at 0, with softdevice) are mass-erased first. Images at an offset (eg Bangle.js 2)
  only have the pages being written erased, so the softdevice/bootloader on the chip are kept.

TEST HARDWARE
--------------

For the tests you need:

* An Espruino Bluetooth device named `TEST` that can be connected to

Raspberry Pi 
-------------

## Device

Hostname `espruinotest`

### Wiring

| Connection         | PI A | PI B | Connection          |
|--------------------|------|------|---------------------|
|              3.3v  |  1 | 2  | 5v                      |
|                    |  3 | 4  |                         |
|                    |  5 | 6  | GND                     |
|                    |  7 | 8  | io14                    |
|                    |  9 | 10 | io15                    |
| pixl_swdclk   io17 | 11 | 12 | io18  pixl_io           |
| pixl_swdio    io27 | 13 | 14 |                         |
| wifi_boot0    io22 | 15 | 16 | io23  wifi_rst          |
|                    | 17 | 18 | io24  wifi_io           |
| bangle2_swdclk io10 |19 | 20 |                         |
| bangle2_swdio io9  | 21 | 22 | io25                    |
|               io11 | 23 | 24 | io8                     |
|                    | 25 | 26 | io7                     |
|               io0  | 27 | 28 | io1                     |
|               io5  | 29 | 30 |                         |
|               io6  | 31 | 32 | io12                    |
|               io13 | 33 | 34 |                         |
|               io19 | 35 | 36 | io16                    |
|               io26 | 37 | 38 | io20                    |
|                    | 39 | 40 | io21                    |

* 3.3v -> devices
* 5v -> Bangle.js charge


Misc
----

objcopy --input-target=ihex --output-target=binary
s132_nrf52_3.1.0_softdevice.hex s132_nrf52_3.1.0_softdevice.bin

