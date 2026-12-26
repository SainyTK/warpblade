import type { DeviceBlow, StageDevice } from "../../types/device";
import type { Box } from "../../types/world";
import { feat } from "../feat";
import { game } from "../state";
import { boxHit } from "../world";

const REST = 0.3;

let devices: { device: StageDevice; at: number }[] = [];

export function addDevice(device: StageDevice): void {
  devices.push({ device, at: Number.NEGATIVE_INFINITY });
}

export function clearDevices(): void {
  devices = [];
}

export function strikeDevices(box: Box, blow: DeviceBlow): void {
  for (const entry of devices) {
    if (game.t - entry.at < REST || !entry.device.ready() || !boxHit(box, entry.device.box())) {
      continue;
    }
    entry.at = game.t;
    entry.device.struck(blow);
    feat({ kind: "deviceStruck" });
  }
}
