// https://www.espruino.com/Interfacing#node-js-javascript

var noble = require('@abandonware/noble');

var btDevice;
var txCharacteristic;
var rxCharacteristic;

noble.on('stateChange', function(state) {
 console.log("Noble: stateChange -> "+state);
/*  if (state=="poweredOn")
    noble.startScanning([], true);*/
});

function connectDevice(dev, callback) {
  btDevice = dev;
  console.log("BT> Connecting");
  btDevice.on('disconnect', function() {
    console.log("Disconnected");
  });
  btDevice.connect(function (error) {
    if (error) {
      console.log("BT> ERROR Connecting",error);
      btDevice = undefined;
      return;
    }
    console.log("BT> Connected");
    btDevice.discoverAllServicesAndCharacteristics(function(error, services, characteristics) {
      function findByUUID(list, uuid) {
        for (var i=0;i<list.length;i++)
          if (list[i].uuid==uuid) return list[i];
        return undefined;
      }

      var btUARTService = findByUUID(services, "6e400001b5a3f393e0a9e50e24dcca9e");
      txCharacteristic = findByUUID(characteristics, "6e400002b5a3f393e0a9e50e24dcca9e");
      rxCharacteristic = findByUUID(characteristics, "6e400003b5a3f393e0a9e50e24dcca9e");
      if (error || !btUARTService || !txCharacteristic || !rxCharacteristic) {
        console.log("BT> ERROR getting services/characteristics");
        console.log("Service "+btUARTService);
        console.log("TX "+txCharacteristic);
        console.log("RX "+rxCharacteristic);
        btDevice.disconnect();
        txCharacteristic = undefined;
        rxCharacteristic = undefined;
        btDevice = undefined;
        return openCallback();
      }

      rxCharacteristic.on('data', function (data) {
        var s = "";
        for (var i=0;i<data.length;i++) s+=String.fromCharCode(data[i]);
        console.log("Received", JSON.stringify(s));
      });
      rxCharacteristic.subscribe(function() {
        callback();
      });
    });
  });
};

function write(data) {
  return new Promise(resolve => {
    function writeAgain() {
      if (!data.length) return resolve();
      var d = data.substr(0,20);
      data = data.substr(20);
      var buf = Buffer.alloc(d.length);
      for (var i = 0; i < buf.length; i++)
        buf.writeUInt8(d.charCodeAt(i), i);
      console.log("BT> Write "+JSON.stringify(buf.toString("binary")));
      txCharacteristic.write(buf, false, writeAgain);
    }
    writeAgain();
  });
}

exports.connect = function(address) {
  return new Promise((resolve,reject) => {
    console.log("Scanning...");
    noble.startScanning([], true);
    var timeout = setTimeout(function() {
      timeout = undefined;
      console.log("Timed out!");
      foundDevice = true;
      noble.stopScanning();
      reject("Timed out!");
    }, 5000);
    var foundDevice = false;
    noble.removeAllListeners();
    noble.on('discover', function(dev) {
      if (foundDevice) return;
      console.log(" - ",dev.address);
      if (dev.address.toLowerCase() != address) return;
      console.log("Found device - connecting...");
      noble.stopScanning();
      if (timeout) clearTimeout(timeout);
      timeout = undefined;
      // noble doesn't stop right after stopScanning is called,
      // so we have to use foundDevice to ensure we only connect once
      foundDevice = true;
      // Now connect!
      connectDevice(dev, function() {
        console.log("Connected.");
        resolve({
          write : write,
          disconnect : () => {
            btDevice.disconnect();
          }
        });
      });
    });
  });
}



