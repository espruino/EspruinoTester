// Drawing into offscreen 1 bit and 4 bit 128x128 Graphics (small enough for every board's RAM)
function bench(name, fn) { // prints "BENCH <name> <ms>", timed with the device's own clock
  process.memory(); // garbage collect first so earlier benchmarks don't affect this one
  var t = Date.now();
  fn();
  print("BENCH "+name+" "+(Date.now()-t).toFixed(1));
}
function draw(g) {
  bench(g.getBPP()+"bpp_clear_20", function() { for (var i=0;i<20;i++) g.clear(); });
  bench(g.getBPP()+"bpp_fillRect_100", function() { for (var i=0;i<100;i++) g.setColor(i&1).fillRect(i,i,i+60,i+40); });
  bench(g.getBPP()+"bpp_line_200", function() { for (var i=0;i<200;i++) g.drawLine(0,i&127,127,127-(i&127)); });
  bench(g.getBPP()+"bpp_circle_50", function() { for (var i=0;i<50;i++) g.fillCircle(64,64,10+i); });
  bench(g.getBPP()+"bpp_text4x6_100", function() { g.setFont("4x6"); for (var i=0;i<100;i++) g.drawString("Hello World", i, i); });
  bench(g.getBPP()+"bpp_vector_20", function() { g.setFont("Vector",30); for (var i=0;i<20;i++) g.drawString("Hello", 10, i*5); });
}

{ // run as one block, once fully uploaded
draw(Graphics.createArrayBuffer(128,128,1));
draw(Graphics.createArrayBuffer(128,128,4));
print("PASS");
}
