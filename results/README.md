# Results

Each board's results are written to `results/<git hash>.<BOARD>.json`, for tools that graph and
compare results across firmware versions. The git hash is the short hash the firmware reports in
`process.env.GIT_COMMIT` (read from the board before the tests, so it's right even with `--no-flash`).
If the board couldn't be read, the file is `unknown.<BOARD>.json` and each run replaces it.

Runs for the same commit and board are **merged**: each test and benchmark keeps its latest result,
so a run with `--test` or `--bench-only` only updates what it ran. Tests that didn't get to run
(eg. flashing or connecting failed) don't replace earlier results. Every run is listed in `runs`.

```js
{
  "format": 2,                     // layout version of this file. Files in an older format are replaced
  "board": "PIXLJS",
  "git_commit": "240d6c7f4",
  "version": "2v29.571",
  "updated": "2026-12-02T20:40:00.000Z",  // time of the last run
  "firmware": { "file": "espruino_2v29.571_pixljs.zip",
                "size_bytes": 313992 },   // Espruino image only (no softdevice/bootloader).
                                          // null until a run downloads the firmware (not --no-flash)
  "device": { "env": {...},        // process.env on the board (from the last run)
              "memory": {...} },   // process.memory() after reset, before any test
  "runs": [ {                      // one per run, oldest first
    "date": "2026-12-02T20:13:50.000Z",
    "duration_ms": 77000,          // whole run for this board, including flashing
    "flashed": true,               // false with --no-flash
    "filter": null,                // --test value, if only some tests/benchmarks were run
    "tests_run": 29, "benchmarks_run": 6,
    "error": null                  // board-level error, eg. couldn't flash or connect
  } ],
  "tests": { "total": 29, "passed": 29, "failed": 0,   // over the latest result of each test
             "results": [ { "name": "generic/array.js", "pass": true, "reason": null,
                            "duration_ms": 889, "date": "2026-12-02T20:13:50.000Z" } ] }, // sorted by name
  "benchmarks": { "results": { "generic/arrays/array_push_1k": 669.1 }, // ms on the device, lower is better
                  "failed": [ { "name": "generic/loops.js", "reason": "timed out" } ] } // benchmark files whose
                                                                                      // latest run didn't finish
}
```

Benchmark names include their iteration count, and are renamed if what they do changes, so the same
name can be compared across files.

The files themselves aren't committed (see `.gitignore`) - only this README.
