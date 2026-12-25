// A flat portrait drawn from the same `look` that the photo prompt uses.

const SKIN = { fair: "#F8D9C4", light: "#F0C6A6", olive: "#DDA87E", tan: "#C68A5E", brown: "#93603F", dark: "#6B432C" };
const HAIR = {
  blond: "#E9C46F", "dark blond": "#B98F4E", "light brown": "#96683F", brown: "#6E4529", "dark brown": "#452B1D", black: "#231C1E",
  red: "#B9502A", bleached: "#F0E2BE", "dyed pink": "#E77BA6", "dyed blue": "#4C86D9", "dyed green": "#4FA37B",
};
const CLOTHES = ["#F4F1EA", "#E4572E", "#2D6A6A", "#F2B134", "#3D5A98", "#7B4B94", "#2F2D3A", "#A5C882", "#D96C8A"];

/** The same person always gets the same clothes and background. */
const seedOf = (text) => [...text].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);

/** Darker (below 1) or lighter (above 1). */
function shade(hex, amount) {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mixed = channels.map((c) => Math.round(amount < 1 ? c * amount : c + (255 - c) * (amount - 1)));
  return `#${mixed.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

const circles = (points, fill) => points.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join("");

function background(seed, city) {
  const sky = `<rect width="600" height="800" fill="url(#sky)"/>`;
  const light = `<circle cx="${seed % 2 ? 470 : 130}" cy="150" r="170" fill="${city.pop}" opacity=".85"/>`;
  const far = shade(city.color, 1.55);
  const near = shade(city.color, 1.25);
  const scenes = [
    // Rooftops
    `${light}<path d="M0 420V330l60-50 60 50v-70h90v110l50-40 60 40V260h100v70l60-50 120 90v460H0z" fill="${far}"/><path d="M0 520l110-70 90 60v-60h110v70l80-50 90 60 120-50v330H0z" fill="${near}"/>`,
    // An arched window
    `<rect width="600" height="800" fill="${shade(city.color, 1.45)}"/><path d="M80 800V250a220 220 0 0 1 440 0v550z" fill="${city.soft}"/><path d="M80 800V250a220 220 0 0 1 440 0v550z" fill="${city.pop}" opacity=".6"/><path d="M300 30v770M80 270h440M80 520h440" stroke="${shade(city.color, 1.45)}" stroke-width="14"/>`,
    // Hills and a low sun
    `${light}<path d="M0 470c120-120 260-130 380-40s170 40 220 0v370H0z" fill="${far}"/><path d="M0 580c160-90 300-70 420-20s140 20 180 0v240H0z" fill="${near}"/>`,
    // Coloured doors
    `<rect width="600" height="800" fill="${far}"/><rect x="40" y="120" width="190" height="680" rx="8" fill="${near}"/><rect x="380" y="60" width="180" height="740" rx="8" fill="${city.pop}"/><path d="M60 150h150v200H60zM400 90h140v210H400z" fill="${city.soft}" opacity=".55"/><circle cx="210" cy="480" r="10" fill="${city.pop}"/>`,
  ];
  return sky + scenes[seed % scenes.length];
}

const SCALP = "M198 318C186 200 236 152 300 152s114 48 102 166c-8-46-28-74-62-82-46-10-104-2-142 82z";

/** `back` goes behind the head, `front` over it. */
function hairOf(style, colour) {
  const dark = shade(colour, 0.82);
  const path = (d, fill = colour) => `<path d="${d}" fill="${fill}"/>`;
  switch (style) {
    case "buzz":
      return { back: "", front: `<path d="M206 292c-4-88 40-126 94-126s98 38 94 126c-12-42-36-66-94-66s-82 24-94 66z" fill="${colour}" opacity=".9"/>` };
    case "short":
      return { back: "", front: path("M200 306C180 196 230 140 306 144c70 2 110 54 96 162-6-36-18-58-34-70-50 14-104 8-136-14-16 18-28 44-32 84z") };
    case "curly": {
      const curls = [[214, 262, 34], [220, 212, 38], [256, 176, 40], [304, 162, 42], [350, 178, 40], [382, 214, 38], [390, 262, 32], [268, 212, 30], [330, 210, 30]];
      return { back: circles([[210, 300, 26], [392, 300, 26]], dark), front: circles(curls, colour) };
    }
    case "shaggy":
      return {
        back: path("M186 380c-24-130 0-240 114-240s138 110 114 240c-30 12-198 12-228 0z", dark),
        front: path("M194 350c-20-130 26-206 108-206s126 74 106 206c-12-40-20-70-30-100-14 10-30 14-46 14l8-26c-26 22-60 30-92 26l14-22c-26 14-50 44-68 108z"),
      };
    case "afro":
      return { back: `<circle cx="300" cy="248" r="168" fill="${colour}"/>`, front: path("M206 296c0-70 40-104 94-104s94 34 94 104c-18-38-46-56-94-56s-76 18-94 56z") };
    case "locs": {
      const strand = (x, length) => `<rect x="${x}" y="230" width="24" height="${length}" rx="12" fill="${x % 48 ? colour : dark}"/>`;
      return { back: [168, 192, 216, 360, 384, 408].map((x, i) => strand(x, 250 + ((i * 37) % 50))).join(""), front: path(SCALP) };
    }
    case "bob":
      return {
        back: path("M180 420c-20-180 10-276 120-276s140 96 120 276c-40 22-200 22-240 0z", dark),
        front: path("M188 408c-16-160 20-256 112-256s128 96 112 256c-26-40-26-110-40-152-46 10-110-2-138-26-14 60-20 120-46 178z"),
      };
    case "long":
      return {
        back: path("M176 640c-20-280-24-500 124-500s144 220 124 500c-60 20-188 20-248 0z", dark),
        front: path("M196 470c-20-200-8-318 104-318s124 118 104 318c-20-80-22-170-60-232-40 30-64 34-88 34-34 44-44 120-60 198z"),
      };
    case "wavy":
      return {
        back: path("M190 560c-50-10-40-60-24-88-30-30-18-70 6-94-20-150 20-238 128-238s148 88 128 238c24 24 36 64 6 94 16 28 26 78-24 88-60 16-160 16-220 0z", dark),
        front: path("M190 440c-24-26-4-60 4-88-8-130 28-200 106-200s114 70 106 200c8 28 28 62 4 88-28-60-22-140-56-196-60 26-110 6-124-6-20 60-14 140-40 202z"),
      };
    case "ponytail":
      return { back: path("M372 190c90 0 110 90 92 190-6 50-30 90-58 110 10-90 10-180-50-250z", dark), front: path(SCALP) };
    case "bun":
      return { back: `<circle cx="300" cy="132" r="54" fill="${dark}"/>`, front: path(SCALP) };
    case "braids": {
      const braid = (x) => [0, 1, 2, 3, 4, 5, 6].map((i) => `<ellipse cx="${x + (i % 2) * 5}" cy="${340 + i * 36}" rx="21" ry="24" fill="${i % 2 ? dark : colour}"/>`).join("");
      return { back: braid(192) + braid(402), front: path(SCALP) + `<path d="M300 154v80" stroke="${dark}" stroke-width="4"/>` };
    }
  }
}

function hijab(colour) {
  const dark = shade(colour, 0.85);
  return {
    back: `<path d="M160 560c-10-60 12-100 14-180-10-160 36-240 126-240s136 80 126 240c2 80 24 120 14 180-70 50-210 50-280 0z" fill="${colour}"/>`,
    front: `<path fill-rule="evenodd" d="M184 380c-14-150 22-240 116-240s130 90 116 240c-10 80-54 100-116 100s-106-20-116-100zm30-86c0 74 34 122 86 122s86-48 86-122c0-66-32-104-86-104s-86 38-86 104z" fill="${colour}"/><path d="M190 420c60 70 160 74 226 6 10 60-50 110-120 104S180 480 190 420z" fill="${dark}"/>`,
  };
}

function extrasOf(more, hairColour, skin) {
  const beardColour = hairColour ?? HAIR.black;
  const draw = {
    beard: `<path d="M210 320c4 70 34 108 90 108s86-38 90-108c-10 26-22 38-44 40-30-10-62-10-92 0-22-2-34-14-44-40z" fill="${beardColour}"/><path d="M270 374c20 14 40 14 60 0" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>`,
    stubble: `<path d="M212 326c6 62 34 96 88 96s82-34 88-96c-10 22-22 32-44 34-30-8-60-8-88 0-22-2-34-12-44-34z" fill="${beardColour}" opacity=".22"/>`,
    moustache: `<path d="M256 362c10-18 32-20 44-10 12-10 34-8 44 10-18 4-32 0-44-4-12 4-26 8-44 4z" fill="${beardColour}"/>`,
    freckles: circles([[238, 340, 3], [250, 348, 3], [244, 356, 3], [350, 348, 3], [362, 340, 3], [356, 356, 3]], shade(skin, 0.72)),
    earring: `<circle cx="205" cy="346" r="6" fill="#FFD166"/>`,
    "nose ring": `<circle cx="312" cy="340" r="6" fill="none" stroke="#FFD166" stroke-width="3"/>`,
    glasses: `<g fill="#fff" fill-opacity=".25" stroke="#22202B" stroke-width="7"><rect x="228" y="282" width="60" height="48" rx="20"/><rect x="312" y="282" width="60" height="48" rx="20"/><path d="M288 300q12-8 24 0" fill="none"/></g>`,
    beanie: `<path d="M190 254c-6-90 44-134 110-134s116 44 110 134z" fill="#E4572E"/><rect x="184" y="228" width="232" height="44" rx="20" fill="#C6431E"/>`,
    cap: `<path d="M196 244c-2-74 42-112 104-112s106 38 104 112z" fill="#3D5A98"/><path d="M190 240h250c22 0 22 28 0 28H200z" fill="#2C4373"/>`,
  };
  return (more ?? []).map((extra) => draw[extra]).join("");
}

export function drawPerson({ demoId, look }, city) {
  const seed = seedOf(demoId);
  const skin = SKIN[look.skin];
  const shadow = shade(skin, 0.84);
  const colour = HAIR[look.hair];
  const clothes = CLOTHES[seed % CLOTHES.length];
  const hair = look.style === "hijab" ? hijab(CLOTHES[(seed + 4) % CLOTHES.length]) : hairOf(look.style, colour);
  const brows = look.hair === "bleached" ? HAIR.brown : shade(colour ?? HAIR.black, 0.75);
  const hood = seed % 3 === 0 ? `<path d="M196 520c0-70 40-96 104-96s104 26 104 96c-30 40-178 40-208 0z" fill="${shade(clothes, 0.8)}"/>` : "";
  const collar = seed % 3 === 1 ? `<path d="M240 470l60 80 60-80 30 24-60 100-30-30-30 30-60-100z" fill="${shade(clothes, 0.86)}"/>` : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${city.soft}"/><stop offset="1" stop-color="${shade(city.color, 1.6)}"/></linearGradient>
  <clipPath id="face"><ellipse cx="300" cy="304" rx="94" ry="114"/></clipPath>
</defs>
${background(Math.floor(seed / 7), city)}
<g transform="translate(300 330) rotate(${(seed % 9) - 4}) scale(1.12) translate(-300 -330)">
${hair.back}
${hood}
<path d="M60 900c-4-250 60-390 178-414h124c118 24 182 164 178 414z" fill="${clothes}"/>
<path d="M362 486c118 24 182 164 178 414H400c30-150 20-300-38-414z" fill="${shade(clothes, 0.88)}"/>
<path d="M254 390h92v84c0 60-92 60-92 0z" fill="${shadow}"/>
${collar}
<ellipse cx="206" cy="312" rx="18" ry="26" fill="${shadow}"/><ellipse cx="394" cy="312" rx="18" ry="26" fill="${shadow}"/>
<ellipse cx="300" cy="304" rx="94" ry="114" fill="${skin}"/>
<path clip-path="url(#face)" d="M330 180c40 80 30 170-30 250h110V180z" fill="${shadow}" opacity=".45"/>
<g fill="${shade(skin, 0.9)}"><circle cx="244" cy="344" r="17"/><circle cx="356" cy="344" r="17"/></g>
<g fill="#22202B"><ellipse cx="260" cy="306" rx="9" ry="11"/><ellipse cx="340" cy="306" rx="9" ry="11"/></g>
<g fill="#fff"><circle cx="263" cy="302" r="3"/><circle cx="343" cy="302" r="3"/></g>
<g fill="none" stroke="${brows}" stroke-width="8" stroke-linecap="round"><path d="M240 280q20-13 38-3"/><path d="M322 277q20-10 38 3"/></g>
<path d="M300 312q-10 24 4 28" stroke="${shade(skin, 0.7)}" stroke-width="5" stroke-linecap="round" fill="none"/>
${look.more?.includes("beard") ? "" : `<path d="M264 362q36 40 72 0z" fill="#fff" stroke="${shade(skin, 0.55)}" stroke-width="5" stroke-linejoin="round"/>`}
${extrasOf(look.more?.filter((e) => e === "beard" || e === "stubble" || e === "freckles"), colour, skin)}
${hair.front}
${extrasOf(look.more?.filter((e) => e !== "beard" && e !== "stubble" && e !== "freckles"), colour, skin)}
</g>
</svg>`;
}
