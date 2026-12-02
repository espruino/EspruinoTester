// Function calls and closures
function bench(name, fn) { // prints "BENCH <name> <ms>", timed with the device's own clock
  process.memory(); // garbage collect first so earlier benchmarks don't affect this one
  var t = Date.now();
  fn();
  print("BENCH "+name+" "+(Date.now()-t).toFixed(1));
}
function fib(n) { return n<2 ? n : fib(n-1)+fib(n-2); }

{ // run as one block, once fully uploaded
bench("fib_15", function() { fib(15); }); // 1973 calls
bench("call_2k", function() { var f = function(x) { return x+1; }; for (var i=0;i<2000;i++) f(i); });
bench("closure_2k", function() { var c=0, f = function() { c++; }; for (var i=0;i<2000;i++) f(); });
bench("method_2k", function() { var o = { n:0, inc:function() { this.n++; } }; for (var i=0;i<2000;i++) o.inc(); });
print("PASS");
}
