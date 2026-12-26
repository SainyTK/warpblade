import { type LedgePaint, ledgeLip } from "../../../scene/ledge";
import { mix } from "../../../utils/color";

const PIPE = { deep: 6, brace: 14, bolt: 7 } as const;

export const pipeLedge: LedgePaint = (c, at, P) => {
  const low = at.y + PIPE.deep;
  for (let x = at.x0 + PIPE.bolt; x < at.x1; x += PIPE.brace * 2) {
    c.limb(x, low, x + PIPE.brace / 2, low + 8, 0.8, 0.5, P.mortar);
    c.limb(x + PIPE.brace, low, x + PIPE.brace / 2, low + 8, 0.8, 0.5, P.stone);
    c.oval(x + PIPE.brace / 2, low + 8, 1.6, 1.6, P.slabEdge);
  }
  c.box(at.x0, at.y + 2, at.x1, low + 1, (_x, y) => {
    const v = (y - at.y - 2) / (PIPE.deep - 1);
    return v < 0.3 ? mix(P.slab, P.slabLip, 0.35) : mix(P.slab, P.mortar, v * 0.8);
  });
  for (let x = at.x0; x <= at.x1; x += PIPE.brace) {
    c.box(x - 1, at.y + 1.5, x + 1.5, low + 1.5, (_x, y) => (y < at.y + 3.5 ? P.slabLip : P.slabEdge));
  }
  ledgeLip(c, at, P);
};
