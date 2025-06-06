{
  var res = [];
  var r = [];
  
  Puck.on('mag',m => r.push(m));
  Puck.magOn(); // default 0.63 hz
  
  setTimeout(function() {
    res.push(r.length==1); // should be just one reading
    Puck.magOff(); 
    Puck.magOn(20); // 20hz, 50ms
    
    setTimeout(function() {      
      res.push(r.length == 11); // should be 1+10 readings
      Puck.magOff(); 
      
      setTimeout(function() {      
        res.push(r.length == 11); // should STILL be 1+10 readings
        // Check for variance - there should be some difference, but not too much!
        var vx = E.variance(r.map(r=>r.x), E.sum(r.map(r=>r.x))/r.length)/r.length;
        var vy = E.variance(r.map(r=>r.y), E.sum(r.map(r=>r.y))/r.length)/r.length;
        var vz = E.variance(r.map(r=>r.z), E.sum(r.map(r=>r.z))/r.length)/r.length;
        print(vx,vy,vz);
        res.push(vx>1 && vx<50);
        res.push(vy>1 && vy<50);
        res.push(vz>1 && vz<50);

        console.log(res.every(a=>a) ? "PASS" : "FAIL");
      }, 200);
    }, 525);
  }, 2000);
}
