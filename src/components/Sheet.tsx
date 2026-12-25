import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import styles from "./Sheet.module.css";

type Props = { title: string; onClose: () => void; children: ReactNode };

/** Holds the main button of a panel that scrolls. */
export const SheetEnd = ({ children }: { children: ReactNode }) => <div className={styles.end}>{children}</div>;

/** A panel that rises from the bottom. The native dialog traps focus and handles Esc. */
export function Sheet({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={styles.sheet}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // A click on the dialog itself, not on its content, is a click outside.
      onClick={(event) => event.target === ref.current && onClose()}
    >
      <div className={styles.body}>
        <header className={styles.header}>
          <h2>{title}</h2>
          <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
            <X aria-hidden />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
