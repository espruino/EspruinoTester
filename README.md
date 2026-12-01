Espruino Automatic test harness
===============================

* Get a Raspberry Pi with default Raspbian, ensure SSH is enabled
* ssh in
* `sudo apt install nodejs npm openocd libudev-dev dfu-util`

```
objcopy --input-target=ihex --output-target=binary
s132_nrf52_3.1.0_softdevice.hex s132_nrf52_3.1.0_softdevice.bin
```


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

