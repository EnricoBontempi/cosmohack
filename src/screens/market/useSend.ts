// The field of a message: what is typed stays until the server has it, and a retry sends it once.
import { useRef, useState, type FormEvent } from "react";
import { errorText } from "../../lib/errors";
import { newRequestId } from "../../lib/requestId";

export function useSend(send: (text: string, requestId: string) => Promise<unknown>) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const last = useRef({ text: "", id: "" });

  async function submit(event: FormEvent) {
    event.preventDefault();
    const message = text.trim();
    if (!message || sending) return;
    if (last.current.text !== message) last.current = { text: message, id: newRequestId() };
    setSending(true);
    setError("");
    try {
      await send(message, last.current.id);
      last.current = { text: "", id: "" };
      setText("");
    } catch (failure) {
      setError(errorText(failure));
    }
    setSending(false);
  }

  return { text, setText, sending, error, submit };
}
