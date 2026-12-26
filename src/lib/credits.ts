// Credits for every photo in public/flowers. Shown on /credits and mirrored in
// public/flowers/CREDITS.md. CC BY / CC BY-SA need author, source, licence
// link and a note that the image was changed.

export interface PhotoCredit {
  files: string[];
  title: string;
  author: string;
  licence: string;
  licenceUrl: string;
  source: string;
  changes: string;
}

const L = {
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 2.5": "https://creativecommons.org/licenses/by-sa/2.5/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
} as const;
type Lic = keyof typeof L | "Public domain";

const CUT = "Background removed, cropped, resized; colour-graded when shown";
const c = (files: string[], title: string, author: string, licence: Lic, file: string, changes = CUT): PhotoCredit => {
  const source = `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, "_")).replace(/%2C/g, ",").replace(/\(/g, "%28").replace(/\)/g, "%29")}`;
  return { files, title, author, licence, licenceUrl: licence === "Public domain" ? source : L[licence], source, changes };
};

export const PHOTO_CREDITS: PhotoCredit[] = [
  c(["rose-pink.webp"], "Rose on white background", "Filo gèn'", "CC BY-SA 4.0", "Rose on white background.jpg"),
  c(["rose-cabbage.webp"], "Rosa white background", "Filo gèn'", "CC BY-SA 4.0", "Rosa white background.jpg"),
  c(["rose-peach.webp"], "Orange rose extracted", "Nino Barbieri", "CC BY-SA 2.5", "Orange rose extracted.jpg"),
  c(["peony-red.webp"], "Paeonia (2005-0608-B) isolated on white", "Photo by and (c)2008 Derek Ramsey (Ram-Man). Co-attribution: Chanticleer Garden", "CC BY-SA 3.0", "Paeonia (2005-0608-B) isolated on white.jpg"),
  c(["rose-deep.webp"], "Rosa Roja Spain Camuñas", "Pavlemadrid", "CC BY-SA 3.0", "Rosa Roja Spain Camuñas.jpg"),
  c(["anemone-red.webp"], "Anemone coronaria", "MathKnight", "CC BY-SA 4.0", "Anemone-Coronaria-MK-ZE-Calanit002.png"),
  c(["gerbera-pink.webp"], "Pink Gerbera", "Scott Wylie", "CC BY 2.0", "Pink Gerbera (5888414978).jpg"),
  c(["anemone-blue.webp"], "Anemone blanda", "Nino Barbieri", "CC BY-SA 2.5", "Anemone blanda-001.jpg"),
  c(["acacia-1.webp"], "Herbarium. Acacia (img-001)", "Dmitry Makeev", "CC BY-SA 4.0", "2020 year. Herbarium. Acacia. img-001.jpg"),
  c(["acacia-2.webp"], "Herbarium. Acacia (img-003)", "Dmitry Makeev", "CC BY-SA 4.0", "2020 year. Herbarium. Acacia. img-003.jpg"),
  c(["sprig-fern.webp"], "Plants in Donetsk (05)", "Andrew Butko", "CC BY-SA 3.0", "2016-10-11. Растения в Донецке 05.jpg"),
  c(["sprig-lace.webp"], "Plants in Donetsk (10)", "Andrew Butko", "CC BY-SA 3.0", "2016-10-11. Растения в Донецке 10.jpg"),
  c(["kraft.webp"], "Kraft tileable", "Coyau", "Public domain", "Kraft tileable 1024x1024.png", "Resized; tinted for the tissue and dark kraft papers"),
  c(["bow-pink.webp", "bow-red.webp", "bow-cream.webp"], "Pink Bow", "Stilfehler", "CC BY-SA 3.0", "Pink Bow.jpg", `${CUT}; red and cream versions recoloured`),
  c(["lily-orange.webp"], "Lily flower on white background", "Paolo Neo", "Public domain", "Lily flower on white background.jpg"),
  c(["dahlia.webp"], "Dahlia on white Background", "Amada44", "CC BY-SA 4.0", "Dahlia on white Background.jpg"),
  c(["aster-yellow.webp"], "Aster flower head", "AS Photography from Poland", "CC BY 4.0", "Aster flower head (54914780595).jpg"),
  c(["gerbera-orange.webp"], "Gerbera white background", "Bff", "CC BY-SA 3.0", "Gerbera white background.jpg"),
];
