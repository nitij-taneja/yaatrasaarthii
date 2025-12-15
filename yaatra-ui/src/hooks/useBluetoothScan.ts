export async function scanBluetoothDevices(timeoutMs = 5000): Promise<number> {
  if (!(navigator as any).bluetooth) {
    throw new Error("Bluetooth not supported");
  }

  const devices = new Set<string>();

  const scan = await (navigator as any).bluetooth.requestLEScan({
    acceptAllAdvertisements: true,
  });

  (navigator as any).bluetooth.addEventListener("advertisementreceived", (event: any) => {
    if (event.device?.id) {
      devices.add(event.device.id);
    }
  });

  await new Promise(res => setTimeout(res, timeoutMs));

  scan.stop();
  return devices.size;
}
