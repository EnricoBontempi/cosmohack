import { useState, type ButtonHTMLAttributes, type MouseEvent } from "react";
import styles from "./Button.module.css";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> & {
  variant?: "primary" | "light" | "danger" | "link";
  onClick?: (event: MouseEvent) => unknown;
};

/** Stays disabled while the action it started is still running. */
export function Button({ variant = "primary", className = "", disabled, onClick, type = "button", ...props }: Props) {
  const [busy, setBusy] = useState(false);

  async function handleClick(event: MouseEvent) {
    const result = onClick?.(event);
    if (!(result instanceof Promise)) return;
    setBusy(true);
    try {
      await result;
    } finally {
      setBusy(false);
    }
  }

  return (
    <button {...props} type={type} className={`${styles.button} ${styles[variant]} ${className}`} disabled={disabled || busy} aria-busy={busy || undefined} onClick={handleClick} />
  );
}
