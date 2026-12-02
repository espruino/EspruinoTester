{
  res = [];
  NRF.setAdvertising([3,3,170,254,19,22,170,254,16,248,3,"g","o","o",".","g","l","/","B","3","J","0","O","c"], {interval:100, whenConnected:true});
  res.push(global["\xff"].BLE_ADV_D.toString()=="3,3,170,254,19,22,170,254,16,248,3,g,o,o,.,g,l,/,B,3,J,0,O,c");
  NRF.setAdvertising({ }, {});
  //NRF.setAdvertising({ 0x1809 : [21] }, {interval:100, whenConnected:true, name : "Hello"});
  //res.push(global["\xff"].BLE_ADV_D.toString()=="2,1,6,3,255,144,5,4,22,9,24,21,6,9,72,101,108,108,111");
  res.push(NRF.getAdvertisingData({0x1809:[21]},{name : "Hello"}).toString()=="2,1,6,4,22,9,24,21,6,9,72,101,108,108,111");
  console.log(res.every(a=>a) ? "PASS" : "FAIL");
}

