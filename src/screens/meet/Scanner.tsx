import jsQR from "jsqr";
import { useEffect, useRef, useState } from "react";
import styles from "./Meet.module.css";

const LOOK_EVERY_MS = 200;
// Enough to read a QR on a phone screen, and quick on an old phone.
const WIDTH = 480;

function readFrame(video: HTMLVideoElement, canvas: HTMLCanvasElement): string | null {
  if (video.videoWidth === 0) return null;
  canvas.width = WIDTH;
  canvas.height = Math.round((WIDTH * video.videoHeight) / video.videoWidth);
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
  return jsQR(data, width, height, { inversionAttempts: "dontInvert" })?.data ?? null;
}

/** The pictures are read on the phone and thrown away. Calls `onRead` once for each different code. */
export function Scanner({ onRead }: { onRead: (text: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    let stream: MediaStream | undefined;
    let closed = false;
    let last = "";

    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        if (closed) return stop();
        video.current!.srcObject = stream;
        await video.current!.play();
      } catch {
        if (!closed) setBlocked(true);
      }
    }
    const stop = () => stream?.getTracks().forEach((track) => track.stop());

    void start();
    const timer = setInterval(() => {
      const text = video.current && readFrame(video.current, canvas);
      if (!text || text === last) return;
      last = text;
      onRead(text);
    }, LOOK_EVERY_MS);
    return () => {
      closed = true;
      clearInterval(timer);
      stop();
    };
  }, [onRead]);

  if (blocked) return <p className={styles.simulated} role="status">The camera isn't available here. Type the code instead.</p>;
  return <video ref={video} className={styles.camera} muted playsInline aria-label="Camera" />;
}
