const LONG_SIDE = 1200;
const TARGET_BYTES = 900_000;

export const UNREADABLE = "We can't read that photo. Try another one.";

const toJpeg = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error(UNREADABLE))), "image/jpeg", quality));

/** Redraws a photo smaller. Redrawing also drops its location and every other piece of metadata. */
export async function prepareImage(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error(UNREADABLE);
  });
  const scale = Math.min(1, LONG_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const jpeg = await toJpeg(canvas, 0.8);
  return jpeg.size > TARGET_BYTES ? await toJpeg(canvas, 0.6) : jpeg;
}
