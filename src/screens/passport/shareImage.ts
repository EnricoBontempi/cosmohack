import type { FunctionReturnType } from "convex/server";
import type { api } from "../../../convex/_generated/api";
import { APP_NAME } from "../../../shared/brand";
import { cityById } from "../../../shared/catalog";
import { missionByKey } from "../../../shared/missions";
import { stampTilt } from "../../components/Stamp";

// Only my own numbers go in the picture: no names, photos or countries of anyone else.

type Passport = NonNullable<FunctionReturnType<typeof api.passport.get>>;

const WIDTH = 1080;
const HEIGHT = 1350;
const PAGE = { top: 210, height: HEIGHT - 400, inner: WIDTH - 160 };
const GAP = 30;
const PAPER = "#FFFFFF";

const font = (weight: number, size: number) => `${weight} ${size}px "Gabarito Variable", sans-serif`;

export async function drawPassport(passport: Passport): Promise<Blob> {
  await document.fonts.load(font(900, 40));
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d")!;
  drawBackground(ctx, cityById(passport.cityId)!);
  ctx.textAlign = "center";
  if (passport.role === "new") drawStamps(ctx, passport);
  else drawGuide(ctx, passport);
  drawFooter(ctx);
  return await new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("no image"))), "image/png"));
}

type City = NonNullable<ReturnType<typeof cityById>>;

/** A white passport page on the colour of the city. */
function drawBackground(ctx: CanvasRenderingContext2D, city: City) {
  ctx.fillStyle = city.color;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = PAPER;
  ctx.beginPath();
  ctx.roundRect(40, PAGE.top, WIDTH - 80, PAGE.height, 56);
  ctx.fill();
}

function title(ctx: CanvasRenderingContext2D, text: string) {
  ctx.fillStyle = PAPER;
  ctx.font = font(800, 72);
  ctx.fillText(text, WIDTH / 2, 145, WIDTH - 80);
}

/** A double-bordered box, tilted like the ones in the app, centred on x and y. */
function stamp(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, tilt: number, ink: string, lines: string[]) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((tilt * Math.PI) / 180);
  ctx.strokeStyle = ctx.fillStyle = ink;
  ctx.lineWidth = 5;
  ctx.strokeRect(-width / 2, -height / 2, width, height);
  ctx.lineWidth = 3;
  ctx.strokeRect(-width / 2 + 10, -height / 2 + 10, width - 20, height - 20);
  const size = height / (lines.length + 2.5);
  ctx.font = font(900, size);
  lines.forEach((line, i) => ctx.fillText(line, 0, (i - (lines.length - 1) / 2) * size * 1.15 + size / 3, width - 40));
  ctx.restore();
}

function drawStamps(ctx: CanvasRenderingContext2D, { cityId, stamps }: Extract<Passport, { role: "new" }>) {
  const city = cityById(cityId)!;
  title(ctx, `My ${city.name}: ${stamps.length} ${stamps.length === 1 ? "stamp" : "stamps"}`);
  // Bigger stamps while there are few, and still room for all of them.
  const columns = stamps.length <= 4 ? 2 : stamps.length <= 12 ? 3 : 5;
  const width = (PAGE.inner - (columns - 1) * GAP) / columns;
  const height = width * 0.54;
  const rows = Math.ceil(stamps.length / columns);
  const top = PAGE.top + (PAGE.height - rows * height - (rows - 1) * GAP) / 2;
  stamps.forEach(({ missionKey }, i) => {
    const x = (WIDTH - PAGE.inner) / 2 + (i % columns) * (width + GAP) + width / 2;
    const y = top + Math.floor(i / columns) * (height + GAP) + height / 2;
    stamp(ctx, x, y, width, height, stampTilt(missionKey), city.color, [missionByKey(missionKey)!.stamp, city.stamp]);
  });
}

function drawGuide(ctx: CanvasRenderingContext2D, { cityId, guidedCount, level }: Extract<Passport, { role: "local" }>) {
  const city = cityById(cityId)!;
  title(ctx, `I showed ${guidedCount} ${guidedCount === 1 ? "person" : "people"} around ${city.name}`);
  stamp(ctx, WIDTH / 2, 680, 640, 330, -6, city.color, [level.toUpperCase(), city.stamp]);
}

function drawFooter(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = PAPER;
  ctx.font = font(800, 56);
  ctx.fillText(APP_NAME, WIDTH / 2, HEIGHT - 105);
  ctx.font = font(600, 32);
  ctx.fillText(window.location.host, WIDTH / 2, HEIGHT - 50);
}
