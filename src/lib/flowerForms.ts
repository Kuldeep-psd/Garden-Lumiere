import type { PlantFamily } from "./mappings";
import { seededRandom } from "./random";

export type RingSpec = { count: number; length: number; width: number; restTilt: number; lift?: number; offset?: number; secondary?: boolean; curve?: number; tipDrop?: number };
export type FlowerForm = { name: string; rings: RingSpec[]; headTilt: number; leafCount: number; leafLength: number; heads: number; spread: number; lipScale: number };

/** A readable open center at every rating; shared by petals and spacing bounds. */
export function petalTilt(spec: RingSpec, opening: number, compact = false, signature = 0) {
  return Math.min(1.12, spec.restTilt + (1 - opening) * (compact ? .28 : .4) + signature * .012);
}

export const flowerRings: Record<PlantFamily, RingSpec[]> = {
  orchid: [{ count: 5, length: .68, width: .28, restTilt: .1 }],
  iris: [{ count: 3, length: .68, width: .25, restTilt: -.14 }, { count: 3, length: .52, width: .17, restTilt: .75, lift: .1, offset: Math.PI / 3, secondary: true }],
  bell: [{ count: 7, length: .56, width: .22, restTilt: .37 }, { count: 5, length: .36, width: .135, restTilt: .68, lift: .08, offset: .25, secondary: true }],
  star: [{ count: 9, length: .74, width: .115, restTilt: -.02 }, { count: 7, length: .42, width: .09, restTilt: .2, lift: .07, offset: .2, secondary: true }],
  lotus: [{ count: 11, length: .65, width: .23, restTilt: .16 }, { count: 8, length: .48, width: .19, restTilt: .4, lift: .08, offset: .24, secondary: true }],
  thorn: [{ count: 9, length: .62, width: .2, restTilt: .08 }, { count: 7, length: .43, width: .17, restTilt: .25, lift: .075, offset: .28, secondary: true }],
  bloom: [{ count: 11, length: .64, width: .23, restTilt: .04 }, { count: 8, length: .45, width: .18, restTilt: .22, lift: .08, offset: .25, secondary: true }],
  wild: [{ count: 6, length: .29, width: .11, restTilt: .1 }],
};

// Preserve the six reviewed silhouettes. Identity variation is aesthetic, not a score.
const approved = new Set(["kiki-s-delivery-service", "ghost-in-the-shell", "mother", "us", "the-zone-of-interest", "portrait-of-a-lady-on-fire"]);
export function formForFilm(id: string, family: PlantFamily): FlowerForm {
  const random = seededRandom(`${id}:botanical-form-v1`);
  const variant = approved.has(id) ? 0 : Math.floor(random() * 4);
  let rings = flowerRings[family].map(ring => ({ ...ring }));
  let name = "Classic", headTilt = 0, heads = family === "wild" ? 4 : 1, spread = .32, lipScale = 1;
  if (family === "bloom" && variant) {
    if (variant === 1) {
      name = "Chalice";
      rings = [{ count: 8, length: .62, width: .29, restTilt: .44, curve: .17 }, { count: 6, length: .43, width: .23, restTilt: .62, curve: .12, lift: .1, offset: .36, secondary: true }];
    } else if (variant === 2) {
      name = "Layered rosette";
      rings = [{ count: 13, length: .63, width: .19, restTilt: -.08, curve: .13 }, { count: 10, length: .49, width: .185, restTilt: .34, curve: .13, lift: .025, offset: .22, secondary: true }, { count: 7, length: .26, width: .135, restTilt: .56, curve: .08, lift: .06, offset: .4 }];
    } else {
      name = "Open meadow";
      rings = [{ count: 8, length: .7, width: .185, restTilt: -.14, curve: .09, tipDrop: .065 }, { count: 5, length: .24, width: .13, restTilt: .3, lift: .045, offset: .35, secondary: true }];
      headTilt = .15;
    }
  } else if (family === "thorn" && variant) {
    name = variant === 1 ? "Spurred crown" : variant === 2 ? "Recurved rosette" : "Upright rosette";
    rings = rings.map((ring, i) => ({ ...ring, count: ring.count + (variant === 1 ? 2 : variant === 3 ? -2 : 0), width: ring.width * (variant === 1 ? .72 : 1), restTilt: variant === 3 ? ring.restTilt + .38 : i === 0 && variant === 2 ? -.14 : ring.restTilt, curve: .14, tipDrop: variant === 2 && i === 0 ? .16 : 0 }));
    if (variant === 1) rings.push({ count: 5, length: .26, width: .1, restTilt: .65, lift: .13, secondary: true });
  } else if (family === "bell" && variant) {
    name = variant === 1 ? "Deep cup" : variant === 2 ? "Nodding cup" : "Fluted cup";
    headTilt = variant === 2 ? .44 : .08;
    rings = rings.map((ring, i) => ({ ...ring, count: variant === 3 ? ring.count - 2 : ring.count, length: ring.length * (variant === 1 ? 1.12 : 1), width: ring.width * (variant === 3 ? 1.18 : 1), restTilt: ring.restTilt + (variant === 1 && i === 0 ? .24 : .1), curve: .13, tipDrop: i === 0 && variant === 3 ? .09 : 0 }));
  } else if (family === "orchid" && variant) {
    name = variant === 1 ? "Winged" : variant === 2 ? "Slender lip" : "Nodding";
    rings = rings.map(ring => ({ ...ring, width: ring.width * (variant === 1 ? 1.16 : .84), restTilt: variant === 2 ? .28 : -.06, curve: .14 }));
    headTilt = variant === 3 ? .32 : .12; lipScale = variant === 2 ? 1.2 : .95;
  } else if (family === "iris" && variant) {
    name = variant === 1 ? "Swept falls" : variant === 2 ? "Tall standards" : "Open falls";
    rings = rings.map((ring, i) => ({ ...ring, restTilt: i === 0 ? (variant === 3 ? -.26 : -.42) : variant === 2 ? 1.02 : .66, curve: .13, tipDrop: i === 0 ? .08 : 0 }));
    headTilt = .12;
  } else if (family === "lotus") {
    name = "Layered bowl";
    rings = rings.map(ring => ({ ...ring, curve: .18, restTilt: ring.restTilt + .15 }));
    rings.push({ count: 5, length: .25, width: .14, restTilt: .66, lift: .14, offset: .5 });
  } else if (family === "star" && variant) {
    name = variant === 1 ? "Seven rays" : variant === 2 ? "Fine rays" : "Swept rays";
    rings = rings.map((ring, i) => ({ ...ring, count: variant === 1 ? 7 : variant === 2 ? 11 : 9, width: ring.width * .85, curve: .11, tipDrop: variant === 3 && i === 0 ? .12 : 0 }));
  } else if (family === "wild" && variant) {
    name = variant === 1 ? "Airy spray" : variant === 2 ? "Candelabra" : "Small bouquet";
    heads = variant === 1 ? 3 : variant === 2 ? 5 : 6;
    spread = variant === 3 ? .26 : .44;
    rings = [{ ...rings[0], count: variant === 3 ? 5 : 7, length: variant === 3 ? .24 : .29 }];
  }
  const fixed = approved.has(id);
  if (!fixed) random(); // Keep the existing foliage seeds when size moves to IMDb votes.
  return { name, rings, headTilt, leafCount: fixed ? 5 : 4 + Math.floor(random() * 4), leafLength: fixed ? .35 : .28 + random() * .19, heads, spread, lipScale };
}

/** Barely visible texture; selection brings it forward gently. Lab inspection is separate. */
export function naturalVeinOpacity(distance: number, selected = false) {
  const t = Math.max(0, Math.min(1, (10 - distance) / 7));
  const proximity = t * t * (3 - 2 * t);
  const distantFade = Math.max(0, Math.min(1, (18 - distance) / 6));
  return (selected ? .065 + .125 * proximity : .024 + .063 * proximity) * distantFade;
}
