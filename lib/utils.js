const fs = require("fs");

/* Logging: everything (including the very chatty output of the 'espruino'
module) goes to the log file. Only messages sent with utils.log/utils.error
go to the terminal, unless verbose mode is on. */
let logStream;
let verbose = false;
const origLog = console.log, origError = console.error, origWarn = console.warn;
const stamp = () => new Date().toISOString().slice(11,23);

function toLogFile(prefix, args) {
  if (!logStream) return;
  const text = args.map(a => typeof a=="string" ? a : require("util").inspect(a)).join(" ");
  logStream.write(stamp()+" "+prefix+text+"\n");
}

exports.setupLogging = function(logFile, isVerbose) {
  verbose = !!isVerbose;
  if (logFile) logStream = fs.createWriteStream(logFile);
  // Redirect anything else that writes to console
  console.log = function() { toLogFile("", [...arguments]); if (verbose) origLog.apply(console, arguments); };
  console.warn = function() { toLogFile("W ", [...arguments]); if (verbose) origWarn.apply(console, arguments); };
  console.error = function() { toLogFile("E ", [...arguments]); if (verbose) origError.apply(console, arguments); };
};

/// Log to terminal and log file
exports.log = function() {
  toLogFile("# ", [...arguments]);
  origLog.apply(console, arguments);
};
exports.error = function() {
  toLogFile("! ", [...arguments]);
  origError.apply(console, arguments);
};
exports.closeLog = function() {
  return new Promise(resolve => logStream ? logStream.end(resolve) : resolve());
};

exports.delay = function(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/// Run a command; resolves with its combined output, rejects with exit code
exports.exec = function(cmd, workingDir) {
  console.log("Launching: "+cmd);
  var args = cmd.split(" ").filter(a => a!=""); // ignore repeated/trailing spaces
  cmd = args.shift();
  return new Promise((resolve,reject) => {
    var output = "";
    var ps = require("child_process").spawn(cmd,args, {
      cwd : workingDir,
    });
    ps.stdout.on('data', data => {
      output += data;
      console.log(`: ${data.toString().trim().split("\n").join("\n: ")}`);
    });
    ps.stderr.on('data', data => {
      output += data;
      console.log(`! ${data.toString().trim().split("\n").join("\n! ")}`);
    });
    ps.on('error', err => { // eg. command not found
      err.output = output;
      reject(err);
    });
    ps.on('exit', function (code, signal) {
      console.log(`child process exited with code ${code} and signal ${signal}`);
      if (code || signal) {
        var e = new Error(`${cmd} failed (code ${code}, signal ${signal})`);
        e.code = code;
        e.output = output;
        return reject(e);
      }
      resolve(output);
    });
  });
};
