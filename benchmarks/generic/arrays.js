// Arrays, typed arrays and objects
function bench(name, fn) { // prints "BENCH <name> <ms>", timed with the device's own clock
  process.memory(); // garbage collect first so earlier benchmarks don't affect this one
  var t = Date.now();
  fn();
  print("BENCH "+name+" "+(Date.now()-t).toFixed(1));
}

{ // run as one block, once fully uploaded
bench("array_push_1k", function() { var a=[]; for (var i=0;i<1000;i++) a.push(i); });
bench("array_read_2k", function() { var a=[1,2,3,4,5,6,7,8,9,10], s=0; for (var i=0;i<2000;i++) s += a[i%10]; });
bench("array_sort_200", function() { var a=[]; for (var i=0;i<200;i++) a.push((i*7919)%200); a.sort(function(x,y) { return x-y; }); });
bench("array_map_500", function() { var a=new Array(500); a.fill(1); a.map(function(x) { return x*2; }); });
// Array.fill on an array that already has its elements (writes go through an array iterator)
bench("array_fill_existing_200x10", function() { var a=[]; for (var i=0;i<200;i++) a.push(0); for (var i=0;i<10;i++) a.fill(i); });
// E.FFT on a normal array writes its results back through an array iterator
bench("FFT_array_128x5", function() { var a=[]; for (var i=0;i<128;i++) a.push(i&3); for (var i=0;i<5;i++) E.FFT(a); });
bench("uint8_write_2k", function() { var a=new Uint8Array(256); for (var i=0;i<2000;i++) a[i&255] = i; });
bench("uint8_fill_50x1k", function() { var a=new Uint8Array(1024); for (var i=0;i<50;i++) a.fill(i); });
bench("object_props_1k", function() { var o={}; for (var i=0;i<1000;i++) o["k"+(i%50)] = i; });
bench("JSON_100", function() { var o={a:1,b:"two",c:[1,2,3],d:{e:true}}; for (var i=0;i<100;i++) JSON.parse(JSON.stringify(o)); });
print("PASS");
}
