#!/usr/bin/node
/*
Espruino Tester - flashes the latest Espruino firmware onto boards connected
to a Raspberry Pi and runs tests on them. See README.md.
*/
const fs = require("fs");
const RJSON = require("relaxed-json");
const flash = require("./lib/flash.js");
const runner = require("./lib/runner.js");
const utils = require("./lib/utils.js");

const BOARD_DIR = __dirname+"/boards/";
const TEST_DIR = __dirname+"/tests/";
const BENCHMARK_DIR = __dirname+"/benchmarks/";
const BINARY_DIR = __dirname+"/bin/";
const LOG_DIR = __dirname+"/logs/";
const RESULTS_DIR = __dirname+"/results/";
const BINARY_URL = "https://www.espruino.com/binaries/travis/";

var options = {
  noFlash  : false,
  forceFlash : false,
  showHelp : false,
  verbose : false,
  git : "master", // folder on BINARY_URL: a branch name - 'master' is the latest build. Old commits aren't kept
  boards : [],
  testFilter : undefined,
  tests : true,      // run tests
  benchmarks : true, // run benchmarks (after the tests)
};

for (var i=2;i<process.argv.length;i++) {
  var arg = process.argv[i];
  switch (arg) {
    case "--help" : options.showHelp = true; break;
    case "--no-flash" : options.noFlash = true; break;
    case "--force-flash" : options.forceFlash = true; break;
    case "--verbose" : case "-v" : options.verbose = true; break;
    case "--git" : options.git = process.argv[++i]; break;
    case "--board" : options.boards.push(process.argv[++i]); break;
    case "--all" : options.boards = getBoardList(); break;
    case "--test" : options.testFilter = process.argv[++i]; break;
    case "--no-bench" : options.benchmarks = false; break;
    case "--bench-only" : options.tests = false; break;
    default: console.log("Unknown argument : ", arg);
             options.showHelp = true;
             break;
  }
}
if (options.showHelp) {
  console.log(`Espruino Tester

USAGE: ./index.js [options]
          --help          show this message
          --board NAME    test the board in boards/NAME.json (can be repeated, default: all boards)
          --all           test all boards in boards/ (the default)
          --no-flash      do not reflash devices, just reset them
          --force-flash   always reflash, even if the device already has the right firmware
          --git BRANCH    use the latest firmware built from this branch (default: master)
          --test TEXT     only run tests (and benchmarks) whose path contains TEXT
          --no-bench      don't run benchmarks after the tests
          --bench-only    only run benchmarks, not tests
          --verbose, -v   show all debug output (it's always written to logs/)

Boards: ${getBoardList().join(", ")}
`);
  process.exit(1);
}
if (!options.boards.length) options.boards = getBoardList();

fs.mkdirSync(LOG_DIR, {recursive:true});
const logFile = LOG_DIR + new Date().toISOString().replace(/[:.]/g,"-").slice(0,19) + ".log";
utils.setupLogging(logFile, options.verbose);
utils.log("Espruino Tester\n---------------");
utils.log("Full log: "+logFile);

var binaries = [];

// Returns a promise, fills in `binaries` with all binaries listed
function getBinaryList() {
  const url = BINARY_URL+options.git+"/";
  return fetch(url).then(response => {
    if (!response.ok) throw new Error(`Can't get binary list from ${url} (HTTP ${response.status})`);
    return response.text();
  }).then(res => {
    binaries = (res.match(/href="espruino[^"]*"/g)||[]).map(s=>{
      var name = s.slice(6,-1);
      return { name : name, url : url+name };
    });
    console.log("Found Binaries:\n  " + binaries.map(b=>b.name).join("\n  "));
    if (!binaries.length) throw new Error("No binaries found at "+url);
  });
}

function getBoardList() {
  return fs.readdirSync(BOARD_DIR)
   .filter(f => f.endsWith(".json"))
   .map(f => f.slice(0,-5));
}

function extractNordicDFU(binary) {
  return require("jszip").loadAsync(binary.contents)
  .then(zip => {
    var files = Object.values(zip.files);
    console.log("ZIP contains files:", files.map(f=>f.name));
    var binFile = files.find(f => f.name.endsWith(".bin"));
    if (!binFile) throw new Error("No binary file found in "+binary.name);
    return binFile.async("nodebuffer");
  }).then(binContents => {
    binary.contents = binContents;
    binary.name = binary.name.slice(0,-4)+".bin";
  });
}

// Download the firmware for the board and create a binary to flash.
// Returns {filename, offset} (or {files, storage} for ESP32), plus
// firmware:{file, size} - size is of the Espruino image alone (not softdevice/bootloader)
function prepareFirmware(boardJSON) {
  // firmware is eg "espruino_%v_pixljs.zip"
  var binaryRegex = new RegExp("^"+boardJSON.firmware.replace(/\./g,"\\.").replace("%v","[^_]+")+"$");
  var binary = binaries.find(bin => binaryRegex.test(bin.name));
  if (!binary) throw new Error(`Binary matching ${boardJSON.firmware} not found!`);
  utils.log("Firmware: "+binary.url);
  var offset = 0|boardJSON.firmware_offset;
  var firmware = { file : binary.name };
  return fetch(binary.url).then(response => {
    if (!response.ok) throw new Error(`Can't download ${binary.url} (HTTP ${response.status})`);
    return response.arrayBuffer();
  }).then(binaryContents => {
    binary.contents = Buffer.from(binaryContents);
    if (binary.name.endsWith(".tgz"))
      return prepareESP32Firmware(boardJSON, binary);
    if (binary.name.endsWith(".zip"))
      return extractNordicDFU(binary);
  }).then(esp32 => {
    if (esp32) {
      firmware.size = fs.statSync(esp32.files[esp32.files.length-1].filename).size; // the app
      return Object.assign(esp32, { firmware : firmware });
    }
    firmware.size = binary.contents.length;
    var binaryFileName = BINARY_DIR + binary.name;
    if (boardJSON.softdevice) {
      // if softdevice, create a full binary including the SD and app
      console.log("Prepending "+boardJSON.softdevice);
      var sd = fs.readFileSync(BINARY_DIR+boardJSON.softdevice);
      var full = Buffer.alloc(offset + binary.contents.length);
      full.fill(0xFF);
      full.set(sd, 0);
      full.set(binary.contents, offset);
      binary.contents = full;
      offset = 0;
    }
    if (boardJSON.patch_bootloader) {
      console.log("Patching in bootloader "+boardJSON.patch_bootloader);
      var boot = fs.readFileSync(BINARY_DIR+boardJSON.patch_bootloader);
      binary.contents.set(boot, 0);
      offset = 0;
    }
    fs.writeFileSync(binaryFileName, binary.contents);
    console.log("Written to "+binaryFileName);
    return { filename : binaryFileName, offset : offset, firmware : firmware };
  });
}

// Parse an ESP32 partition table binary into [{type,subtype,offset,size,label}]
function parseESP32Partitions(buf) {
  var parts = [];
  for (var i=0; i+32<=buf.length; i+=32) {
    if (buf.readUInt16LE(i)!=0x50AA) break; // magic
    parts.push({ type : buf[i+2], subtype : buf[i+3],
                 offset : buf.readUInt32LE(i+4), size : buf.readUInt32LE(i+8),
                 label : buf.toString("latin1", i+12, i+28).replace(/\0.*$/,"") });
  }
  return parts;
}

// ESP32 firmware comes as a .tgz with bootloader, partition table and app.
// Returns {files:[{offset,filename}], storage:{offset,size}}
function prepareESP32Firmware(boardJSON, binary) {
  var tgzFile = BINARY_DIR + binary.name;
  var dir = BINARY_DIR + binary.name.slice(0,-4);
  fs.writeFileSync(tgzFile, binary.contents);
  fs.rmSync(dir, {recursive:true, force:true});
  require("child_process").execFileSync("tar", ["xzf", tgzFile, "-C", BINARY_DIR]);
  fs.rmSync(tgzFile);
  var files = fs.readdirSync(dir).filter(f => f.endsWith(".bin"));
  console.log("TGZ contains files:", files);
  var find = re => {
    var f = files.find(f => re.test(f));
    if (!f) throw new Error(`No file matching ${re} in ${binary.name}`);
    return dir+"/"+f;
  };
  var bootloader = find(/^bootloader/), partitionTable = find(/^partition/), app = find(/^espruino/);
  var parts = parseESP32Partitions(fs.readFileSync(partitionTable));
  console.log("Partitions:", parts);
  var appPart = parts.find(p => p.type==0 && p.label=="factory") || parts.find(p => p.type==0);
  var storagePart = parts.find(p => p.type==1 && p.label=="storage");
  if (!appPart) throw new Error("No app partition found in partition table");
  var cfg = boardJSON.esptool || {};
  return {
    files : [
      // ESP32 bootloader is at 0x1000 (0 on newer chips like C3/S3)
      { offset : cfg.bootloader_offset!==undefined ? cfg.bootloader_offset : 0x1000, filename : bootloader },
      { offset : cfg.partition_table_offset!==undefined ? cfg.partition_table_offset : 0x8000, filename : partitionTable },
      { offset : appPart.offset, filename : app }],
    storage : storagePart ? { offset : storagePart.offset, size : storagePart.size } : undefined
  };
}

// Load all .js files in the given directories of baseDir (tests/ or benchmarks/)
function loadTests(baseDir, dirs) {
  var tests = [];
  dirs.forEach(testDir => {
    fs.readdirSync(baseDir+testDir).filter(f=>f.endsWith(".js")).sort().forEach(testFile => {
      var path = baseDir + testDir + "/" + testFile;
      if (options.testFilter && !path.includes(options.testFilter)) return;
      tests.push({ name : testDir+"/"+testFile, path : path,
                   content : fs.readFileSync(path).toString() });
    });
  });
  return tests;
}

/* Run first on every board: prints the firmware's process.env (VERSION,
GIT_COMMIT, BOARD...) and process.memory() so we know what was tested */
const INFO_PROBE = `print("INFO "+JSON.stringify({env:process.env,memory:process.memory()}));print("PASS");`;
function parseInfo(test) {
  var m = (test.output||"").match(/^[>\s]*INFO (\{.*\})\s*$/m);
  try { return m ? JSON.parse(m[1]) : undefined; } catch (e) { return undefined; }
}

/* A benchmark is run like a test (it must print PASS), and prints a line
"BENCH <name> <ms>" for each thing it times, using Date.now() on the device.
Returns [{name, ms}] */
function parseBenchmarks(test) {
  var results = [];
  (test.output||"").replace(/\x1b\[[0-9;?]*[A-Za-z]/g, "").split(/\r\n|\n|\r/).forEach(line => {
    var m = line.replace(/^[>\s]+/, "").trim().match(/^BENCH (\S+) ([\d.]+)$/);
    if (m) results.push({ name : test.name.replace(/\.js$/,"")+"/"+m[1], ms : parseFloat(m[2]) });
  });
  return results;
}

// flashOptions = {filename, offset} or {files, storage} for ESP32, plus noFlash, forceFlash
function flashBoard(boardJSON, flashOptions) {
  if (boardJSON.esptool)
    return flash.ESP32(boardJSON, flashOptions);
  var pins = boardJSON.pins || {};
  if (pins.pi_swdio)
    return flash.NRF52(boardJSON, flashOptions);
  if (pins.pi_boot0) {
    if (flashOptions.noFlash) {
      utils.log("No reset method for STM32 boards - skipping");
      return Promise.resolve();
    }
    return flash.STM32_DFU(boardJSON, flashOptions);
  }
  throw new Error("Unknown board flashing style");
}

// Returns a promise resolving to a results object
function testBoard(boardName) {
  utils.log("=====================================================");
  utils.log(" Testing "+boardName);
  utils.log("=====================================================");
  var boardJSON = RJSON.parse(fs.readFileSync(BOARD_DIR+boardName+".json").toString());
  console.log(boardJSON);
  var tests = options.tests ? loadTests(TEST_DIR, boardJSON.tests) : [];
  var benchmarks = options.benchmarks ? loadTests(BENCHMARK_DIR, boardJSON.benchmarks || ["generic"]) : [];
  var info = { name : "info", path : "(board info)", content : INFO_PROBE };
  var result = { board : boardJSON.board, tests : tests, benchmarks : benchmarks,
                 date : new Date(), flashed : false };
  var start = Date.now();

  return Promise.resolve().then(() => {
    if (options.noFlash) return flashBoard(boardJSON, {noFlash:true});
    return prepareFirmware(boardJSON).then(fw => {
      result.firmware = fw.firmware;
      return flashBoard(boardJSON, Object.assign(fw, { forceFlash : options.forceFlash }));
    }).then(() => result.flashed = true);
  }).then(() => {
    // all on one connection: board info, then tests, then benchmarks
    return runner.runTests(boardJSON.port, [info].concat(tests, benchmarks), { baud : boardJSON.baud });
  }).then(() => {
    result.info = parseInfo(info);
    if (!result.info) utils.error("Couldn't read board info (process.env)");
    benchmarks.forEach(b => b.results = parseBenchmarks(b));
  }).catch(err => {
    utils.error("ERROR: "+(err.message||err));
    result.error = err.message||String(err);
  }).then(() => {
    result.time = Date.now()-start;
    writeResultsFile(result);
    return result;
  });
}

/* Write results/<git hash>.<board>.json for later graphing/analysis - see
results/README.md for the format. Runs for the same commit and board are
merged: each test/benchmark keeps its latest result, and each run is listed
in `runs`. So a run with --test or --bench-only only updates what it ran. */
function writeResultsFile(r) {
  var env = (r.info && r.info.env) || {};
  var gitCommit = env.GIT_COMMIT; // from the board itself
  var file = RESULTS_DIR + (gitCommit||"unknown") + "." + r.board + ".json";
  var data;
  // don't merge into unknown.<board>.json - it could be from any firmware
  if (gitCommit && fs.existsSync(file)) {
    try {
      data = JSON.parse(fs.readFileSync(file).toString());
      if (data.format!=2) data = undefined; // older layout - start again
    } catch (e) { data = undefined; }
  }
  data = data || {
    format : 2, // bump if the layout of this file changes
    board : r.board,
    git_commit : gitCommit || null,
    version : null,
    updated : null,
    firmware : { file : null, size_bytes : null },
    device : { env : null, memory : null },
    runs : [],
    tests : { total : 0, passed : 0, failed : 0, results : [] },
    benchmarks : { results : {}, failed : [] },
  };
  data.version = env.VERSION || data.version;
  data.updated = new Date().toISOString();
  if (r.firmware && r.firmware.size!=null) // only known if this run downloaded it
    data.firmware = { file : r.firmware.file, size_bytes : r.firmware.size };
  if (r.info) data.device = { env : r.info.env, memory : r.info.memory };
  data.runs.push({
    date : r.date.toISOString(),
    duration_ms : r.time,
    flashed : r.flashed,
    filter : options.testFilter || null,
    tests_run : r.tests.filter(t => t.pass!==undefined).length,
    benchmarks_run : r.benchmarks.filter(b => b.pass!==undefined).length,
    error : r.error || null,
  });
  // tests: replace results by name. Skip tests that never ran (eg. flashing failed)
  r.tests.filter(t => t.pass!==undefined).forEach(t => {
    var entry = { name : t.name, pass : !!t.pass, reason : t.reason || null,
                  duration_ms : t.time || 0, date : r.date.toISOString() };
    var i = data.tests.results.findIndex(x => x.name==t.name);
    if (i>=0) data.tests.results[i] = entry; else data.tests.results.push(entry);
  });
  data.tests.results.sort((a,b) => a.name<b.name ? -1 : a.name>b.name ? 1 : 0);
  data.tests.total = data.tests.results.length;
  data.tests.passed = data.tests.results.filter(t => t.pass).length;
  data.tests.failed = data.tests.total - data.tests.passed;
  // benchmarks: replace times by name, and update the list of benchmark files that failed
  r.benchmarks.filter(b => b.pass!==undefined).forEach(b => {
    (b.results||[]).forEach(res => data.benchmarks.results[res.name] = res.ms);
    data.benchmarks.failed = data.benchmarks.failed.filter(f => f.name!=b.name);
    if (!b.pass) data.benchmarks.failed.push({ name : b.name, reason : b.reason || null });
  });
  fs.mkdirSync(RESULTS_DIR, {recursive:true});
  fs.writeFileSync(file, JSON.stringify(data, null, 2)+"\n");
  utils.log("Results: "+file);
}

function printSummary(results) {
  utils.log("\n=====================================================");
  utils.log(" RESULTS");
  utils.log("=====================================================");
  var allPass = true;
  results.forEach(r => {
    var passed = r.tests.filter(t => t.pass).length;
    if (r.error || passed != r.tests.length) allPass = false;
    utils.log(`${r.board}: PASSED ${passed}/${r.tests.length} in ${(r.time/1000).toFixed(0)}s${r.error?"  ERROR: "+r.error:""}`);
    r.tests.forEach(t => utils.log(`  ${t.pass?"PASS":"FAIL"}  ${t.name}${t.reason?"  ("+t.reason+")":""}`));
    // a benchmark that doesn't finish properly is a failure too
    r.benchmarks.filter(b => !b.pass).forEach(b => {
      allPass = false;
      utils.log(`  FAIL  benchmark ${b.name}${b.reason?"  ("+b.reason+")":""}`);
    });
  });
  printBenchmarks(results);
  return allPass;
}

// Table of benchmark times in ms: one row per benchmark, one column per board
function printBenchmarks(results) {
  var names = [], times = {};
  results.forEach(r => {
    times[r.board] = {};
    r.benchmarks.forEach(b => (b.results||[]).forEach(res => {
      if (!names.includes(res.name)) names.push(res.name);
      times[r.board][res.name] = res.ms;
    }));
  });
  if (!names.length) return;
  var boards = results.map(r => r.board);
  var nameWidth = Math.max.apply(null, names.map(n => n.length));
  var colWidth = Math.max.apply(null, boards.map(b => b.length).concat([8]));
  utils.log("\nBENCHMARKS (ms, measured on the device - lower is better)");
  utils.log("".padEnd(nameWidth)+boards.map(b => "  "+b.padStart(colWidth)).join(""));
  names.forEach(n => utils.log(n.padEnd(nameWidth)+boards.map(b =>
    "  "+(times[b][n]===undefined ? "-" : times[b][n].toFixed(1)).padStart(colWidth)).join("")));
}

// Save benchmark results next to the log file, so they can be compared over time
function saveBenchmarks(results) {
  var data = { date : new Date().toISOString(), git : options.git, boards : {} };
  results.forEach(r => {
    if (!r.benchmarks.length) return;
    var board = data.boards[r.board] = {};
    r.benchmarks.forEach(b => (b.results||[]).forEach(res => board[res.name] = res.ms));
  });
  if (!Object.keys(data.boards).length) return;
  var file = logFile.replace(/\.log$/, "-benchmarks.json");
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
  utils.log("Benchmark results: "+file);
}

// ==============================================================

// The 'espruino' module can throw from inside its BLE connect callbacks if a
// connection fails (it calls the open callback twice). Don't let that kill the
// whole run - the runner's retries/timeouts deal with the failed connection.
process.on("uncaughtException", err => {
  utils.error("Uncaught exception (continuing): "+(err.stack||err));
});

var results = [];
var needBinaries = !options.noFlash;
(needBinaries ? getBinaryList() : Promise.resolve()).then(() => {
  var promise = Promise.resolve();
  options.boards.forEach(board => {
    promise = promise.then(() => testBoard(board)).then(r => results.push(r));
  });
  return promise;
}).then(() => {
  saveBenchmarks(results);
  return printSummary(results);
}, err => {
  utils.error("ERROR: "+(err.message||err));
  return false;
}).then(allPass => {
  return utils.closeLog().then(() => process.exit(allPass ? 0 : 1));
});
