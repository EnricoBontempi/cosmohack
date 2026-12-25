import { useMutation } from "convex/react";
import { X } from "lucide-react";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import { LANGUAGES, SHOW_OPTIONS, TOPICS, type Role } from "../../../shared/catalog";
import { Button } from "../../components/Button";
import { Chip } from "../../components/Chip";
import { Choice } from "../../components/Choice";
import { Combo } from "../../components/Combo";
import { Sheet, SheetEnd } from "../../components/Sheet";
import { TopicIcon } from "../../components/TopicIcon";
import { errorText } from "../../lib/errors";
import { languageName } from "../../lib/names";
import type { Me } from "../../lib/session";
import styles from "./Filters.module.css";

export type FilterValues = Me["filters"];

/** Filters that only show inside the panel: who you see is always on the screen. */
export const hasMoreFilters = (f: FilterValues) =>
  f.showMeTo !== "everyone" || f.languages.length > 0 || f.topics.length > 0;

const languages = LANGUAGES.map((code) => ({ key: code, label: languageName(code) })).sort((a, b) => a.label.localeCompare(b.label));

type Props = { token: string; role: Role; value: FilterValues; onClose: () => void };

export function Filters({ token, role, value, onClose }: Props) {
  const setFilters = useMutation(api.profiles.setFilters);
  const [filters, setDraft] = useState(value);
  const [error, setError] = useState("");
  const set = (changes: Partial<FilterValues>) => setDraft((old) => ({ ...old, ...changes }));
  const topicTitle = role === "new" ? "What they offer" : "What they need";

  async function apply() {
    try {
      await setFilters({ token, filters });
      onClose();
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  return (
    <Sheet title="Filters" onClose={onClose}>
      <h3>Show me</h3>
      <Choice label="Show me" options={SHOW_OPTIONS} value={filters.showMe} columns={2} onChange={(showMe) => set({ showMe: showMe as FilterValues["showMe"] })} />
      <h3>Who can see me</h3>
      <Choice label="Who can see me" options={SHOW_OPTIONS} value={filters.showMeTo} columns={2} onChange={(showMeTo) => set({ showMeTo: showMeTo as FilterValues["showMeTo"] })} />
      <p className="small muted">Filters work both ways. If you can't see them, they can't see you.</p>
      <h3>Languages</h3>
      <div className={`${styles.chips} ${styles.picked}`}>
        {filters.languages.map((code) => (
          <Chip key={code} selected onClick={() => set({ languages: filters.languages.filter((other) => other !== code) })}>
            {languageName(code)}
            <X size={14} aria-label="remove" />
          </Chip>
        ))}
      </div>
      <Combo
        label="Add a language"
        options={languages.filter((l) => !filters.languages.includes(l.key))}
        onPick={(code) => set({ languages: [...filters.languages, code] })}
      />
      <h3>{topicTitle}</h3>
      <div className={styles.chips} role="group" aria-label={topicTitle}>
        {TOPICS.map((topic) => {
          const selected = filters.topics.includes(topic.key);
          return (
            <Chip
              key={topic.key}
              selected={selected}
              onClick={() => set({ topics: selected ? filters.topics.filter((t) => t !== topic.key) : [...filters.topics, topic.key] })}
            >
              <TopicIcon topic={topic.key} />
              {topic.label}
            </Chip>
          );
        })}
      </div>
      <SheetEnd>
        {error && <p className="error" role="alert">{error}</p>}
        <Button onClick={apply}>Apply</Button>
      </SheetEnd>
    </Sheet>
  );
}
