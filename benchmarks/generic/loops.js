// Interpreter speed: loops and basic arithmetic
function bench(name, fn) { // prints "BENCH <name> <ms>", timed with the device's own clock
  process.memory(); // garbage collect first so earlier benchmarks don't affect this one
  var t = Date.now();
  fn();
  print("BENCH "+name+" "+(Date.now()-t).toFixed(1));
}

{ // run as one block, once fully uploaded
bench("for_empty_5k", function() { for (var i=0;i<5000;i++); });
bench("while_5k", function() { var i=0; while (i<5000) i++; });
bench("int_maths_2500", function() { var a=0; for (var i=0;i<2500;i++) a = (a + i*3) & 0xFFFF; });
bench("float_maths_2500", function() { var a=0; for (var i=0;i<2500;i++) a += i*1.5/3.7; });
bench("Math_sin_2k", function() { var a=0; for (var i=0;i<2000;i++) a += Math.sin(i); });
print("PASS");
}
