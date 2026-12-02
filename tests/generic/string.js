// String methods
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
var s = "Hello World";
check("length/charAt/charCodeAt", () => s.length==11 && s.charAt(1)=="e" && s[4]=="o" && s.charCodeAt(0)==72);
check("fromCharCode", () => String.fromCharCode(72,105)=="Hi");
check("concat", () => "a".concat("b",1)=="ab1");
check("indexOf/lastIndexOf", () => s.indexOf("o")==4 && s.lastIndexOf("o")==7 && s.indexOf("z")==-1 && s.indexOf("o",5)==7);
check("includes/startsWith/endsWith", () => s.includes("lo W") && !s.includes("x") && s.startsWith("Hell") && s.endsWith("rld") && !s.startsWith("World"));
check("slice", () => s.slice(6)=="World" && s.slice(-5,-2)=="Wor" && s.slice(0,5)=="Hello");
check("substr/substring", () => s.substr(6,3)=="Wor" && s.substring(6,9)=="Wor" && s.substring(9,6)=="Wor");
check("toUpperCase/toLowerCase", () => s.toUpperCase()=="HELLO WORLD" && s.toLowerCase()=="hello world");
check("trim", () => "  hi \n".trim()=="hi");
check("split", () => "a,b,,c".split(",").length==4 && "abc".split("")=="a,b,c" && "a b".split(" ")[1]=="b");
check("repeat", () => "ab".repeat(3)=="ababab" && "x".repeat(0)=="");
check("padStart/padEnd", () => "Hello".padStart(10)=="     Hello" && "123".padStart(10,".-")==".-.-.-.123" && "1".padEnd(3,"0")=="100");
check("replace", () => "aaa".replace("a","b")=="baa" && "a1b2".replace(/[0-9]/g,"#")=="a#b#");
check("replaceAll", () => "a-b-c".replaceAll("-","+")=="a+b+c");
check("match", () => "abc123".match(/[0-9]+/)[0]=="123" && "abc".match(/z/)===null && "a1b2".match(/[0-9]/g).length==2);
check("removeAccents", () => "\xE9t\xE9 \xFCber".removeAccents()=="ete uber");
check("template literal", () => (function(){ var x=5; return `x=${x+1}`=="x=6"; })());
check("compare", () => "a"<"b" && "abc"=="abc" && "10"<"9");
done();
}
