import { usesDrill } from "../../../../drill";
import { heroJob } from "../../../../game/hero/job";
import { WARDEN_JOB } from "../../constants/warden";

/** Cerise fights as the Rose Warden in this run: the job is chosen and she is on the drill engine, where its moves live */
export const isWarden = (): boolean => heroJob() === WARDEN_JOB && usesDrill();
