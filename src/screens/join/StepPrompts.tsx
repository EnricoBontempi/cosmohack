import { PROMPTS, TOPICS } from "../../../shared/catalog";
import { PROMPT_MAX } from "../../../shared/limits";
import type { PromptAnswer } from "../../../shared/validate";
import { Chip } from "../../components/Chip";
import { Field } from "../../components/Field";
import { TopicIcon } from "../../components/TopicIcon";
import styles from "./StepPrompts.module.css";

export function StepPrompts({ value, onChange }: { value: PromptAnswer[]; onChange: (value: PromptAnswer[]) => void }) {
  const set = (index: number, changes: Partial<PromptAnswer>) =>
    onChange(value.map((prompt, i) => (i === index ? { ...prompt, ...changes } : prompt)));

  return (
    <>
      <h2>Finish two sentences</h2>
      {value.map((prompt, index) => (
        <div key={index} className={styles.prompt}>
          <Field label={`Sentence ${index + 1}`}>
            <select value={prompt.key} onChange={(event) => set(index, { key: event.target.value })}>
              {PROMPTS.map((p) => (
                <option key={p.key} value={p.key} disabled={value.some((other, i) => i !== index && other.key === p.key)}>
                  {p.text}
                </option>
              ))}
            </select>
          </Field>
          <Field label={`Finish sentence ${index + 1}`}>
            <input value={prompt.text} maxLength={PROMPT_MAX} onChange={(event) => set(index, { text: event.target.value })} />
          </Field>
          <span className={styles.counter}>{`${prompt.text.length}/${PROMPT_MAX}`}</span>
        </div>
      ))}
    </>
  );
}

/** What a Local offers or a newcomer needs: one to three. */
export function TopicPicker({ role, value, onChange }: { role: string; value: string[]; onChange: (value: string[]) => void }) {
  const title = role === "local" ? "What can you offer?" : "What do you need?";
  const toggle = (key: string) => onChange(value.includes(key) ? value.filter((t) => t !== key) : [...value, key]);

  return (
    <>
      <h2>{title}</h2>
      <p className="muted">Pick one to three.</p>
      <div className={styles.topics} role="group" aria-label={title}>
        {TOPICS.map((topic) => (
          <Chip key={topic.key} selected={value.includes(topic.key)} disabled={!value.includes(topic.key) && value.length >= 3} onClick={() => toggle(topic.key)}>
            <TopicIcon topic={topic.key} />
            {topic.label}
          </Chip>
        ))}
      </div>
    </>
  );
}
