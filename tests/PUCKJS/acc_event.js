{
  var res = [];
  var r = [Puck.accel(),Puck.accel(),Puck.accel(),Puck.accel(),Puck.accel(),Puck.accel(),Puck.accel(),Puck.accel(),Puck.accel(),Puck.accel()];
  
  
  function mag(v) {
    return Math.sqrt(v.x*v.x + v.y*v.y + v.z*v.z);
  }
  
  function checkVariance() {
    // Check for variance - there should be some difference, but not too much!
    var vx = E.variance(r.map(r=>r.acc.x), E.sum(r.map(r=>r.acc.x))/r.length) / r.length;
    var vy = E.variance(r.map(r=>r.acc.y), E.sum(r.map(r=>r.acc.y))/r.length) / r.length;
    var vz = E.variance(r.map(r=>r.acc.z), E.sum(r.map(r=>r.acc.z))/r.length) / r.length;
    print(vx,vy,vz);
    
    res.push(r.every(r=>{
      var d = mag(r.acc);
      print(d);
      return d>8000 && d<8300;
    }));

    res.push(vx>10 && vx<1000);
    res.push(vy>10 && vy<1000);
    res.push(vz>10 && vz<1000);
  }
  
  checkVariance();
  r = [];
  Puck.on('accel',m => r.push(m));
  Puck.accelOn(); // default 12.5hz
  
  setTimeout(function() {
    res.push(r.length==1); // should be just one reading
    Puck.accelOff(); 
    Puck.accelOn(52); // 52hz, ~19ms
    
    setTimeout(function() {      
      print(r.length);
      res.push(r.length == 11); // should be 1+10 readings
      Puck.accelOff(); 
      
      setTimeout(function() {      
        res.push(r.length == 11); // should STILL be 1+10 readings
        checkVariance();
        print(res);
        console.log(res.every(a=>a) ? "PASS" : "FAIL");
      }, 200);
    }, 170);
  }, 60);
}
