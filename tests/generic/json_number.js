// JSON, Number and number-related globals
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
check("JSON.stringify", () => JSON.stringify({a:1,b:[true,null,"x"]})=='{"a":1,"b":[true,null,"x"]}' && JSON.stringify("q\"")=='"q\\""' && JSON.stringify(undefined)===undefined);
check("JSON.stringify indent", () => JSON.stringify({a:1},null,1).indexOf("\n")>=0);
check("JSON.stringify skips functions", () => JSON.stringify({a:1,f:function(){}})=='{"a":1}');
check("JSON.parse", () => (function(){ var o=JSON.parse('{"a":[1,2,{"b":"c"}],"d":-1.5,"e":false}'); return o.a[2].b=="c" && o.d==-1.5 && o.e===false; })());
check("JSON.parse invalid throws", () => (function(){ try { JSON.parse("{bad"); } catch (e) { return true; } return false; })());
check("JSON round trip", () => JSON.stringify(JSON.parse('[1,"2",{"3":4}]'))=='[1,"2",{"3":4}]');
check("Number constants", () => Number.MAX_VALUE>1e300 && Number.MIN_VALUE>0 && Number.MIN_VALUE<1e-300 && isNaN(Number.NaN) &&
  Number.POSITIVE_INFINITY==Infinity && Number.NEGATIVE_INFINITY==-Infinity);
check("toFixed", () => (1.005).toFixed(1)=="1.0" && (3.14159).toFixed(2)=="3.14" && (5).toFixed(0)=="5");
check("toString radix", () => (255).toString(16)=="ff" && (5).toString(2)=="101" && (-8).toString(8)=="-10");
check("Number()", () => Number("12")==12 && Number("0x10")==16 && isNaN(Number("abc")) && Number(true)==1);
check("parseInt", () => parseInt("42px")==42 && parseInt("ff",16)==255 && parseInt("0x1A")==26 && isNaN(parseInt("x")) && parseInt("-7")==-7);
check("parseFloat", () => parseFloat("3.5e2")==350 && parseFloat(".5")==0.5 && isNaN(parseFloat("e")));
check("isNaN/isFinite", () => isNaN(NaN) && !isNaN(1) && isFinite(1) && !isFinite(Infinity) && !isFinite(NaN));
check("Infinity/NaN", () => 1/0==Infinity && -1/0==-Infinity && NaN!=NaN);
check("Boolean", () => Boolean(1)===true && Boolean("")===false && Boolean([])===true);
check("float printing", () => ""+0.1=="0.1" && ""+1e21=="1e+21" && ""+(-0.5)=="-0.5" && ""+123456789=="123456789");
done();
}
