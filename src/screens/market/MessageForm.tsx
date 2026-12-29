import { SendHorizontal } from "lucide-react";
import { MESSAGE_MAX } from "../../../shared/limits";
import chat from "../chat/Chat.module.css";
import type { useSend } from "./useSend";

type Props = { value: ReturnType<typeof useSend>; questions: { key: string; text: string }[] };

/** Suggested questions fill the field: nothing is sent until the person sends it. */
export function MessageForm({ value, questions }: Props) {
  return (
    <>
      {value.error && <p className={`error ${chat.error}`} role="alert">{value.error}</p>}
      {questions.length > 0 && (
        <div className={chat.quick} role="group" aria-label="Suggested questions">
          {questions.map((question) => (
            <button key={question.key} type="button" className={chat.question} onClick={() => value.setText(question.text)}>
              {question.text}
            </button>
          ))}
        </div>
      )}
      <form className={chat.form} onSubmit={value.submit}>
        <input
          className={chat.input}
          aria-label="Message"
          value={value.text}
          maxLength={MESSAGE_MAX}
          enterKeyHint="send"
          placeholder="Message"
          onChange={(event) => value.setText(event.target.value)}
        />
        <button type="submit" className={chat.send} aria-label="Send" disabled={!value.text.trim() || value.sending}>
          <SendHorizontal size={21} aria-hidden />
        </button>
      </form>
    </>
  );
}
