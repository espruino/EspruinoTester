// Storage and StorageFile
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
var S = require("Storage");
// clean up anything from a previous run
["zzt.txt","zzt.json","zzt.bin","zzlog\1"].forEach(f => S.erase(f));
S.open("zzlog","r").erase();
check("write/read", () => S.write("zzt.txt","Hello World") && S.read("zzt.txt")=="Hello World");
check("partial write", () => (function(){ S.write("zzt.bin","AB",0,6); S.write("zzt.bin","CD",2); S.write("zzt.bin","EF",4); return S.read("zzt.bin")=="ABCDEF"; })());
check("read offset/length", () => S.read("zzt.txt",6,3)=="Wor");
check("read missing", () => S.read("zz_missing")===undefined);
check("writeJSON/readJSON", () => S.writeJSON("zzt.json",{a:1,b:[2,3]}) && S.readJSON("zzt.json").b[1]==3 && S.readJSON("zz_missing",true)===undefined);
check("readArrayBuffer", () => new Uint8Array(S.readArrayBuffer("zzt.txt"))[0]==72);
check("list", () => S.list().indexOf("zzt.txt")>=0 && S.list(/^zzt\./).length==3 && S.list(/^zzt\./).indexOf("zzt.json")>=0);
check("hash", () => S.hash(/^zzt\./)==S.hash(/^zzt\./) && typeof S.hash(/^zzt\./)=="number");
check("getFree/getStats", () => S.getFree()>0 && (function(){ var s=S.getStats(); return s.totalBytes>0 && s.fileCount>=3; })());
check("erase", () => (function(){ S.erase("zzt.bin"); return S.read("zzt.bin")===undefined && S.list().indexOf("zzt.bin")<0; })());
// StorageFile - append-able files written in chunks
check("StorageFile write/readLine", () => (function(){
  var f=S.open("zzlog","w"); f.write("Line 1\nLine 2\n");
  f=S.open("zzlog","a"); f.write("Line 3\n");
  f=S.open("zzlog","r");
  return f.readLine()=="Line 1\n" && f.readLine()=="Line 2\n" && f.readLine()=="Line 3\n" && f.readLine()===undefined; })());
check("StorageFile read/getLength", () => (function(){ var f=S.open("zzlog","r"); return f.getLength()==21 && f.read(4)=="Line"; })());
check("StorageFile erase", () => (function(){ S.open("zzlog","r").erase(); return S.open("zzlog","r").getLength()==0; })());
S.erase("zzt.txt"); S.erase("zzt.json");
done();
}
