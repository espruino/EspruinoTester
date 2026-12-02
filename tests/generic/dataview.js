// DataView
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
var b = new ArrayBuffer(16), d = new DataView(b), u = new Uint8Array(b);
d.setUint8(0, 0xAB); check("Uint8", () => d.getUint8(0)==0xAB && u[0]==0xAB);
d.setInt8(1, -2); check("Int8", () => d.getInt8(1)==-2 && u[1]==254);
d.setUint16(2, 0x1234); check("Uint16 big endian (default)", () => d.getUint16(2)==0x1234 && u[2]==0x12 && u[3]==0x34);
d.setUint16(2, 0x1234, true); check("Uint16 little endian", () => d.getUint16(2,true)==0x1234 && u[2]==0x34);
d.setInt16(4, -1000); check("Int16", () => d.getInt16(4)==-1000);
d.setUint32(4, 0xDEADBEEF); check("Uint32", () => d.getUint32(4)==0xDEADBEEF && u[4]==0xDE);
d.setInt32(8, -123456, true); check("Int32 LE", () => d.getInt32(8,true)==-123456);
d.setFloat32(0, 1.5); check("Float32", () => d.getFloat32(0)==1.5);
d.setFloat64(8, Math.PI, true); check("Float64 LE", () => d.getFloat64(8,true)==Math.PI);
check("byteOffset", () => (function(){ var v=new DataView(b,4); v.setUint8(0,77); return u[4]==77; })());
done();
}
