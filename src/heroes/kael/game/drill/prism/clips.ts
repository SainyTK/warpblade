import { ANIM_FPS, frame } from "../../../../../constants/hero";
import type { DrillClips, PoseClip } from "../../../../../types/drill";
import type { ActionClip, Pose } from "../../../../../types/pose";
import { smooth } from "../../../../../utils/math";
import { blendPose } from "../../../../../utils/poseBlend";
import { sampleKeys } from "../../../../../utils/sampleKeys";
import { heroClips } from "../../../../motion";
import { KAEL_ACTION_CLIPS } from "../../../constants/clips";
import { PRISM_PLANT, PRISM_STANCE } from "../../../constants/drill/prismPoses";

const SETTLE_FROM = 0.72;
const ON_FRAME = 1e-6;

interface Plant {
  drop: number;
  widen: number;
}

function strikeFromAction({ dur, keys }: ActionClip, rest: Pose): PoseClip {
  const count = Math.round(dur * ANIM_FPS);
  const frames = Array.from({ length: count + 1 }, (_, index) =>
    blendPose(sampleKeys(keys, frame(index) + ON_FRAME), rest, smooth(SETTLE_FROM, 1, index / count)),
  );
  const snaps = keys.filter(([, , mode]) => mode === "snap").map(([time]) => Math.round(time * ANIM_FPS));
  return { frames, snaps };
}

const plantPose = (p: Pose, { drop, widen }: Plant): Pose => ({
  ...p,
  hy: p.hy + drop,
  ny: p.ny + drop,
  fy: p.fy + drop,
  by: p.by + drop,
  ffx: p.ffx + widen,
  bfx: p.bfx - widen,
});

const planted = (clip: PoseClip, plant: Plant): PoseClip => ({
  ...clip,
  frames: clip.frames.map((p) => plantPose(p, plant)),
});

const KAEL = heroClips("kael");

export const PRISM_DRILL_CLIPS: Partial<DrillClips> = {
  run: planted(KAEL.run, PRISM_PLANT.run),
  jump: KAEL.jump,
  dashJump: KAEL.dashJump,
  dash: KAEL.dash,
  airDash: KAEL.airDash,
  kick: KAEL.kick,
  wall: KAEL.wall,
  guard: planted(KAEL.guard, PRISM_PLANT.stance),
  airGuard: KAEL.airGuard,
  stagger: KAEL.stagger,
  parry: planted(KAEL.parry, PRISM_PLANT.stance),
  spell: KAEL.spell,
  warpThrow: KAEL.warpThrow,
  warpFlight: KAEL.warpFlight,
  warpArrival: KAEL.warpArrival,
  strikes: {
    first: strikeFromAction(KAEL_ACTION_CLIPS.atk1, PRISM_STANCE),
    second: strikeFromAction(KAEL_ACTION_CLIPS.prismThrust, PRISM_STANCE),
    third: strikeFromAction(KAEL_ACTION_CLIPS.shatterfall, PRISM_STANCE),
    air: KAEL.strikes.air,
  },
  tiers: KAEL.tiers,
};
