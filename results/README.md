# Results

Each board's run is written to `results/<git hash>.<BOARD>.json`, for tools that graph and
compare results across firmware versions. The git hash is the short hash the firmware reports in
`process.env.GIT_COMMIT` (read from the board before the tests, so it's right even with `--no-flash`).
Another run for the same commit and board overwrites the file.

```js
{
  "format": 1,                     // layout version of this file
  "board": "PIXLJS",
  "git_commit": "c2ad94aed",       // null if the board couldn't be read (file is then unknown.<BOARD>.json)
  "version": "2v29.565",
  "date": "2026-12-02T18:56:27.459Z",
  "duration_ms": 30362,            // whole run for this board, including flashing
  "flashed": true,                 // false with --no-flash
  "filter": null,                  // --test value: if set, only some tests/benchmarks were run
  "error": null,                   // board-level error, eg. couldn't flash or connect
  "firmware": { "file": "espruino_2v29.565_pixljs.zip",
                "size_bytes": 313816 }, // Espruino image only (no softdevice/bootloader). With
                                        // --no-flash it's kept from an earlier run, else null
  "device": { "env": {...},        // process.env on the board
              "memory": {...} },   // process.memory() after reset, before any test
  "tests": { "total": 2, "passed": 2, "failed": 0,
             "results": [ { "name": "generic/array.js", "pass": true, "reason": null, "duration_ms": 889 } ] },
  "benchmarks": { "results": { "generic/arrays/array_push_1k": 685.4 }, // ms on the device, lower is better
                  "failed": [ { "name": "generic/loops.js", "reason": "timed out" } ] }
}
```

The files themselves aren't committed (see `.gitignore`) - only this README.
