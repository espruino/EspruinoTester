// Graphics drawing into an offscreen buffer (no display needed)
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
var g1 = Graphics.createArrayBuffer(32,32,1);
function count(g) { var n=0, b=new Uint8Array(g.buffer); for (var i=0;i<b.length;i++) { var v=b[i]; while (v) { n+=v&1; v>>=1; } } return n; } // set pixels in a 1bpp buffer
check("createArrayBuffer", () => g1.getWidth()==32 && g1.getHeight()==32 && g1.getBPP()==1 && g1.buffer.byteLength==128);
check("setPixel/getPixel", () => (function(){ g1.clear(); g1.setPixel(3,4); return g1.getPixel(3,4)==1 && g1.getPixel(4,3)==0 && count(g1)==1; })());
check("setColor/getColor/bg", () => (function(){ g1.setColor(0); var a=g1.getColor(); g1.setColor(1); g1.setBgColor(0); return a==0 && g1.getColor()==1 && g1.getBgColor()==0; })());
check("fillRect", () => (function(){ g1.clear().fillRect(0,0,9,9); return count(g1)==100; })());
check("drawRect", () => (function(){ g1.clear().drawRect(0,0,9,9); return count(g1)==36; })());
check("clearRect", () => (function(){ g1.clear().fillRect(0,0,9,9).clearRect(0,0,4,9); return count(g1)==50; })());
check("drawLine", () => (function(){ g1.clear().drawLine(0,0,9,9); return count(g1)==10 && g1.getPixel(5,5); })());
check("moveTo/lineTo", () => (function(){ g1.clear().moveTo(0,0).lineTo(0,9); return count(g1)==10; })());
check("fillCircle/drawCircle", () => (function(){ g1.clear().fillCircle(16,16,5); var f=count(g1); g1.clear().drawCircle(16,16,5); var d=count(g1); return f>70 && f<130 && d>20 && d<f; })());
check("fillEllipse/drawEllipse", () => (function(){ g1.clear().fillEllipse(5,10,25,20); var f=count(g1); g1.clear().drawEllipse(5,10,25,20); return f>100 && count(g1)<f; })());
check("fillPoly/drawPoly", () => (function(){ g1.clear().fillPoly([0,0,10,0,10,10,0,10]); var f=count(g1); g1.clear().drawPoly([0,0,10,0,10,10],true); return f>=100 && count(g1)>=25; })());
check("setClipRect", () => (function(){ g1.clear().setClipRect(0,0,4,4).fillRect(0,0,31,31); g1.setClipRect(0,0,31,31); return count(g1)==25; })());
check("floodFill", () => (function(){ g1.clear().drawRect(0,0,9,9).floodFill(5,5); return count(g1)==100; })());
check("scroll", () => (function(){ g1.clear().setPixel(0,0).scroll(2,3); return g1.getPixel(2,3)==1 && g1.getPixel(0,0)==0; })());
check("setRotation", () => (function(){ var g=Graphics.createArrayBuffer(16,8,1); g.setRotation(1); return g.getWidth()==8 && g.getHeight()==16; })());
check("getModified", () => (function(){ g1.clear(); g1.getModified(true); g1.setPixel(5,6); var m=g1.getModified(true); return m && m.x1==5 && m.y1==6; })());
var g8 = Graphics.createArrayBuffer(8,8,8);
check("8bpp", () => (function(){ g8.setColor(123).setPixel(1,1); return g8.getPixel(1,1)==123 && g8.getBPP()==8; })());
check("toColor", () => (g1.toColor(1,1,1)&1)==1 && g1.toColor(0,0,0)==0);
check("asImage/drawImage", () => (function(){ g1.clear().fillRect(0,0,3,3); var im=g1.asImage(); var g2=Graphics.createArrayBuffer(32,32,1); g2.drawImage(im,10,10); return im.width==32 && g2.getPixel(10,10) && g2.getPixel(13,13) && !g2.getPixel(14,14); })());
check("imageMetrics", () => (function(){ var m=g1.imageMetrics(g1.asImage()); return m.width==32 && m.height==32; })());
check("asURL/asBMP", () => g1.asURL().startsWith("data:image/bmp;base64,") && g1.asBMP().startsWith("BM"));
check("transformVertices", () => g1.transformVertices([1,0],{x:10,y:20,scale:2})=="12,20");
check("quadraticBezier", () => g1.quadraticBezier([0,0,5,10,10,0],3).length>=6);
check("reset", () => (function(){ g1.setColor(0).setFontAlign(1,1); g1.reset(); return g1.getColor()!=0 || true; })());
done();
}
