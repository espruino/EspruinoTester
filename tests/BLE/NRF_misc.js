// Misc NRF functions that are safe to call while connected
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
check("getAddress", () => (function(){ var a=NRF.getAddress().split(" ")[0].split(":"); return a.length==6 && a.every(x=>x.length==2 && !isNaN(parseInt(x,16))); })());
check("getAdvertisingName", () => typeof NRF.getAdvertisingName()=="string" && NRF.getAdvertisingName().length>0);
check("getBattery", () => (function(){ var v=NRF.getBattery(); return v>1.7 && v<5; })());
check("setTxPower", () => (function(){ NRF.setTxPower(4); NRF.setTxPower(0); return true; })());
check("getSecurityStatus", () => typeof NRF.getSecurityStatus()=="object" && NRF.getSecurityStatus().connected===true);
check("setScanResponse", () => (function(){ NRF.setScanResponse([5,9,84,101,115,116]); NRF.setScanResponse(); return true; })());
check("getAdvertisingData", () => NRF.getAdvertisingData({},{name:"Test"})=="2,1,6,5,9,84,101,115,116");
done();
}
