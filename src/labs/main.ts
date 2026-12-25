import { createStageView } from "../view";
import { LAB } from "./constants";
import { DEMOS } from "./demos";
import { filmDemo } from "./film";
import { heroSheetIds } from "./heroSheets";
import { loadLabFrame } from "./labFrame";
import { labPlayer } from "./labPlayer";
import { demoButtons, settingsBar } from "./labUi";
import { stressTest } from "./stress";

const byId = (id: string): HTMLElement => {
  const node = document.getElementById(id);
  if (!node) {
    throw new Error(`The lab page has no #${id}`);
  }
  return node;
};

async function start(): Promise<void> {
  const canvas = byId("stage") as HTMLCanvasElement;
  const view = createStageView(canvas);
  const frame = await loadLabFrame();
  await Promise.allSettled(heroSheetIds().map((id) => view.loadSheet(id)));
  const player = labPlayer(view, frame);
  demoButtons(byId("demos"), DEMOS, player);
  settingsBar(byId("settings"), player);
  const report = byId("report");
  for (const effects of [20, 60]) {
    const button = document.createElement("button");
    button.textContent = `Stress ${effects}`;
    button.addEventListener("click", () => {
      const r = stressTest(player, canvas, effects);
      report.textContent = `${r.effects} effects: ${r.mean.toFixed(2)} ms a frame on average, ${r.p95.toFixed(2)} ms at the 95th percentile`;
    });
    byId("stress").append(button);
  }
  let last = performance.now();
  let running = true;
  const tick = (now: number) => {
    if (running) {
      player.step(Math.min(LAB.maxDt, (now - last) / 1000));
    }
    last = now;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  Object.assign(window, {
    lab: {
      demos: DEMOS,
      player,
      pause: (on: boolean) => {
        running = !on;
      },
      film: (name: string, moments: number[], crop?: { x: number; y: number; w: number; h: number }) => {
        const demo = DEMOS.find((d) => d.name === name);
        return demo ? filmDemo(player, canvas, demo, moments, crop) : "";
      },
      stress: (effects: number) => stressTest(player, canvas, effects),
    },
  });
}

start().catch((error: unknown) => {
  document.body.textContent = String(error);
});
