import { type LedgePaint, ledgeLip } from "../../../scene/ledge";
import { mix } from "../../../utils/color";

const BOX = { deep: 7, panel: 12, swag: 9 } as const;

export const balconyLedge: LedgePaint = (c, at, P) => {
  const low = at.y + BOX.deep;
  const wide = at.x1 - at.x0;
  const swags = Math.max(1, Math.round(wide / 22));
  const each = wide / swags;
  c.column(
    at.x0 + 1,
    at.x1 - 1,
    () => low - 1,
    (x) => low + 2 + BOX.swag * Math.sin((((x - at.x0) % each) / each) * Math.PI),
    (x, y) => {
      const u = ((x - at.x0) % each) / each;
      const hem = low + 2 + BOX.swag * Math.sin(u * Math.PI);
      if (y > hem - 1.2) {
        return Math.floor(x * 2) % 2 ? P.slabEdge : P.slabLip;
      }
      return mix(P.mortar, P.stone, 0.75 + 0.4 * Math.sin(u * 22));
    },
  );
  c.box(at.x0, at.y + 2, at.x1, low, (x, y) => {
    const u = (x - at.x0) % BOX.panel;
    if (u < 1 || y > low - 1) {
      return P.slabEdge;
    }
    const middle = Math.abs(u - BOX.panel / 2 - 0.5) + Math.abs(y - at.y - 4.4) * 1.6;
    return middle < 2.2 ? P.slabLip : P.slab;
  });
  ledgeLip(c, at, P);
};
