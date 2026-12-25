import { PLATE_FN } from "../../../constants/depth";

/** 1 for each image pixel of the finished scene that still shows the sky, so drifting things stay behind the towers */
export const openSky = new Uint8Array(PLATE_FN);
