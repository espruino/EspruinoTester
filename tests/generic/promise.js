// Promises
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
var log = [];
var p1 = Promise.resolve(1).then(v => { log.push("r"+v); return v+1; }).then(v => log.push("r"+v));
var p2 = Promise.reject(new Error("bad")).then(() => log.push("no")).catch(e => log.push("c:"+e.message));
var p3 = new Promise(resolve => setTimeout(() => resolve("t"), 20)).then(v => log.push(v));
var p4 = Promise.all([1, Promise.resolve(2), new Promise(r => setTimeout(() => r(3), 10))]).then(v => log.push("all:"+v));
var p5 = Promise.all([Promise.resolve(1), Promise.reject("x")]).catch(e => log.push("allfail:"+e));
var p6 = new Promise((res, rej) => { throw "thrown"; }).catch(e => log.push("th:"+e));
var p7 = Promise.resolve(5).then(v => Promise.resolve(v*2)).then(v => log.push("chain:"+v));
check("then is async", () => log.length==0);
setTimeout(function() {
  var s = log.join();
  ["r1","r2","c:bad","t","all:1,2,3","allfail:x","th:thrown","chain:10"].forEach(function(x) {
    check(x, () => log.indexOf(x)>=0);
  });
  check("no unexpected calls", () => log.indexOf("no")<0);
  done();
}, 200);
}
