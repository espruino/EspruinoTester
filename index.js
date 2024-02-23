#!/usr/bin/node
/*

sudo apt install libudev-dev dfu-util
npm install

*/

const BOARD_DIR = __dirname+"/boards/";
const TEST_DIR = __dirname+"/tests/";
const BINARY_DIR = __dirname+"/bin/";
const BINARY_URL = "https://www.espruino.com/binaries/travis/";

const GIT_HASH = "5ee8eb21559ef01c3d84750d4c8a0955762f2b1f";

const flash = require("./lib/flash.js");
const RJSON = require("relaxed-json");
var binaries = [];

function getBinaryList() {
  const url = BINARY_URL+GIT_HASH+"/";
  return fetch(url).then(response => response.text()).then(res => {
    binaries = res.match(/href="espruino[^"]*"/g).map(s=>{
      var name = s.slice(6,-1);
      return { name : name, url : url+name };
    });
    console.log("Found Binaries:", binaries.map(b => b.name));
  });
}

function extractNordicDFU(binary) {
  var zip;
  return require("jszip").loadAsync(binary.contents)
  .then(_zip => {
    zip = _zip;
    var files = Object.values(zip.files);
    console.log("ZIP contains files:", files.map(f=>f.name));
    var binFile = files.find(f => f.name.endsWith(".bin"));
    if (!binFile) throw new Exception("No binary file found");
    return binFile.async("nodebuffer");
  }).then(binContents => {
    console.log("Extracted... ");
    binary.contents = binContents;
    binary.name = binary.name.slice(0,-4)+".bin";
  });
}

function testBoard(boardJSONfile) {
  console.log("=====================================================");
  console.log(" Testing "+boardJSONfile);
  console.log("=====================================================")
  boardJSONfile = BOARD_DIR+boardJSONfile;
  var boardJSON = RJSON.parse(require("fs").readFileSync(boardJSONfile).toString());
  var commsDevice;
  console.log(boardJSON);
  
  // load tests
  var tests = [];
  boardJSON.tests.forEach(testDir => {
    testDir = TEST_DIR+testDir;
    require("fs").readdirSync(testDir).filter(f=>f.endsWith(".js")).forEach(testFile => {
      var path = testDir + "/" + testFile;
      tests.push({ name : testFile, path : path,
                   content : require("fs").readFileSync(path).toString() });
    });
  });
  
  // find firmware
  var binaryRegex = new RegExp(boardJSON.firmware.replace("%v",".*"));
  boardJSON.binary = binaries.find(bin => bin.name.match(binaryRegex));
  if (!boardJSON.binary) throw new Error("Binary not found!");
  // Download
  return fetch(boardJSON.binary.url)
  .then(response => response.arrayBuffer())
  .then(binaryContents => {
    boardJSON.binary.contents = Buffer.from(binaryContents);
    if (boardJSON.binary.name.endsWith(".zip")) {
      return extractNordicDFU(boardJSON.binary);
    }
  })
  .then(() => {
    // reformat binary
    var binaryFileName = BINARY_DIR + boardJSON.binary.name;
    if (boardJSON.softdevice) {
      console.log("Prepending "+boardJSON.softdevice);
      // if softdevice, create a full binary including the SD and app
      var sd = require("fs").readFileSync(BINARY_DIR+boardJSON.softdevice);
      var full = Buffer.alloc((0|boardJSON.firmware_offset) + boardJSON.binary.contents.length);
      full.fill(0xFF);
      full.set(sd, 0);
      full.set(boardJSON.binary.contents, 0|boardJSON.firmware_offset);      
      boardJSON.binary.contents = full;
      boardJSON.firmware_offset = 0;
    }
    if (boardJSON.patch_bootloader) {
      console.log("Patching in bootloader "+boardJSON.patch_bootloader);
      var boot = require("fs").readFileSync(BINARY_DIR+boardJSON.patch_bootloader);
      boardJSON.binary.contents.set(boot, 0);
      boardJSON.firmware_offset = 0;
    }
    // programming
    console.log("Written to "+binaryFileName);
    require("fs").writeFileSync(binaryFileName, Buffer.from(boardJSON.binary.contents));
    //binaryFileName = "/home/gw/EspruinoTester/bin/espruino_2v08_wifi.bin";
    //binaryFileName = "/home/gw/EspruinoTester/bin/espruino_2v08_pixljs.hex";
    return flashBoard(boardJSON, {filename:binaryFileName, offset:0|boardJSON.firmware_offset});
  }).then(() => new Promise(resolve => {
    var testList = tests.slice(0);
    runTest();
    function runTest() {
      var test = testList.shift();
      if (test===undefined) return resolve();
      console.log("TESTING "+test.path);
      var l = console.log;
    //  console.log = function() {}
      console.log(require("espruino"));
      require("espruino").sendCode(boardJSON.port, test.content, function(data) {
        console.log = l;
        console.log("Got: " + data);
        if (data && data.includes("PASS")) {
          test.pass = true;
          console.log("Passed!");
        } else {
          test.pass = false;
        }
        runTest();
      });
    }
  })).finally(() => {
    console.log(`RESULTS (${boardJSON.board}):`);
    var testsPass = 0;
    tests.forEach(test => {
      console.log("  "+test.name + "\t" + (test.pass?"PASS":"FAIL"));
      if (test.pass) testsPass++;
    });
    console.log(`PASSED ${testsPass}/${tests.length}`);
    console.log("Finished board test.");
  });
}

// options = {filename, offset}
function flashBoard(boardJSON, options) {
 if (boardJSON.pins.pi_swdio)
   return flash.NRF52(boardJSON, options);
 if (boardJSON.pins.pi_boot0)
   return flash.STM32_DFU(boardJSON, options);
 throw new Error("Unknown board flashing style");
}

// ==============================================================

getBinaryList().then(() => {
  return testBoard("PIXLJS.json")
  //return testBoard("ESPRUINOWIFI.json")
}).then(() => {
  console.log("Done!");
  process.exit(0);
});

/*var promise = Promise.resolve();
//require("fs").readdirSync(BOARD_DIR).
//["PIXLJS.json"].
["ESPRUINOWIFI.json"].
  filter(f=>f.endsWith(".json")).
  forEach(fn=>{
    promise = promise.then(() => testBoard(fn));
  });
promise.then(_=>{
  console.log("Finished!");
  process.exit(0);
});*/


function getBinaryList() {
  const url = BINARY_URL+GIT_HASH+"/";
  return fetch(url).then(response => response.text()).then(res => {
    binaries = res.match(/href="espruino[^"]*"/g).map(s=>{
      var name = s.slice(6,-1);
      return { name : name, url : url+name };
    });
    console.log("Found Binaries:", binaries);
  });
}

function exec(cmd, workingDir) {
  console.log("Launching:\n    "+cmd);
  var args = cmd.split(" ");
  cmd = args.shift();
  return new Promise((resolve,reject) => {
    var ps = require("child_process").spawn(cmd,args, {
      cwd : workingDir,
    });
    ps.stdout.on('data', data => {
      console.log(`: ${data.toString().trim().split("\n").join("\n: ")}`)
    });
    ps.stderr.on('data', data => {
      console.error(`! ${data.toString().trim().split("\n").join("\n! ")}`)
    });
    ps.on('exit', function (code, signal) {
      console.log('child process exited with ' +
              `code ${code} and signal ${signal}`);
      if (code) return reject(code);
      resolve();
    });
  });
}

function extractNordicDFU(binary) {
  var zip;
  return require("jszip").loadAsync(binary.contents)
  .then(_zip => {
    zip = _zip;
    var files = Object.values(zip.files);
    console.log("ZIP contains files:", files.map(f=>f.name));
    var binFile = files.find(f => f.name.endsWith(".bin"));
    if (!binFile) throw new Exception("No binary file found");
    return binFile.async("nodebuffer");
  }).then(binContents => {
    console.log("Extracted... ");
    binary.contents = binContents;
    binary.name = binary.name.slice(0,-4)+".bin";
  });
}

getBinaryList().then(() => {
  return testBoard("PIXLJS.json")
//  return testBoard("ESPRUINOWIFI.json")
}).then(() => {
  console.log("Done!");
});

function testBoard(boardJSONfile) {
  console.log("=====================================================");
  console.log(" Testing "+boardJSONfile);
  console.log("=====================================================")
  boardJSONfile = BOARD_DIR+boardJSONfile;
  var boardJSON = JSON.parse(require("fs").readFileSync(boardJSONfile));
  console.log(boardJSON);
  
  // load tests
  var tests = [];
  /*boardJSON.tests.forEach(testDir => {
    testDir = TEST_DIR+testDir;
    require("fs").readdirSync(testDir).filter(f=>f.endsWith(".js")).forEach(testFile => {
      var path = testDir + "/" + testFile;
      tests.push({ name : testFile, path : path,
                   content : require("fs").readFileSync(path).toString() });
    });
  });*/
  //console.log(tests);

  
  // find firmware
  var binaryRegex = new RegExp(boardJSON.firmware.replace("%v",".*"));
  boardJSON.binary = binaries.find(bin => bin.name.match(binaryRegex));
  if (!boardJSON.binary) throw new Error("Binary not found!");
  // Download
  fetch(boardJSON.binary.url)
  .then(response => response.arrayBuffer())
  .then(binaryContents => {
    boardJSON.binary.contents = binaryContents;
    if (boardJSON.binary.name.endsWith(".zip")) {
      return extractNordicDFU(boardJSON.binary);
    }
  })
  .then(() => {
    var binaryFileName = BINARY_DIR + boardJSON.binary.name;
    console.log("Written to "+binaryFileName);
    require("fs").writeFileSync(binaryFileName, Buffer.from(boardJSON.binary.contents));
    //binaryFileName = "/home/gw/EspruinoTester/bin/espruino_2v08_wifi.bin";
    //binaryFileName = "/home/gw/EspruinoTester/bin/espruino_2v08_pixljs.hex";
    //return flashBoard(boardJSON, binaryFileName);
  });
  // programming
  /*return Promise.resolve().
    then(() => new Promise(resolve => {
      var testList = tests.slice(0);
      runTest();
      function runTest() {
        var test = testList.shift();
        if (test===undefined) return resolve();
        console.log("TESTING "+test.path);
        var l = console.log;
      //  console.log = function() {}
        console.log(require("espruino"));
        require("espruino").sendCode(boardJSON.port, test.content, function(data) {
          console.log = l;
          console.log("Got: " + data);
          if (data && data.includes("PASS")) {
            test.pass = true;
            console.log("Passed!");
          } else {
            test.pass = false;
          }
          runTest();
        });
      }
    }));*/
}

function flashBoard(boardJSON, filename) {
 if (boardJSON.pins.pi_swdio)
   return flashNRF52(boardJSON, filename);
 if (boardJSON.pins.pi_boot0)
   return flashSTM32_DFU(boardJSON, filename);
 throw new Error("Unknown board flashing style");
}

function flashNRF52(boardJSON, filename) {
  console.log("Flashing NRF52...");
  require("fs").writeFileSync(OPENOCD_DIR+"/tester.cfg",`
 # pi interface
 interface bcm2835gpio

 # Transition delay calculation: SPEED_COEFF/khz - SPEED_OFFSET
 # These depend on system clock, calibrated for stock 700MHz
 # bcm2835gpio_speed SPEED_COEFF SPEED_OFFSET

 # Pi 3 - 1200MHz
 bcm2835gpio_peripheral_base 0x3F000000
 bcm2835gpio_speed_coeffs 194938 48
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
 halt
 nrf51 mass_erase
 flash write_image ${filename} 0
# reset halt
# targets
# verify_image ${filename} 0
 reset run
 targets
 exit
`);
  console.log("Running OpenOCD");
  return exec("sudo openocd -f tester.cfg", OPENOCD_DIR);
}

function flashSTM32_DFU(boardJSON, filename) {
  console.log("Flashing STM32...");
  console.log("Entering DFU mode");
  var pinBoot0 = new Gpio(boardJSON.pins.pi_boot0, 'out'); // active high
  var pinRst = new Gpio(boardJSON.pins.pi_rst, 'out'); // active low
  pinBoot0.writeSync(0);
  pinRst.writeSync(0);
  pinRst.writeSync(1);
  console.log("Waiting for USB...");
  return new Promise((resolve,reject) => {
    setTimeout(function() {
      console.log("Flashing...");
      return exec(`sudo dfu-util -a 0 -s 0x08000000 -D ${filename}`, OPENOCD_DIR).
       finally(() => {
        console.log("Exit DFU mode");
        pinBoot0.writeSync(1);
        pinRst.writeSync(0);
        pinRst.writeSync(1);
        pinBoot0.unexport();
        pinRst.unexport();
      });
    }, 4000);
  });
}

