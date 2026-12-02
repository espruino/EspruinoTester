// crypto module: AES
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
var c = require("crypto");
function hex(b) { return [].map.call(new Uint8Array(b), x => (256+x).toString(16).substr(1)).join(""); }
// FIPS-197 AES-128 test vector
var key = E.toUint8Array([0x00,0x01,0x02,0x03,0x04,0x05,0x06,0x07,0x08,0x09,0x0a,0x0b,0x0c,0x0d,0x0e,0x0f]);
var pt = E.toUint8Array([0x00,0x11,0x22,0x33,0x44,0x55,0x66,0x77,0x88,0x99,0xaa,0xbb,0xcc,0xdd,0xee,0xff]);
check("AES encrypt (ECB)", () => hex(c.AES.encrypt(pt, key, {mode:"ECB"}))=="69c4e0d86a7b0430d8cdb78070b4c55a");
check("AES decrypt (ECB)", () => hex(c.AES.decrypt(c.AES.encrypt(pt, key, {mode:"ECB"}), key, {mode:"ECB"}))==hex(pt));
check("AES CBC round trip", () => (function(){ var iv=new Uint8Array(16).fill(7); var e=c.AES.encrypt(pt,key,{iv:iv,mode:"CBC"}); return hex(c.AES.decrypt(e,key,{iv:iv,mode:"CBC"}))==hex(pt) && hex(e)!=hex(pt); })());
done();
}
