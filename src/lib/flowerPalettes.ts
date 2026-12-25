/** Editorial palettes; these are artistic choices, never measured film statistics.
 * Hue and lightness are preserved; pollen colors are unchanged.
 * Preserve these colors during geometry or atmosphere changes unless recoloring is requested.
 */
export type FlowerPalette = { colors: [string, string, string]; name: string; note: string; method: "manual-curation"; reference?: string; referenceLabel?: string };
export const flowerPalettes: Record<string, FlowerPalette> = {
  "mother": {
    "method": "manual-curation",
    "colors": [
      "#ED8AA0",
      "#E9688E",
      "#EBE2C1"
    ],
    "name": "Garden rose & soft pink",
    "note": "Garden-rose outer petals surround soft pink inner folds and a small pale-gold center.",
    "reference": "https://www.paramount.de/mother",
    "referenceLabel": "Paramount · Mother!"
  },
  "us": {
    "method": "manual-curation",
    "colors": [
      "#EA6075",
      "#FB8897",
      "#E5C58B"
    ],
    "name": "Dusty rose & rose",
    "note": "Dusty-rose outer petals open into lighter rose-pink folds around a small honey-gold center.",
    "reference": "https://www.universalpicturesathome.com/movies/us",
    "referenceLabel": "Universal · Us"
  },
  "kiki-s-delivery-service": {
    "method": "manual-curation",
    "colors": [
      "#88AEEF",
      "#D0DDF0",
      "#EFD8A3"
    ],
    "name": "Cornflower & blue pearl",
    "note": "Cornflower-blue petals surround pale blue-pearl folds and a small cream-gold center.",
    "reference": "https://gkids.com/films/kikis-delivery-service/",
    "referenceLabel": "GKIDS · Kiki’s Delivery Service"
  },
  "ghost-in-the-shell": {
    "method": "manual-curation",
    "colors": [
      "#A28CC7",
      "#CBBAE0",
      "#E7DCC0"
    ],
    "name": "Silver violet & lilac",
    "note": "Soft silver-violet petals open into lighter lilac folds around a small warm-ivory center.",
    "reference": "https://www.production-ig.co.jp/works/ghost-in-the-shell/index.html",
    "referenceLabel": "Production I.G · Ghost in the Shell (1995)"
  },
  "the-zone-of-interest": {
    "method": "manual-curation",
    "colors": [
      "#F3E9CF",
      "#BFC59E",
      "#E7CB80"
    ],
    "name": "Ivory & pale sage",
    "note": "Ivory petals surround a quiet pale-sage inner ring and a small warm-gold pollen center.",
    "reference": "https://a24films.com/films/the-zone-of-interest",
    "referenceLabel": "A24 · The Zone of Interest"
  },
  "portrait-of-a-lady-on-fire": {
    "method": "manual-curation",
    "colors": [
      "#F78F81",
      "#E89D5D",
      "#E5D9BA"
    ],
    "name": "Coral rose & soft apricot",
    "note": "Soft coral-rose outer petals meet apricot inner folds around a small pale-gold center.",
    "reference": "https://www.neonrated.com/film/portrait-of-a-lady-on-fire",
    "referenceLabel": "NEON · Portrait of a Lady on Fire"
  },
  "vivarium": {
    "method": "manual-curation",
    "colors": [
      "#EFE1A4",
      "#CE6881",
      "#DECCA9"
    ],
    "name": "Primrose & dusty rose",
    "note": "Primrose outer petals surround a dusty-rose inner cup and a small golden pollen center."
  },
  "the-wailing": {
    "method": "manual-curation",
    "colors": [
      "#C36589",
      "#EEE3C7",
      "#E0CEAC"
    ],
    "name": "Mulberry & ivory",
    "note": "Soft mulberry petals open into warm ivory, with a small honey-gold pollen center."
  },
  "sleep": {
    "method": "manual-curation",
    "colors": [
      "#7899EB",
      "#EDE0BF",
      "#E2D2AF"
    ],
    "name": "Cornflower & ivory",
    "note": "Cornflower-blue petals surround ivory inner folds and a small warm-gold center."
  },
  "the-reader": {
    "method": "manual-curation",
    "colors": [
      "#E57B93",
      "#BD698A",
      "#E5D7B5"
    ],
    "name": "Rosewood pink & mauve",
    "note": "Rosewood-pink outer petals deepen to muted mauve inside, surrounding a small cream-gold center."
  },
  "the-substance": {
    "method": "manual-curation",
    "colors": [
      "#E284CA",
      "#B273C5",
      "#E7DAB8"
    ],
    "name": "Orchid rose & plum",
    "note": "Orchid-rose petals surround a plum-violet interior and a small pale-gold center."
  },
  "the-iron-claw": {
    "method": "manual-curation",
    "colors": [
      "#E59872",
      "#EDC458",
      "#E8DDBB"
    ],
    "name": "Copper rose & gold",
    "note": "Copper-rose outer petals open toward golden inner folds, with a small cream pollen center."
  },
  "the-killing-of-a-sacred-deer": {
    "method": "manual-curation",
    "colors": [
      "#D6CFE4",
      "#C07ACE",
      "#E9DFBE"
    ],
    "name": "Frosted lilac & plum",
    "note": "Frosted-lilac petals frame a plum inner cup and a small warm-cream center."
  },
  "pulp-fiction": {
    "method": "manual-curation",
    "colors": [
      "#EEB046",
      "#CB6574",
      "#E3CDA4"
    ],
    "name": "Marigold & dusty rose",
    "note": "Marigold petals surround a dusty rose inner ring and a small cream-gold center."
  },
  "it-follows": {
    "method": "manual-curation",
    "colors": [
      "#868CE3",
      "#EFE3BC",
      "#E5D0A8"
    ],
    "name": "Periwinkle & butter cream",
    "note": "Clear periwinkle petals open into butter cream around a small golden pollen center."
  },
  "anatomy-of-a-fall": {
    "method": "manual-curation",
    "colors": [
      "#C2CDE6",
      "#9E85DE",
      "#E0D1B0"
    ],
    "name": "Powder blue & iris",
    "note": "Powder-blue outer petals surround iris-violet inner folds and a small warm-cream center."
  },
  "the-nightingale": {
    "method": "manual-curation",
    "colors": [
      "#A171BE",
      "#EDE0C7",
      "#E2D4B3"
    ],
    "name": "Woodland violet & ivory",
    "note": "Soft woodland-violet petals open into warm ivory around a small gold center."
  },
  "anand": {
    "method": "manual-curation",
    "colors": [
      "#F1C562",
      "#F28F71",
      "#E4D7B6"
    ],
    "name": "Sunflower gold & coral",
    "note": "Sunflower-gold outer petals meet coral inner folds, with a small pale-cream pollen center."
  },
  "the-lighthouse": {
    "method": "manual-curation",
    "colors": [
      "#E2E2E7",
      "#8D9BD2",
      "#E6DAB9"
    ],
    "name": "Pearl white & slate blue",
    "note": "Pearl-white petals surround slate-blue inner folds and a small warm-gold center."
  },
  "raging-bull": {
    "method": "manual-curation",
    "colors": [
      "#DD5C6A",
      "#EBADA7",
      "#E7DDBB"
    ],
    "name": "Dusty rose & rose peach",
    "note": "Dusty rose outer petals open into rose-peach inner folds, with a small warm-cream center."
  },
  "blade-runner-2049": {
    "method": "manual-curation",
    "colors": [
      "#F4AA78",
      "#E3B35C",
      "#E9DFBF"
    ],
    "name": "Apricot & amber",
    "note": "Apricot petals deepen to amber at the inner cup, surrounding a small pale-gold pollen center."
  },
  "before-sunrise": {
    "method": "manual-curation",
    "colors": [
      "#E5BFDE",
      "#DC6CA2",
      "#EAE1C2"
    ],
    "name": "Pale mauve & berry rose",
    "note": "Pale mauve petals frame berry-rose inner folds and a small warm-cream center."
  },
  "before-sunset": {
    "method": "manual-curation",
    "colors": [
      "#F6A16F",
      "#F17E6A",
      "#E2CCA5"
    ],
    "name": "Peach & warm coral",
    "note": "Peach outer petals turn toward warm coral inside, with a small cream-gold center."
  },
  "before-midnight": {
    "method": "manual-curation",
    "colors": [
      "#8077C0",
      "#D3C1E4",
      "#E4D0A9"
    ],
    "name": "Iris blue & lavender",
    "note": "Soft iris-blue petals open into lavender around a small golden pollen center."
  },
  "perfect-days": {
    "method": "manual-curation",
    "colors": [
      "#ECE3CA",
      "#E8BC6C",
      "#E6D3AB"
    ],
    "name": "Chamomile cream & honey",
    "note": "Chamomile-cream petals surround honey-gold inner folds and a small pale-cream center."
  },
  "el-topo": {
    "method": "manual-curation",
    "colors": [
      "#BC6CA4",
      "#D2A1DF",
      "#E7D5AE"
    ],
    "name": "Plum rose & orchid",
    "note": "Plum-rose outer petals open into orchid-mauve folds, with a small warm-gold center."
  },
  "jaggi": {
    "method": "manual-curation",
    "colors": [
      "#F676A5",
      "#C571E2",
      "#E3D6B7"
    ],
    "name": "Cerise & violet",
    "note": "Cerise-rose petals surround violet inner folds and a small warm-cream pollen center."
  },
  "uncle-boonmee-who-can-recall-his-past-lives": {
    "method": "manual-curation",
    "colors": [
      "#E5CDD7",
      "#E970A1",
      "#E7DCBC"
    ],
    "name": "Lotus blush & berry",
    "note": "Lotus-blush petals frame berry-pink inner folds and a small warm-cream center."
  },
  "white-sun": {
    "method": "manual-curation",
    "colors": [
      "#EFE1A4",
      "#EDAC63",
      "#E8DEC0"
    ],
    "name": "Primrose & ochre gold",
    "note": "Pale primrose petals surround ochre-gold inner folds, with a small warm-cream pollen center."
  },
  "memoria": {
    "method": "manual-curation",
    "colors": [
      "#85A5DA",
      "#DDC8E5",
      "#E9E1C3"
    ],
    "name": "Rain blue & pale lilac",
    "note": "Soft rain-blue petals open into pale lilac around a small golden pollen center."
  },
  "antichrist": {
    "method": "manual-curation",
    "colors": [
      "#A66787",
      "#DFBA7D",
      "#E1CCA7"
    ],
    "name": "Hellebore mauve & ochre",
    "note": "Soft hellebore-mauve petals surround ochre inner folds and a small warm-cream center."
  },
  "suzhou-river": {
    "method": "manual-curation",
    "colors": [
      "#ED7F96",
      "#D4BEE3",
      "#E3CFA9"
    ],
    "name": "Old rose & lilac",
    "note": "Old-rose petals turn toward pale lilac inside, with a small golden pollen center."
  },
  "we-need-to-talk-about-kevin": {
    "method": "manual-curation",
    "colors": [
      "#E75C61",
      "#EBE1BD",
      "#E4D3AC"
    ],
    "name": "Camellia rose & butter cream",
    "note": "Camellia-rose petals open into butter cream around a small warm-gold center."
  },
  "animal": {
    "method": "manual-curation",
    "colors": [
      "#E78259",
      "#F0CCAE",
      "#E6D5B0"
    ],
    "name": "Soft terracotta & pale peach",
    "note": "Soft terracotta outer petals open into pale peach, with a small cream-gold pollen center."
  },
  "monkey-man": {
    "method": "manual-curation",
    "colors": [
      "#EAB963",
      "#D27462",
      "#E7D8B2"
    ],
    "name": "Saffron & rust red",
    "note": "Saffron petals surround muted coral inner folds and a small pale-cream center."
  },
  "mera-naam-joker": {
    "method": "manual-curation",
    "colors": [
      "#F382A9",
      "#E16777",
      "#E9DBB5"
    ],
    "name": "Carnation pink & carmine",
    "note": "Carnation-pink petals deepen to carmine at the inner cup, with a small warm-gold center."
  },
  "12-angry-men": {
    "method": "manual-curation",
    "colors": [
      "#DFD7E4",
      "#9C8ACC",
      "#E6DCBD"
    ],
    "name": "Pearl mauve & dusty iris",
    "note": "Pearl-mauve petals surround dusty iris inner folds and a small golden-cream center."
  },
  "the-thing": {
    "method": "manual-curation",
    "colors": [
      "#87ABE6",
      "#EEE4CC",
      "#E7DEC1"
    ],
    "name": "Cornflower & warm ivory",
    "note": "Cornflower-blue petals frame warm ivory inner folds and a small golden pollen center."
  },
  "cemetery-of-splendour": {
    "method": "manual-curation",
    "colors": [
      "#C694E0",
      "#CF6FAE",
      "#E8E0C3"
    ],
    "name": "Wisteria & plum rose",
    "note": "Wisteria petals deepen to plum rose at the inner cup, with a small cream-gold center."
  },
  "bones-and-all": {
    "method": "manual-curation",
    "colors": [
      "#EC8090",
      "#E3C073",
      "#DFCCA8"
    ],
    "name": "Wild rose & honey gold",
    "note": "Wild-rose outer petals surround honey-gold inner folds and a small warm-cream center."
  },
  "challengers": {
    "method": "manual-curation",
    "colors": [
      "#EBD373",
      "#E17E68",
      "#E1CFAA"
    ],
    "name": "Butter yellow & copper rose",
    "note": "Clear butter-yellow petals surround copper-rose inner folds and a small warm-cream center."
  },
  "suspiria": {
    "method": "manual-curation",
    "colors": [
      "#DD6AA4",
      "#A06CC7",
      "#E3D2AD"
    ],
    "name": "Raspberry & soft violet",
    "note": "Raspberry-rose petals surround soft violet inner folds and a small pale-gold center."
  },
  "when-harry-met-sally": {
    "method": "manual-curation",
    "colors": [
      "#EBBB7E",
      "#E87182",
      "#E5D5B1"
    ],
    "name": "Honey apricot & rose",
    "note": "Honey-apricot outer petals open into rose-colored folds, with a small cream-gold pollen center."
  },
  "beau-travail": {
    "method": "manual-curation",
    "colors": [
      "#F1AD89",
      "#EFE4C9",
      "#E7D8B3"
    ],
    "name": "Melon peach & ivory",
    "note": "Melon-peach petals surround warm ivory inner folds and a small golden pollen center."
  },
  "seemabaddha": {
    "method": "manual-curation",
    "colors": [
      "#827CCF",
      "#EBD49A",
      "#E8DBB6"
    ],
    "name": "Blue iris & pale gold",
    "note": "Blue-iris outer petals frame pale-gold inner folds and a small warm-cream center."
  },
  "the-tree-of-life": {
    "method": "manual-curation",
    "colors": [
      "#EDD1D8",
      "#E9859F",
      "#E9DEBA"
    ],
    "name": "Apple-blossom cream & rose",
    "note": "Rosy apple-blossom cream surrounds clear rose inner folds, with a small warm-gold pollen center."
  },
  "the-shop-around-the-corner": {
    "method": "manual-curation",
    "colors": [
      "#F092A9",
      "#C083D9",
      "#EBE0BC"
    ],
    "name": "Camellia pink & violet",
    "note": "Camellia-pink petals frame violet inner folds and a small cream-gold pollen center."
  },
  "mishima-a-life-in-four-chapters": {
    "method": "manual-curation",
    "colors": [
      "#DEB550",
      "#C36D91",
      "#E8E0C4"
    ],
    "name": "Old gold & dusty rose",
    "note": "Old-gold outer petals surround a dusty rose inner cup and a small pale-cream center."
  },
  "nosferatu": {
    "method": "manual-curation",
    "colors": [
      "#976CB9",
      "#A0B4DE",
      "#DECCA8"
    ],
    "name": "Soft amethyst & cornflower",
    "note": "Soft amethyst petals open into soft cornflower-blue folds around a small golden pollen center."
  },
  "a-real-pain": {
    "method": "manual-curation",
    "colors": [
      "#E99FAD",
      "#E06FA3",
      "#E0CFAB"
    ],
    "name": "Blush rose & berry pink",
    "note": "Blush-rose petals deepen to berry pink at the inner cup, with a small cream-gold center."
  },
  "the-seed-of-the-sacred-fig": {
    "method": "manual-curation",
    "colors": [
      "#DD9ABF",
      "#BF75C9",
      "#E2D2AF"
    ],
    "name": "Mauve rose & plum",
    "note": "Mauve-rose petals surround plum-violet inner folds and a small warm-cream pollen center."
  },
  "the-girl-with-the-needle": {
    "method": "manual-curation",
    "colors": [
      "#D9C7E3",
      "#AB97DA",
      "#E4D5B2"
    ],
    "name": "Pale lilac & lavender",
    "note": "Pale lilac outer petals deepen to lavender inside, with a small golden pollen center."
  },
  "mickey-17": {
    "method": "manual-curation",
    "colors": [
      "#8EABE5",
      "#D9C5E6",
      "#E6D7B4"
    ],
    "name": "Cornflower & lilac pearl",
    "note": "Cornflower-blue petals open into lilac pearl around a small warm-gold pollen center."
  },
  "anora": {
    "method": "manual-curation",
    "colors": [
      "#F969A4",
      "#FCBFD8",
      "#E7CB88"
    ],
    "name": "Rose pink & shell pink",
    "note": "Soft rose-pink petals surround soft shell-pink folds and a small honey-gold center."
  },
  "look-back": {
    "method": "manual-curation",
    "colors": [
      "#F3DF7F",
      "#D99C53",
      "#F0DFB2"
    ],
    "name": "Primrose & honey ochre",
    "note": "Light primrose petals hold a honey-ochre inner ring and a small cream-colored center."
  },
  "nadaaniyan": {
    "method": "manual-curation",
    "colors": [
      "#FE93A6",
      "#D9728F",
      "#EACE9A"
    ],
    "name": "Pink rose & raspberry",
    "note": "Warm pink-rose petals deepen to raspberry inside, with a small pale-gold center."
  },
  "monster": {
    "method": "manual-curation",
    "colors": [
      "#D5A4CE",
      "#A77FAD",
      "#E8D7B4"
    ],
    "name": "Mauve & mulberry",
    "note": "Mauve petals surround deeper mulberry folds and a small warm-ivory center."
  },
  "close-up": {
    "method": "manual-curation",
    "colors": [
      "#EEDDB2",
      "#DAAC61",
      "#E9C981"
    ],
    "name": "Oat cream & honey",
    "note": "Oat-cream petals surround honey-colored folds and a small golden center."
  },
  "la-luna": {
    "method": "manual-curation",
    "colors": [
      "#BC93D7",
      "#E3CDEA",
      "#E0CD9B"
    ],
    "name": "Lilac & orchid pearl",
    "note": "Clear lilac petals open into orchid-pearl folds around a small muted-gold center."
  },
  "eyes-wide-shut": {
    "method": "manual-curation",
    "colors": [
      "#C55C7A",
      "#E3869D",
      "#E3BF80"
    ],
    "name": "Mauve rose & old rose",
    "note": "Muted mauve-rose outer petals open into lighter old-rose folds around a small honey-colored center."
  },
  "satantango": {
    "method": "manual-curation",
    "colors": [
      "#A07690",
      "#C4A1B1",
      "#DECEAB"
    ],
    "name": "Plum & muted mauve",
    "note": "Soft plum petals soften into muted mauve around a small warm-cream center."
  },
  "sinners": {
    "method": "manual-curation",
    "colors": [
      "#E96764",
      "#F59D7B",
      "#E8C279"
    ],
    "name": "Soft carmine & coral",
    "note": "Soft carmine outer petals surround warmer coral folds and a small golden center."
  },
  "jai-bhim": {
    "method": "manual-curation",
    "colors": [
      "#6D93E2",
      "#A4B8E4",
      "#EAD9AE"
    ],
    "name": "Cornflower & blue lavender",
    "note": "Cornflower-blue petals lighten to blue lavender around a small warm-cream center."
  },
  "malcolm-x": {
    "method": "manual-curation",
    "colors": [
      "#DCA24C",
      "#F4CA72",
      "#EBD8AB"
    ],
    "name": "Ochre gold & honey",
    "note": "Ochre-gold petals surround honey-colored folds and a small ivory-gold center."
  },
  "in-the-mood-for-love": {
    "method": "manual-curation",
    "colors": [
      "#CE5E6F",
      "#F77C86",
      "#DFBE82"
    ],
    "name": "Muted rose red & pink",
    "note": "Muted rose-red outer petals open into lighter rose-pink folds around a small muted-gold center."
  },
  "chungking-express": {
    "method": "manual-curation",
    "colors": [
      "#EFCB4A",
      "#DE9A4F",
      "#EFDFAC"
    ],
    "name": "Golden yellow & amber",
    "note": "Golden-yellow petals surround amber folds and a small cream-colored center."
  },
  "blackkklansman": {
    "method": "manual-curation",
    "colors": [
      "#F7995A",
      "#F8C593",
      "#EBD5A3"
    ],
    "name": "Apricot orange & peach",
    "note": "Apricot-orange petals soften into peach folds around a small cream-gold center."
  },
  "nope": {
    "method": "manual-curation",
    "colors": [
      "#799BC2",
      "#C8D6E6",
      "#E2D1A9"
    ],
    "name": "Blue delphinium & pearl",
    "note": "Muted blue-delphinium petals open into blue-pearl folds around a small pale-gold center."
  },
  "suzume": {
    "method": "manual-curation",
    "colors": [
      "#97ABE7",
      "#E4DCEE",
      "#E7D5A9"
    ],
    "name": "Periwinkle & lilac pearl",
    "note": "Periwinkle petals surround lilac-pearl folds and a small warm-cream center."
  },
  "princess-mononoke": {
    "method": "manual-curation",
    "colors": [
      "#DF7E88",
      "#ECD3C5",
      "#DBC28A"
    ],
    "name": "Briar rose & petal ivory",
    "note": "Briar-rose petals surround warm petal-ivory folds and a small honey-colored center."
  },
  "irreversible": {
    "method": "manual-curation",
    "colors": [
      "#BD5F74",
      "#E4778E",
      "#DFC596"
    ],
    "name": "Dusky rose & raspberry pink",
    "note": "Dusky-rose outer petals open into raspberry-pink folds around a small soft-gold center."
  },
  "la-haine": {
    "method": "manual-curation",
    "colors": [
      "#DDDFE8",
      "#7E97C9",
      "#DECFAE"
    ],
    "name": "Silver pearl & blue iris",
    "note": "Silver-pearl petals surround a blue-iris interior and a small warm-ivory center."
  },
  "the-dreamers": {
    "method": "manual-curation",
    "colors": [
      "#C77296",
      "#E5A6C6",
      "#E4CFA9"
    ],
    "name": "Berry rose & mauve pink",
    "note": "Berry-rose petals soften into mauve-pink folds around a small pale-gold center."
  },
  "scott-pilgrim-vs-the-world": {
    "method": "manual-curation",
    "colors": [
      "#DA6DC4",
      "#F0A7D8",
      "#E6CD98"
    ],
    "name": "Orchid rose & pink",
    "note": "Orchid-magenta petals surround softer orchid-pink folds and a small honey-cream center."
  },
  "hiroshima-mon-amour": {
    "method": "manual-curation",
    "colors": [
      "#CDD0E7",
      "#8F97C8",
      "#E5D8BA"
    ],
    "name": "Lavender pearl & blue violet",
    "note": "Lavender-pearl petals surround muted blue-violet folds and a small warm-ivory center."
  },
  "didi": {
    "method": "manual-curation",
    "colors": [
      "#F8BD83",
      "#ED8473",
      "#ECD69C"
    ],
    "name": "Apricot & coral rose",
    "note": "Apricot petals deepen to coral rose inside, with a small cream-gold center."
  },
  "lovely-rita": {
    "method": "manual-curation",
    "colors": [
      "#E4718F",
      "#F89CAC",
      "#E5C98F"
    ],
    "name": "Carmine pink & rose",
    "note": "Carmine-pink petals surround warmer rose folds and a small muted-gold center."
  },
  "summer-with-monika": {
    "method": "manual-curation",
    "colors": [
      "#F1D5D5",
      "#DF86A0",
      "#E4CB94"
    ],
    "name": "Shell pink & old rose",
    "note": "Pale shell-pink petals surround an old-rose interior and a small honey-colored center."
  },
  "about-love": {
    "method": "manual-curation",
    "colors": [
      "#F1D49A",
      "#DCA760",
      "#EEDCB1"
    ],
    "name": "Honey cream & ochre",
    "note": "Honey-cream petals surround ochre folds and a small warm-ivory center."
  },
  "swallow": {
    "method": "manual-curation",
    "colors": [
      "#F2E1DB",
      "#D58BA1",
      "#E6D1A8"
    ],
    "name": "Porcelain pink & dusty rose",
    "note": "Porcelain-pink petals surround a dusty-rose interior and a small cream-gold center."
  },
  "isle-of-dogs": {
    "method": "manual-curation",
    "colors": [
      "#DF9169",
      "#F5BF8F",
      "#E0C488"
    ],
    "name": "Copper apricot & peach",
    "note": "Copper-apricot petals soften into peach folds around a small honey-gold center."
  },
  "ponyo": {
    "method": "manual-curation",
    "colors": [
      "#FF8E81",
      "#FFBDA8",
      "#E8CD89"
    ],
    "name": "Coral pink & peach",
    "note": "Coral-pink outer petals surround pale peach folds and a small pale-gold center."
  },
  "reservoir-dogs": {
    "method": "manual-curation",
    "colors": [
      "#CE657A",
      "#F58B98",
      "#E0C794"
    ],
    "name": "Currant rose & warm rose",
    "note": "Red-currant petals open into warm-rose folds around a small cream-gold center."
  },
  "jackie-brown": {
    "method": "manual-curation",
    "colors": [
      "#E4AD45",
      "#F3C867",
      "#EAD4A2"
    ],
    "name": "Golden ochre & marigold",
    "note": "Golden-ochre petals surround lighter marigold folds and a small ivory-gold center."
  },
  "the-babadook": {
    "method": "manual-curation",
    "colors": [
      "#957FA7",
      "#C3ADD0",
      "#E1D5B9"
    ],
    "name": "Soft violet & silver lilac",
    "note": "Soft violet petals soften into silver-lilac folds around a small warm-ivory center."
  },
  "the-wolf-of-wall-street": {
    "method": "manual-curation",
    "colors": [
      "#EBC25C",
      "#D29753",
      "#EAD8AD"
    ],
    "name": "Honey yellow & bronze gold",
    "note": "Honey-yellow petals surround muted honey folds and a small warm-cream center."
  },
  "ran": {
    "method": "manual-curation",
    "colors": [
      "#F06D5D",
      "#FFAB7E",
      "#E6C889"
    ],
    "name": "Poppy coral & apricot",
    "note": "Soft poppy-coral outer petals open into apricot folds around a small pale-gold center."
  },
  "kill-bill-volume-1": {
    "method": "manual-curation",
    "colors": [
      "#EEC044",
      "#D0954D",
      "#F0DDAA"
    ],
    "name": "Marigold & amber gold",
    "note": "Marigold-yellow petals surround deeper amber-gold folds and a small cream-colored center."
  },
  "nights-of-cabiria": {
    "method": "manual-curation",
    "colors": [
      "#CD8BD2",
      "#E7B8DA",
      "#E7D09F"
    ],
    "name": "Orchid lilac & mauve pink",
    "note": "Orchid-lilac petals surround mauve-pink folds and a small honey-cream center."
  },
  "kill-bill-volume-2": {
    "method": "manual-curation",
    "colors": [
      "#EBA27F",
      "#D38078",
      "#E7CEA3"
    ],
    "name": "Warm apricot & rose copper",
    "note": "Warm-apricot petals deepen to rose copper inside, with a small cream-gold center."
  },
  "the-hateful-eight": {
    "method": "manual-curation",
    "colors": [
      "#BC95A6",
      "#DCBAC4",
      "#DFCDA9"
    ],
    "name": "Heather rose & pale mauve",
    "note": "Heather-rose petals surround pale-mauve folds and a small muted-gold center."
  },
  "death-proof": {
    "method": "manual-curation",
    "colors": [
      "#F78A62",
      "#FABF80",
      "#E7CE95"
    ],
    "name": "Orange coral & apricot",
    "note": "Orange-coral petals soften into apricot folds around a small cream-gold center."
  },
  "django-unchained": {
    "method": "manual-curation",
    "colors": [
      "#EBA04F",
      "#F7C574",
      "#EBD6A8"
    ],
    "name": "Amber orange & honey",
    "note": "Amber-orange petals surround lighter honey folds and a small warm-ivory center."
  },
  "hot-milk": {
    "method": "manual-curation",
    "colors": [
      "#F5DEC2",
      "#F0AB86",
      "#E7CD9A"
    ],
    "name": "Peach ivory & apricot",
    "note": "Peach-ivory petals surround warm-apricot folds and a small honey-cream center."
  },
  "once-upon-a-time-in-hollywood": {
    "method": "manual-curation",
    "colors": [
      "#F3BA57",
      "#EE9172",
      "#EDD7A5"
    ],
    "name": "Golden apricot & coral",
    "note": "Golden-apricot petals deepen to muted coral inside, with a small cream-gold center."
  },
  "whisper-of-the-heart": {
    "method": "manual-curation",
    "colors": [
      "#EAC9D8",
      "#C986AC",
      "#E7D3AC"
    ],
    "name": "Rose pearl & mauve",
    "note": "Rose-pearl petals surround deeper mauve folds and a small warm-cream center."
  },
  "kpop-demon-hunters": {
    "method": "manual-curation",
    "colors": [
      "#A976D1",
      "#D79FE3",
      "#E8D197"
    ],
    "name": "Violet & orchid pink",
    "note": "Soft violet petals open into orchid-pink folds around a small pale-gold center."
  },
  "funny-games": {
    "method": "manual-curation",
    "colors": [
      "#EEE4CF",
      "#CC7A96",
      "#DFC58E"
    ],
    "name": "Ivory & dusty rose",
    "note": "Ivory outer petals surround a dusty-rose inner ring and a small muted-gold center."
  },
  "in-the-realm-of-the-senses": {
    "method": "manual-curation",
    "colors": [
      "#D3607B",
      "#ED84A1",
      "#E0C999"
    ],
    "name": "Dusty carmine & rose",
    "note": "Dusty-carmine outer petals surround lighter rose folds and a small honey-cream center."
  },
  "ocean-waves": {
    "method": "manual-curation",
    "colors": [
      "#ADC6E9",
      "#799FDA",
      "#E8D7B3"
    ],
    "name": "Pale cornflower & blue iris",
    "note": "Pale cornflower petals surround a deeper blue-iris interior and a small warm-cream center."
  }
};
