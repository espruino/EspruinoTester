{
  var res = [];
  var r = [];
  for (var i=0;i<5;i++) {
    r.push(Puck.getTemperature());
    r.push(E.getTemperature());
  }
  
  // Check average
  var avr = E.sum(r)/r.length;  
  res.push(avr>10 && avr<40);
  
  // Check for variance - there should be some difference, but not too much!
  var v = E.variance(r, avr)/r.length;
  print(avr, v);
  res.push(v<1);
  
  console.log(res.every(a=>a) ? "PASS" : "FAIL");
}
