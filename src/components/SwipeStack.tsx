import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue, type PanInfo } from "motion/react";
import { useEffect, useLayoutEffect, useImperativeHandle, useRef, type MouseEvent, type PointerEvent, type ReactNode, type Ref } from "react";
import { FADE_MS, SWIPE } from "./motion";
import styles from "./SwipeStack.module.css";

export type Direction = "yes" | "no";
export type SwipeHandle = { swipe: (direction: Direction) => void };
type Item = { id: string; node: ReactNode };

type Props = {
  top: Item;
  next?: Item;
  yesText: string;
  noText: string;
  onDecide: (id: string, yes: boolean) => void;
  onDragChange?: (dragging: boolean) => void;
  ref?: Ref<SwipeHandle>;
};

export function SwipeStack({ top, next, yesText, noText, onDecide, onDragChange, ref }: Props) {
  // How far the top card has moved: the card underneath grows with it.
  const progress = useMotionValue(0);
  const topCard = useRef<SwipeHandle>(null);
  useImperativeHandle(ref, () => ({ swipe: (direction) => topCard.current?.swipe(direction) }), []);

  useEffect(() => progress.set(0), [top.id, progress]);

  // Before the first paint: a key pressed as soon as the card shows must not be lost.
  useLayoutEffect(() => {
    function onKey(event: KeyboardEvent) {
      const typing = event.target instanceof HTMLElement && event.target.closest("input, textarea, select, dialog");
      if (typing || document.querySelector("dialog[open]")) return;
      if (event.key === "ArrowRight") topCard.current?.swipe("yes");
      if (event.key === "ArrowLeft") topCard.current?.swipe("no");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const cards = next ? [next, top] : [top];
  return (
    <div className={styles.stack}>
      {cards.map((item) => (
        <Card
          key={item.id}
          ref={item.id === top.id ? topCard : undefined}
          isTop={item.id === top.id}
          progress={progress}
          yesText={yesText}
          noText={noText}
          onDecide={(yes) => onDecide(item.id, yes)}
          onDragChange={onDragChange}
        >
          {item.node}
        </Card>
      ))}
    </div>
  );
}

type CardProps = {
  isTop: boolean;
  progress: MotionValue<number>;
  yesText: string;
  noText: string;
  onDecide: (yes: boolean) => void;
  onDragChange?: (dragging: boolean) => void;
  children: ReactNode;
  ref?: Ref<SwipeHandle>;
};

function Card({ isTop, progress, yesText, noText, onDecide, onDragChange, children, ref }: CardProps) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const opacity = useMotionValue(1);
  const { maxRotate, rotateAt, stampFrom, distance, nextScaleAt, nextScaleFrom } = SWIPE;
  const rotate = useTransform(x, [-rotateAt, 0, rotateAt], reduced ? [0, 0, 0] : [-maxRotate, 0, maxRotate]);
  const yesOpacity = useTransform(x, [stampFrom, distance], [0, 1]);
  const noOpacity = useTransform(x, [-distance, -stampFrom], [1, 0]);
  const scale = useTransform(() => {
    const moved = Math.min(Math.abs(progress.get()) / nextScaleAt, 1);
    return isTop ? 1 : nextScaleFrom + (1 - nextScaleFrom) * moved;
  });

  const leaving = useRef(false);
  const buzzed = useRef(false);
  const downAt = useRef({ x: 0, y: 0 });

  async function leave(yes: boolean, fromButton: boolean) {
    if (leaving.current) return;
    leaving.current = true;
    const sign = yes ? 1 : -1;
    if (reduced) {
      x.set(sign * distance);
      await animate(opacity, 0, { duration: FADE_MS / 1000 });
    } else if (fromButton) {
      const path = [x.get(), sign * distance, sign * SWIPE.exitDistance];
      await animate(x, path, { duration: SWIPE.buttonMs / 1000, times: [0, 0.45, 1], onUpdate: (value) => progress.set(value) });
    } else {
      await animate(x, sign * SWIPE.exitDistance, { duration: SWIPE.exitMs / 1000, onUpdate: (value) => progress.set(value) });
    }
    onDecide(yes);
  }

  useImperativeHandle(ref, () => ({ swipe: (direction) => void leave(direction === "yes", true) }));

  function onDrag() {
    progress.set(x.get());
    if (!buzzed.current && Math.abs(x.get()) > distance) {
      buzzed.current = true;
      navigator.vibrate?.(SWIPE.vibrate);
    }
  }

  function onDragEnd(_event: unknown, info: PanInfo) {
    onDragChange?.(false);
    buzzed.current = false;
    const moved = x.get();
    const flicked = Math.abs(info.velocity.x) > SWIPE.velocity && Math.abs(moved) >= SWIPE.velocityMinOffset && info.velocity.x * moved > 0;
    if (Math.abs(moved) > distance || flicked) void leave(moved > 0, false);
    else void animate(x, 0, { ...SWIPE.spring, onUpdate: (value) => progress.set(value) });
  }

  // A drag ends with a click too: swallow it, so it does not flip the photo or open the profile.
  function onClickCapture(event: MouseEvent) {
    const moved = Math.hypot(event.clientX - downAt.current.x, event.clientY - downAt.current.y);
    if (event.detail > 0 && moved >= SWIPE.tapSlop) event.stopPropagation();
  }

  return (
    <motion.div
      className={styles.card}
      style={{ x, rotate, opacity, scale }}
      drag={isTop ? "x" : false}
      dragMomentum={false}
      onDragStart={() => onDragChange?.(true)}
      onDrag={onDrag}
      onDragEnd={onDragEnd}
      onPointerDownCapture={(event: PointerEvent) => (downAt.current = { x: event.clientX, y: event.clientY })}
      onClickCapture={onClickCapture}
      inert={!isTop}
      data-top={isTop || undefined}
    >
      {children}
      <motion.span className={`${styles.stamp} ${styles.yes}`} style={{ opacity: yesOpacity }} aria-hidden>
        {yesText}
      </motion.span>
      <motion.span className={`${styles.stamp} ${styles.no}`} style={{ opacity: noOpacity }} aria-hidden>
        {noText}
      </motion.span>
    </motion.div>
  );
}
