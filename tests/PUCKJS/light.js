{
  var res = [];
  
  var a;
  
  a=0; for (var i=0;i<10;i++) a+=Puck.light();
  LED2.set();LED3.set();
  b=0; for (var i=0;i<10;i++) b+=Puck.light();
  LED2.reset();LED3.reset();
  
  
  res.push(b > a*1.2);
  
  console.log(res.every(a=>a) ? "PASS" : "FAIL");
}
