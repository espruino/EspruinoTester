#!/usr/bin/node
/*

sudo apt install libudev-dev dfu-util
npm install

*/

const BOARD_DIR = __dirname+"/boards/";
const TEST_DIR = __dirname+"/tests/";
const BINARY_DIR = __dirname+"/bin/";
const BINARY_URL = "https://www.espruino.com/binaries/travis/";
const GIT_HASH = "6db58eb6a6b03f55ceef75bc13d66e9e55142192";
const flash = require("./lib/flash.js");
const RJSON = require("relaxed-json");

var options = {
  noFlash  : false,
  showHelp : false
};

console.log(`
Espruino Tester
---------------`.trim());
for (var i=2;i<process.argv.length;i++) {
  var arg = process.argv[i];
  switch (arg) {
    case "--help" : options.showHelp = true; break;
    case "--no-flash" : options.noFlash = true; break;
    default: console.log("Unknown argument : ", arg);
             options.showHelp = true;
	     break;
  }
}
if (options.showHelp) {
  console.log(`
USAGE:
          --help       show this message
          --no-flash   do not reflash devices
`);
  process.exit(1);
}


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

function testBoard(boardJSONfile, options) {
  options = options||{};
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
  
  var promise;
  if (options.noFlash) {
    promise = flashBoard(boardJSON, {noFlash:true});
  } else {
    // find firmware
    var binaryRegex = new RegExp(boardJSON.firmware.replace("%v",".*"));
    boardJSON.binary = binaries.find(bin => bin.name.match(binaryRegex));
    if (!boardJSON.binary) throw new Error("Binary not found!");
    // Download
    promise =  fetch(boardJSON.binary.url)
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
  });
  }
  // Finally run tests!
  return promise.then(() => new Promise(resolve => {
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
  return getBoardList();
}).then(boards => {
  //return testBoard("BANGLEJS2.json", options)
  //return testBoard("ESPRUINOWIFI.json", options)
  //return testBoard("PIXLJS.json", options)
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

// Returns a promise with all binaries listed
function getBinaryList() {
  const url = BINARY_URL+GIT_HASH+"/";
  return fetch(url).then(response => response.text()).then(res => {
    binaries = res.match(/href="espruino[^"]*"/g).map(s=>{
      var name = s.slice(6,-1);
      return { name : name, url : url+name };
    });
    console.log("Found Binaries:\n  " + binaries.map(b=>b.name).join("\n  "));
  });
}

function getBoardList() {
  let boards = require("fs").readdirSync(BOARD_DIR)
   .filter(f => f.endsWith(".json"));
  console.log("Found Boards:\n  " + boards.join("\n  "));
  return Promise.resolve(boards);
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

