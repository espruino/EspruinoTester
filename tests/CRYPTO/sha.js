// crypto module: SHA hashes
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
check("SHA1", () => hex(c.SHA1("abc"))=="a9993e364706816aba3e25717850c26c9cd0d89d");
check("SHA224", () => hex(c.SHA224("abc"))=="23097d223405d8228642a477bda255b32aadbce4bda0b3f7e36c9da7");
check("SHA256", () => hex(c.SHA256("abc"))=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
check("SHA384", () => hex(c.SHA384("abc"))=="cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7");
check("SHA512", () => hex(c.SHA512("abc"))=="ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f");
done();
}
