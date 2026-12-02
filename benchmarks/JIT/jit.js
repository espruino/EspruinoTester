// The same code interpreted and JIT compiled (ARM boards only)
function bench(name, fn) { // prints "BENCH <name> <ms>", timed with the device's own clock
  process.memory(); // garbage collect first so earlier benchmarks don't affect this one
  var t = Date.now();
  fn();
  print("BENCH "+name+" "+(Date.now()-t).toFixed(1));
}
function loopI(n) { var a=0; for (var i=0;i<n;i++) a = (a + i*3) & 0xFFFF; return a; }
function loopJ(n) { "jit"; var a=0; for (var i=0;i<n;i++) a = (a + i*3) & 0xFFFF; return a; }
function fibI(n) { return n<2 ? n : fibI(n-1)+fibI(n-2); }
function fibJ(n) { "jit"; return n<2 ? n : fibJ(n-1)+fibJ(n-2); }

{ // run as one block, once fully uploaded
if (typeof loopJ["\xFFjit"] != "string" || typeof fibJ["\xFFjit"] != "string") print("NOT JIT COMPILED");
bench("loop_interpreted_2500", function() { loopI(2500); });
bench("loop_jit_2500", function() { loopJ(2500); });
bench("fib_interpreted_15", function() { fibI(15); });
bench("fib_jit_15", function() { fibJ(15); });
print(loopI(5000)==loopJ(5000) && fibI(15)==fibJ(15) && typeof loopJ["\xFFjit"]=="string" ? "PASS" : "FAIL");
}
