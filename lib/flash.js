const utils = require("./utils.js");
const Gpio = require("opengpio").Default;

const OPENOCD_DIR = __dirname+"/../openocd";

/*
options = {
  filename : string 
  noFlash : don't flash, just reset
  offset : int
}
*/
exports.NRF52 = function(boardJSON, options) {  
  console.log("Flashing NRF52...");
  let doFlash = !options.noFlash;
  if (doFlash && !options.filename) throw new Error("No filename!");
  options.offset = 0|options.offset;
  
  require("fs").writeFileSync(OPENOCD_DIR+"/tester.cfg",`
 # pi interface
 interface bcm2835gpio

 # Transition delay calculation: SPEED_COEFF/khz - SPEED_OFFSET
 # These depend on system clock, calibrated for stock 700MHz
 # bcm2835gpio_speed SPEED_COEFF SPEED_OFFSET

 # Pi 4
 bcm2835gpio_peripheral_base 0x3F000000
 bcm2835gpio_speed_coeffs 113714 28
 # Pi 3 - 1200MHz
 #bcm2835gpio_peripheral_base 0x3F000000
 #bcm2835gpio_speed_coeffs 194938 48
 # Raspi2 BCM2836 (900Mhz):
 #bcm2835gpio_peripheral_base 0x3F000000
 #bcm2835gpio_speed_coeffs 146203 36
 # Pi Zero W - 700Mhz
 #bcm2835gpio_peripheral_base 0x20000000
 #bcm2835gpio_speed_coeffs 113714 28
 #bcm2835gpio_speed_coeffs 80000 20 # overclock? seems to work - 29s vs 35s

 #bcm2835gpio_swd_nums swclk swdio
 bcm2835gpio_swd_nums ${boardJSON.pins.pi_swclk} ${boardJSON.pins.pi_swdio}
 #bcm2835gpio_srst_num 18
 #reset_config srst_only srst_push_pull
 #reset_config srst_only srst_nogate
 
 # transport
 transport select swd
 
 # target
 # setting workarea disables fast flash, which doesn't seem to work on nRF5x
 set WORKAREASIZE 0 
 set CHIPNAME nrf52832
 source [find target/nrf52.cfg]
 #adapter_nsrst_delay 100
 #adapter_nsrst_assert_width 100
 
 # execution
 init
 targets
${doFlash?` halt
 nrf51 mass_erase
 flash write_image ${options.filename} ${options.offset}
# reset halt
# targets
# verify_image ${options.filename} ${options.offset}`:``}
 reset run
 targets
 exit
`);
  console.log("Running OpenOCD");
  return utils.exec("sudo openocd -f tester.cfg", OPENOCD_DIR);
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

exports.STM32_DFU = function(boardJSON, options) {
  console.log("Flashing STM32...");
  if (!options.filename) throw new Error("No filename!");
  options.offset = 0|options.offset;
  console.log("Entering DFU mode");
  var pinBoot0 = Gpio.output({ chip: 0, line: boardJSON.pins.pi_boot0}); // active high
  var pinRst = Gpio.output({ chip: 0, line: boardJSON.pins.pi_rst}); // active low
  pinBoot0.value = 1;
  pinRst.value = 0;
  return delay(100).then(() => {
    pinRst.value = 1;
    console.log("Waiting for USB...");
    return delay(1000);
  }).then(() => {
    console.log("Flashing...");
    return utils.exec(`dmesg`, OPENOCD_DIR);
  }).then(() => {
    return utils.exec(`sudo dfu-util -a 0 -s ${0x08000000+options.offset} -D ${options.filename}`, OPENOCD_DIR);
  }).then(() => {    
    console.log("Exit DFU mode");
    pinBoot0.value = 0;
    pinRst.value = 0;
    return delay(100);
  }).then(() => {
    pinRst.value = 1;
    pinBoot0.stop();
    pinRst.stop();
    return delay(500);
  });
}
