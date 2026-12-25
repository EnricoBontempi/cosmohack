import type { FunctionReturnType } from "convex/server";
import type { api } from "../../../convex/_generated/api";
import { APP_NAME } from "../../../shared/brand";
import { cityById, missionByKey } from "../../../shared/catalog";
import { stampTilt } from "../../components/Stamp";

// Only my own numbers go in the picture: no names, photos or countries of anyone else.

type Passport = NonNullable<FunctionReturnType<typeof api.passport.get>>;

const WIDTH = 1080;
const HEIGHT = 1350;
const CELL = { width: 300, height: 160, gap: 30, columns: 3, top: 250 };
const CITY_COLOR = { milan: "--red", madrid: "--violet", copenhagen: "--teal" };

const color = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const font = (weight: number, size: number) => `${weight} ${size}px "Archivo Variable", sans-serif`;

export async function drawPassport(passport: Passport): Promise<Blob> {
  await document.fonts.load(font(900, 40));
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d")!;
  drawBackground(ctx);
  ctx.textAlign = "center";
  if (passport.role === "new") drawStamps(ctx, passport);
  else drawGuide(ctx, passport);
  drawFooter(ctx);
  return await new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("no image"))), "image/png"));
}

/** The same rings as the app's background. */
function drawBackground(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = color("--paper");
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.strokeStyle = color("--ink");
  ctx.globalAlpha = 0.07;
  ctx.lineWidth = 2;
  for (let radius = 20; radius < 1900; radius += 22) {
    ctx.beginPath();
    ctx.arc(WIDTH * 0.2, HEIGHT * 1.2, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function title(ctx: CanvasRenderingContext2D, text: string, y: number) {
  ctx.fillStyle = color("--ink");
  ctx.font = font(800, 72);
  ctx.fillText(text, WIDTH / 2, y, WIDTH - 80);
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
  title(ctx, `My ${city.name}: ${stamps.length} ${stamps.length === 1 ? "stamp" : "stamps"}`, 140);
  const rowWidth = CELL.columns * CELL.width + (CELL.columns - 1) * CELL.gap;
  stamps.forEach(({ missionKey }, i) => {
    const x = (WIDTH - rowWidth) / 2 + (i % CELL.columns) * (CELL.width + CELL.gap) + CELL.width / 2;
    const y = CELL.top + Math.floor(i / CELL.columns) * (CELL.height + CELL.gap) + CELL.height / 2;
    const lines = [missionByKey(missionKey)!.stamp, city.stamp];
    stamp(ctx, x, y, CELL.width, CELL.height, stampTilt(missionKey), color(CITY_COLOR[cityId]), lines);
  });
}

function drawGuide(ctx: CanvasRenderingContext2D, { cityId, guidedCount, level }: Extract<Passport, { role: "local" }>) {
  const city = cityById(cityId)!;
  title(ctx, `I showed ${guidedCount} ${guidedCount === 1 ? "person" : "people"} around ${city.name}`, 400);
  stamp(ctx, WIDTH / 2, 720, 620, 320, -6, color(CITY_COLOR[cityId]), [level.toUpperCase(), city.stamp]);
}

function drawFooter(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = color("--ink");
  ctx.font = font(800, 56);
  ctx.fillText(APP_NAME, WIDTH / 2, HEIGHT - 110);
  ctx.font = font(600, 32);
  ctx.fillText(window.location.host, WIDTH / 2, HEIGHT - 55);
}
