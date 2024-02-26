NRF.findDevices(devs => {
  if (devs.length) console.log("PASS");
  else console.log("FAIL");
}, {timeout:250});

