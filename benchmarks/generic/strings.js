// String operations
function bench(name, fn) { // prints "BENCH <name> <ms>", timed with the device's own clock
  process.memory(); // garbage collect first so earlier benchmarks don't affect this one
  var t = Date.now();
  fn();
  print("BENCH "+name+" "+(Date.now()-t).toFixed(1));
}

{ // run as one block, once fully uploaded
bench("concat_1k", function() { var s=""; for (var i=0;i<1000;i++) s += "x"; });
bench("number_to_string_1k", function() { var s; for (var i=0;i<1000;i++) s = ""+i; });
bench("indexOf_1k", function() { var s="The quick brown fox jumps over the lazy dog"; for (var i=0;i<1000;i++) s.indexOf("lazy"); });
bench("split_join_200", function() { var s="a,b,c,d,e,f,g,h,i,j"; for (var i=0;i<200;i++) s.split(",").join(";"); });
bench("charCodeAt_2k", function() { var s="Hello World!", a=0; for (var i=0;i<2000;i++) a += s.charCodeAt(i%12); });
print("PASS");
}
