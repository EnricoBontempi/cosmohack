// A tall poster per city: one landmark, a low sun, layers that get darker towards the bottom.

const window = (x, y, fill, w = 16, h = 24) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}"/>`;

/** A row of houses with lit windows. */
function houses(y, fill, lit, widths, roofs = true) {
  let x = -10;
  return widths
    .map((w, i) => {
      const top = y - ((i * 53) % 90);
      const left = x;
      x += w;
      const roof = roofs ? `<path d="M${left} ${top}l${w / 2} -${36 + ((i * 17) % 26)} ${w / 2} ${36 + ((i * 17) % 26)}z" fill="${fill}"/>` : "";
      const panes = [0, 1, 2, 3].flatMap((row) => [0, 1].map((col) => ((i + row * 3 + col) % 3 ? window(left + w * (0.22 + col * 0.36), top + 26 + row * 56, lit) : "")));
      return `${roof}<rect x="${left}" y="${top}" width="${w + 1}" height="1000" fill="${fill}"/>${panes.join("")}`;
    })
    .join("");
}

const wheel = (x, y, r, stroke) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${stroke}" stroke-width="7"/>`;
const bike = (x, y, stroke) =>
  `${wheel(x, y, 34, stroke)}${wheel(x + 104, y, 34, stroke)}<path d="M${x} ${y}l32-52h44l28 52M${x + 32} ${y - 52}l18 52h-50M${x + 50} ${y}l26-52M${x + 24} ${y - 62}h20M${x + 72} ${y - 72}l14-8" fill="none" stroke="${stroke}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;

function tram(x, y, body, glass, dark) {
  const panes = [0, 1, 2, 3].map((i) => `<rect x="${x + 26 + i * 66}" y="${y + 34}" width="52" height="62" rx="8" fill="${glass}"/>`).join("");
  return `<path d="M${x + 115} ${y - 44}h80M${x + 155} ${y - 44}l-28 22 28 22 28-22z" fill="none" stroke="${dark}" stroke-width="6" stroke-linejoin="round"/><rect x="${x}" y="${y}" width="310" height="190" rx="26" fill="${body}"/><rect x="${x}" y="${y + 116}" width="310" height="12" fill="#fff" opacity=".7"/>${panes}<circle cx="${x + 155}" cy="${y + 156}" r="13" fill="#fff"/><circle cx="${x + 76}" cy="${y + 194}" r="20" fill="${dark}"/><circle cx="${x + 234}" cy="${y + 194}" r="20" fill="${dark}"/>`;
}

const SCENES = {
  milan: {
    sky: ["#F9B58B", "#F3735F"], sun: [300, 420, "#FFE7B0"],
    far: () => {
      const spires = [150, 210, 270, 330, 390, 450, 510, 570].map((x, i) => {
        const h = [210, 280, 350, 440, 440, 350, 280, 210][i];
        return `<path d="M${x - 26} 960V${960 - h + 60}l26-60 26 60V960z"/><path d="M${x - 2} ${960 - h - 30}h4v60h-4z"/>`;
      });
      return `<g fill="#D65A55">${spires.join("")}<path d="M100 800h520v200H100z"/></g><g fill="#F3896F">${[190, 290, 390, 490].map((x) => `<path d="M${x} 960v-70a24 24 0 0 1 48 0v70z"/>`).join("")}</g>`;
    },
    mid: () => houses(930, "#A8323F", "#FFD89A", [120, 90, 130, 100, 110, 120, 90]),
    near: () => `${tram(200, 890, "#FFC53D", "#6B1F33", "#4A1526")}<path d="M0 1104h720v400H0z" fill="#5E1A2C"/><path d="M0 1120h720M0 1150h720" stroke="#A8323F" stroke-width="6"/>`,
  },
  madrid: {
    sky: ["#FFC27A", "#C85FA5"], sun: [500, 560, "#FFF0C0"],
    far: () => `<g fill="#9A4BA8"><path d="M60 960V720h200v240z"/><path d="M110 720a50 60 0 0 1 100 0zM154 610h12v60h-12z"/><path d="M330 960V640h60v-60h40v-70h20v70h40v60h60v320z"/></g>`,
    mid: () => `<g fill="#6F2F96"><path d="M90 1000V780h540v220h-70v-110a40 40 0 0 0-80 0v110h-70v-130a50 50 0 0 0-100 0v130h-70v-110a40 40 0 0 0-80 0v110z"/><path d="M270 780l30-60h120l30 60z"/><path d="M80 764h560v20H80z"/></g>`,
    near: () => `<path d="M0 1010c160-70 330-50 460-10s200 0 260-20v600H0z" fill="#3F1C63"/>${[120, 176, 300, 360, 520].map((x, i) => `<circle cx="${x}" cy="${976 + ((i * 13) % 20)}" r="17" fill="#241038"/><path d="M${x - 28} ${1050 + ((i * 13) % 20)}c0-76 56-76 56 0z" fill="#241038"/>`).join("")}`,
  },
  copenhagen: {
    sky: ["#BFE8EA", "#F7D9C0"], sun: [150, 380, "#FFFFFF"],
    far: () => `<g fill="#7FBEC4"><path d="M470 900V520h70v380z"/><path d="M470 520l35-150 35 150z"/><path d="M500 300h10v90h-10z"/></g>`,
    mid: () =>
      ["#E4572E", "#F2B134", "#2D7D8A", "#E98A9B", "#F4EBD9", "#C8463A"]
        .map((fill, i) => {
          const x = i * 122 - 6;
          const top = 680 - ((i * 47) % 80);
          const panes = [0, 1, 2, 3].flatMap((r) => [0, 1, 2].map((c) => window(x + 20 + c * 34, top + 60 + r * 74, "#0F4A52", 20, 40)));
          return `<path d="M${x} 1010V${top}l61-80 61 80v${1010 - top}z" fill="${fill}"/>${panes.join("")}`;
        })
        .join(""),
    near: () => `<path d="M0 1000h720v26H0z" fill="#F4EBD9"/><path d="M0 1026h720v500H0z" fill="#00626B"/><g stroke="#4FA9AE" stroke-width="7" stroke-linecap="round">${[60, 260, 440, 120, 360, 560].map((x, i) => `<path d="M${x} ${1080 + i * 34}h${70 + ((i * 31) % 60)}"/>`).join("")}</g>${bike(110, 966, "#12343A")}${bike(430, 966, "#12343A")}`,
  },
  paris: {
    sky: ["#FBC6CF", "#8FA7E8"], sun: [160, 470, "#FFF1DC"],
    far: () => `<g fill="#5C78CF"><path d="M440 990c40-140 52-300 60-470h20c8 170 20 330 60 470h-34c-8-60-70-60-78 0z"/><path d="M478 760h64v14h-64zM462 860h96v16h-96zM506 470h8v60h-8z"/></g>`,
    mid: () =>
      [0, 1, 2, 3]
        .map((i) => {
          const x = i * 190 - 30;
          const top = 850 + ((i * 41) % 60);
          const panes = [0, 1].flatMap((r) => [0, 1, 2].map((c) => window(x + 26 + c * 52, top + 26 + r * 84, (i + r + c) % 3 ? "#FFD9A0" : "#2A3F92", 26, 52)));
          return `<path d="M${x} ${top}l16-76h158l16 76z" fill="#33499E"/><path d="M${x + 40} ${top - 76}v-34h24v34z" fill="#C96A5A"/><rect x="${x}" y="${top}" width="191" height="600" fill="#E9DCCB"/>${panes.join("")}`;
        })
        .join(""),
    near: () => `<path d="M0 1080h720v400H0z" fill="#1B2A6B"/><g stroke="#0E1740" stroke-width="8" fill="none"><path d="M0 1050h720M0 1130h720"/>${Array.from({ length: 13 }, (_, i) => `<path d="M${i * 60} 1050v80M${i * 60 + 8} 1090q22-30 44 0t0 0"/>`).join("")}</g>`,
  },
  berlin: {
    sky: ["#FFE9A8", "#F3A55F"], sun: [540, 430, "#FFFDF0"],
    far: () => `<g fill="#B98B5E"><path d="M214 1000l14-520h14l14 520z"/><circle cx="235" cy="480" r="44"/><path d="M231 270h8v180h-8z"/><path d="M190 474h90v14h-90z"/></g>`,
    mid: () => `${houses(960, "#6D5A5F", "#FFE11A", [150, 110, 140, 120, 130, 110], false)}<g fill="#8E4038"><path d="M430 1010V760h64v250zM590 1010V760h64v250z"/><path d="M424 760l38-90 38 90zM584 760l38-90 38 90z"/></g>`,
    near: () =>
      `<rect x="-10" y="860" width="430" height="96" rx="14" fill="#FFD60A"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${14 + i * 80}" y="880" width="56" height="36" rx="5" fill="#2B2A33"/>`).join("")}<path d="M0 956h720v34H0z" fill="#5B2A28"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${i * 150 - 10} 1130V990h150v140h-24a51 60 0 0 0-102 0z" fill="#8E4038"/>`).join("")}<path d="M0 1120h720v400H0z" fill="#2B2A33"/><path d="M0 1150h300M400 1190h320" stroke="#5A5866" stroke-width="7"/>`,
  },
  lisbon: {
    sky: ["#A9DDF5", "#FFE3BA"], sun: [560, 380, "#FFFFFF"],
    far: () => `<path d="M0 760h720v200H0z" fill="#5BAFD6"/><g stroke="#C4472B" fill="none" stroke-width="12"><path d="M190 850V560M530 850V560"/><path d="M0 700h720" stroke-width="9"/><path d="M0 620q95 70 190-60 170 210 340 0 95 130 190 60" stroke-width="6"/></g>`,
    mid: () =>
      ["#F7F1E5", "#F3B562", "#E98A6B", "#F7F1E5", "#8FC3DB"]
        .map((fill, i) => {
          const x = i * 150 - 20;
          const top = 720 + ((i * 61) % 110);
          const panes = [0, 1, 2].flatMap((r) => [0, 1].map((c) => window(x + 28 + c * 58, top + 34 + r * 82, "#2D6A86", 32, 50)));
          return `<path d="M${x} ${top}l75-50 75 50z" fill="#B54708"/><rect x="${x}" y="${top}" width="151" height="700" fill="${fill}"/>${panes.join("")}`;
        })
        .join("") + `<path d="M40 830q110 40 230 0" stroke="#7A3A12" stroke-width="4" fill="none"/><path d="M80 842h34v46H80zM134 850h28v38h-28zM184 846h38v42h-38z" fill="#fff"/>`,
    near: () => `<path d="M0 1090L720 1010v500H0z" fill="#7A3208"/><g transform="rotate(-6 360 1000)">${tram(210, 850, "#FFC21A", "#7A3208", "#3D1903")}</g><path d="M0 1130L720 1050M0 1170L720 1090" stroke="#C9702E" stroke-width="6"/>`,
  },
  newyork: {
    sky: ["#FFC98F", "#E8896B"], sun: [540, 470, "#FFF3D0"],
    far: () => `<g fill="#B9617A"><path d="M60 1000V560h80V480h50v80h40v440zM430 1000V500l60-90 60 90v500z"/><path d="M486 300h8v120h-8zM600 1000V620h90v380z"/></g>`,
    mid: () => `<g fill="#4A3A66"><path d="M110 1010V600h30l30-46 30 46h30v410zM500 1010V600h30l30-46 30 46h30v410z"/></g><g fill="#FFC98F"><path d="M140 800v-90a30 40 0 0 1 60 0v90zM530 800v-90a30 40 0 0 1 60 0v90z"/></g><path d="M-20 700Q90 640 170 560q195 420 390 0 80 80 190 140" fill="none" stroke="#4A3A66" stroke-width="9"/><g stroke="#4A3A66" stroke-width="3">${Array.from({ length: 15 }, (_, i) => `<path d="M${200 + i * 24} ${860}V${Math.round(850 - Math.abs(i - 7) ** 2 * 5)}"/>`).join("")}</g>`,
    near: () => `<path d="M0 850h720v34H0z" fill="#2E2445"/><path d="M0 1010h720v300H0z" fill="#23415E"/><g stroke="#5D86A3" stroke-width="7" stroke-linecap="round">${[60, 320, 520, 140, 420].map((x, i) => `<path d="M${x} ${1050 + i * 40}h${80 + i * 14}"/>`).join("")}</g><g transform="translate(230 960)"><path d="M0 60h250l-28 60H28z" fill="#F07C2B"/><path d="M34 16h180v44H34zM74 -20h100v36H74z" fill="#F7A04B"/><path d="M50 28h148v14H50z" fill="#2E2445"/></g>`,
  },
  tokyo: {
    sky: ["#8E9BE0", "#F7B4C4"], sun: [360, 430, "#E94B5B"],
    far: () => `<path d="M-20 980l250-330q30-20 60 0l250 330z" fill="#6E7CC4"/><path d="M196 696l34-46q30-20 60 0l34 46-34 22-30-24-30 26z" fill="#fff"/><g fill="#5A5FA8"><path d="M500 980V600h70v380zM600 980V680h110v300z"/></g>`,
    mid: () => `${houses(960, "#3A3570", "#FFD28A", [130, 100, 150, 110, 120, 130], false)}<g fill="#D8374A"><path d="M170 1010V730h34v280zM516 1010V730h34v280z"/><path d="M110 700q250 34 500 0v-34q-250 30-500 0zM150 770h420v28H150z"/></g>`,
    near: () => `<path d="M0 1010h720v300H0z" fill="#1F1B45"/>${[90, 250, 470, 630].map((x) => `<path d="M${x} 880v26" stroke="#1F1B45" stroke-width="5"/><ellipse cx="${x}" cy="940" rx="34" ry="42" fill="#FF8A5B"/><path d="M${x - 30} 924h60M${x - 33} 944h66M${x - 28} 962h56" stroke="#D8374A" stroke-width="4"/>`).join("")}<path d="M0 878h720" stroke="#1F1B45" stroke-width="6"/><path d="M260 1280l70-270h60l70 270z" fill="#4D478A"/>`,
  },
  bangkok: {
    sky: ["#FFD27A", "#F08A5D"], sun: [170, 420, "#FFF6CF"],
    far: () => `<g fill="#C8654F"><path d="M430 980V520h80v460zM540 980V600h130v380zM40 980V680h90v300z"/></g>`,
    mid: () => `<g fill="#7A3B69"><path d="M360 380l14 130 40 130 60 160 70 220H176l70-220 60-160 40-130z"/><path d="M120 1010l30-130 14-90 14 90 30 130zM510 1010l30-130 14-90 14 90 30 130z"/></g><g stroke="#FFD27A" stroke-width="7"><path d="M320 620h80M296 700h128M268 790h184M236 890h248"/></g>`,
    near: () => `<path d="M0 1010h720v300H0z" fill="#0F5E63"/><g stroke="#4FA9A0" stroke-width="7" stroke-linecap="round">${[40, 300, 540, 130, 420].map((x, i) => `<path d="M${x} ${1090 + i * 32}h${70 + i * 16}"/>`).join("")}</g><path d="M60 990q40 70 130 74h330q110-6 170-110l-40 6q-50 50-140 50H190q-80 0-130-20z" fill="#3B1F2B"/><path d="M200 930h290l24 24H176z" fill="#F2B134"/><path d="M200 950v60M300 950v60M400 950v60M486 950v60" stroke="#3B1F2B" stroke-width="8"/>`,
  },
  mumbai: {
    sky: ["#F6A5B5", "#8E6BC1"], sun: [520, 520, "#FFE3B0"],
    far: () => `<g fill="#6B4FA3">${[20, 110, 190, 290, 380, 470, 580, 650].map((x, i) => `<path d="M${x} 960V${700 - ((i * 67) % 130)}h70v300z"/>`).join("")}</g>`,
    mid: () => `<g fill="#D98A4E"><path d="M150 1010V690h420v320z"/><path d="M130 670h460v30H130z"/><path d="M170 670v-70h50v70zM500 670v-70h50v70zM160 600a35 46 0 0 1 70 0zM490 600a35 46 0 0 1 70 0zM280 670a80 60 0 0 1 160 0z"/></g><g fill="#5B2F5E"><path d="M300 1010V820a60 74 0 0 1 120 0v190zM186 1010V870a34 44 0 0 1 68 0v140zM466 1010V870a34 44 0 0 1 68 0v140z"/></g>`,
    near: () => `<path d="M0 1010h720v36H0z" fill="#F4E3CF"/><path d="M0 1046h720v300H0z" fill="#2B2A5E"/><g stroke="#6F78C9" stroke-width="7" stroke-linecap="round">${[60, 280, 500, 160, 400].map((x, i) => `<path d="M${x} ${1100 + i * 34}h${70 + i * 18}"/>`).join("")}</g>${[90, 170, 560, 640].map((x) => `<circle cx="${x}" cy="944" r="18" fill="#1D1B40"/><path d="M${x - 28} 1018c0-80 56-80 56 0z" fill="#1D1B40"/>`).join("")}`,
  },
};

export function drawCity(key) {
  const { sky, sun, far, mid, near } = SCENES[key];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".8" stop-color="${sky[1]}"/></linearGradient></defs>
<rect width="720" height="1280" fill="url(#s)"/>
<circle cx="${sun[0]}" cy="${sun[1]}" r="104" fill="${sun[2]}"/><circle cx="${sun[0]}" cy="${sun[1]}" r="160" fill="${sun[2]}" opacity=".3"/>
${far()}${mid()}${near()}
</svg>`;
}
