exports.exec = function(cmd, workingDir) {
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
