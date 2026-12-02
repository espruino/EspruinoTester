/* Runs tests on a device over a single persistent connection.

We used to call require("espruino").sendCode for each test, but that opens and
closes a connection each time. With the node-ble (DBus) backend each new
connection adds another 'valuechanged' listener without removing the old one,
so by the Nth test every byte received was duplicated N times (which broke
board detection and made results unreliable). Keeping one connection is
also much faster.

A test passes when it prints a line containing just 'PASS' with no uncaught
error before it. It fails if it prints 'FAIL', has any uncaught error (even if it
then prints PASS - eg. a line with a SyntaxError that was skipped), or times out.
*/
const utils = require("./utils.js");

const TEST_TIMEOUT = 20000; // ms - max time for one test
const UNCAUGHT_GRACE = 3000; // ms - after an uncaught error, how long to wait for PASS/FAIL
const CONNECT_ATTEMPTS = 4;

let initialised = false;
let connected = false;
let onData = () => {};
let onDisconnect = () => {};

function init() {
  if (initialised) return Promise.resolve();
  return new Promise(resolve => require("espruino").init(() => {
    initialised = true;
    // We use node-ble (BlueZ over DBus). Stop noble also scanning over raw
    // HCI at the same time, as it slows down/interferes with connections
    Espruino.Config.BLUETOOTH_LOW_ENERGY = false;
    resolve();
  }));
}

function connectOnce(port) {
  return new Promise((resolve, reject) => {
    let done = false; // serial_node_ble can call the open callback twice on failure
    Espruino.Core.Serial.startListening(data => {
      data = new Uint8Array(data);
      let s = "";
      for (let i=0;i<data.length;i++) s += String.fromCharCode(data[i]);
      // Espruino sends XOFF/XON (flow control) when its input buffer fills during an upload. They
      // can land at the start of an output line ("\x13\x11PASS"), so remove them
      onData(s.replace(/[\x11\x13]/g, ""));
    });
    Espruino.Core.Serial.open(port, status => {
      if (done) return;
      done = true;
      if (status === undefined) return reject(new Error("Unable to connect to "+port));
      connected = true;
      resolve();
    }, () => { // disconnected
      let wasConnected = connected;
      connected = false;
      if (!done) { done = true; reject(new Error("Disconnected while connecting")); }
      if (wasConnected) onDisconnect();
    });
  });
}

function connect(port) {
  let attempt = 0;
  function tryConnect() {
    attempt++;
    return connectOnce(port).catch(err => {
      if (attempt >= CONNECT_ATTEMPTS) throw err;
      utils.log(`  Connection failed (${err.message}), retrying...`);
      // a scan helps BlueZ find the device again if it has forgotten it
      return new Promise(resolve => Espruino.Core.Serial.getPorts(() => resolve()))
        .then(() => utils.delay(2000))
        .then(tryConnect);
    });
  }
  return tryConnect();
}

function disconnect() {
  if (!connected) return Promise.resolve();
  return new Promise(resolve => {
    let t = setTimeout(resolve, 3000);
    onDisconnect = () => { clearTimeout(t); resolve(); };
    Espruino.Core.Serial.close();
  });
}

const stripAnsi = s => s.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, "");

/// Look for a result line in what the device has printed
function findResult(output) {
  let lines = stripAnsi(output).split(/\r\n|\n|\r/).map(l => l.replace(/^[>\s]+/, "").trim());
  if (lines.includes("PASS")) return "PASS";
  if (lines.includes("FAIL")) return "FAIL";
  return undefined;
}

function runTest(test) {
  return new Promise(resolve => {
    let output = "";
    let start = Date.now();
    let timeout, graceTimeout;
    let finished = false;
    function finish(pass, reason) {
      if (finished) return;
      finished = true;
      clearTimeout(timeout);
      clearTimeout(graceTimeout);
      onData = () => {};
      onDisconnect = () => {};
      Object.assign(test, { pass, reason, output, time : Date.now()-start });
      resolve(test);
    }
    onData = data => {
      output += data;
      let result = findResult(output);
      if (result=="PASS" && /Uncaught/.test(output))
        return finish(false, "printed PASS, but had an uncaught error");
      if (result) return finish(result=="PASS", result=="PASS" ? "" : "test printed FAIL");
      if (!graceTimeout && /Uncaught/.test(output))
        graceTimeout = setTimeout(() => finish(false, "uncaught error"), UNCAUGHT_GRACE);
    };
    onDisconnect = () => finish(false, "disconnected during test");
    timeout = setTimeout(() => finish(false, "timed out"), TEST_TIMEOUT);
    Espruino.callProcessor("transformForEspruino", test.content, code => {
      Espruino.Core.CodeWriter.writeToEspruino(code, () => {});
    });
  });
}

/// Run all tests in sequence on the device on `port`. Fills in test.pass/reason/output/time
/// options = { baud : serial baud rate (default 9600) }
exports.runTests = function(port, tests, options) {
  options = options||{};
  utils.log(`Connecting to ${port}...`);
  return init().then(() => {
    Espruino.Config.BAUD_RATE = options.baud || 9600;
    return connect(port);
  }).then(() => {
    utils.log("  Connected");
    let promise = Promise.resolve();
    tests.forEach(test => {
      promise = promise.then(() => {
        if (connected) return;
        utils.log("  Reconnecting...");
        return connect(port);
      }).then(() => {
        console.log("TESTING "+test.path);
        return runTest(test);
      }, err => {
        Object.assign(test, { pass : false, reason : "couldn't connect: "+err.message, output : "", time : 0 });
      }).then(() => {
        console.log(`Output of ${test.name}:\n${test.output}`);
        utils.log(`  ${test.pass?"PASS":"FAIL"}  ${test.name}  (${(test.time/1000).toFixed(1)}s)${test.reason?" - "+test.reason:""}`);
        if (!test.pass && test.output.trim()) {
          let out = stripAnsi(test.output).split(/\r\n|\n|\r/).filter(l => l.trim()!="" && l.trim()!=">");
          // skip the boot banner that reset() prints
          let i = out.findIndex(l => /\(c\) \d+ G\.Williams/.test(l));
          if (i>=0) out = out.slice(i+1);
          if (out.length > 20) out = ["..."].concat(out.slice(-20));
          utils.log(out.map(l => "      | "+l).join("\n"));
        }
      });
    });
    return promise;
  }).catch(err => {
    utils.error("  "+err.message);
    tests.forEach(test => {
      if (test.pass === undefined) Object.assign(test, { pass : false, reason : err.message, output : "", time : 0 });
    });
  }).then(() => disconnect());
};
