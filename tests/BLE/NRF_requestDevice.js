{
  res = [];
  var dev = {};
  NRF.requestDevice({filters : [{ namePrefix: 'Bangle.js' }], timeout : 800}).then(d => {
    /* eg: 
    BluetoothDevice: {
    "id": "e3:d7:e3:1d:ab:2c random",
    "rssi": -68,
    "data": new Uint8Array([2, 1, 6, 3, 255, 144, 5, 15, 9, 66, 97, 110, 103, 108, 101, 46, 106, 115, 32, 97, 98, 50, 99]).buffer,
    "manufacturer": 1424,
    "manufacturerData": new ArrayBuffer(0),
    "name": "Bangle.js ab2c"
   }
    */
    dev=d;
  });
  setTimeout(function() {
    res.push(dev.name.startsWith("Bangle.js"));
    res.push(dev.id.match(/[0-9a-f][0-9a-f]:[0-9a-f][0-9a-f]:[0-9a-f][0-9a-f]:[0-9a-f][0-9a-f]:[0-9a-f][0-9a-f]:[0-9a-f][0-9a-f] [a-z]+/) !== null);
    res.push(dev.rssi !== undefined);
    res.push(dev.data instanceof ArrayBuffer);
    console.log(res.every(a=>a) ? "PASS" : "FAIL");
  }, 1000);
}
