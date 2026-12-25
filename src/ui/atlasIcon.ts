import { skillArtUrl } from "../skillArt";

const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

export const atlasIconUrl = (id: string): string => skillArtUrl(id) ?? BLANK;
