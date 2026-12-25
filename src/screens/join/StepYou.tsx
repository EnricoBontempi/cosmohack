import { X } from "lucide-react";
import { GENDERS, LANGUAGES } from "../../../shared/catalog";
import { COUNTRIES } from "../../../shared/countries";
import { flag } from "../../../shared/format";
import { NICKNAME_MAX } from "../../../shared/limits";
import { Choice } from "../../components/Choice";
import { Chip } from "../../components/Chip";
import { Combo } from "../../components/Combo";
import { Field } from "../../components/Field";
import { countryName, languageName } from "../../lib/names";
import { youError, type YouDraft } from "./draft";
import styles from "./StepYou.module.css";

const countries = COUNTRIES.map((code) => ({ key: code, label: `${countryName(code)} ${flag(code)}` })).sort((a, b) => a.label.localeCompare(b.label));
const languages = LANGUAGES.map((code) => ({ key: code, label: languageName(code) })).sort((a, b) => a.label.localeCompare(b.label));

type Props = { value: YouDraft; onChange: (value: YouDraft) => void; askAge?: boolean };

export function StepYou({ value, onChange, askAge = true }: Props) {
  const set = (changes: Partial<YouDraft>) => onChange({ ...value, ...changes });
  const wrong = youError(value);

  return (
    <>
      <h2>Who are you?</h2>
      <Field label="Nickname" error={value.nickname !== "" && wrong === "nickname"}>
        <input value={value.nickname} maxLength={NICKNAME_MAX} autoComplete="nickname" onChange={(event) => set({ nickname: event.target.value })} />
      </Field>
      {askAge && (
        <label className={styles.check}>
          <input type="checkbox" checked={value.adult} onChange={(event) => set({ adult: event.target.checked })} />
          I'm 18 or older
        </label>
      )}
      <h3>Gender</h3>
      <Choice label="Gender" options={GENDERS} value={value.gender} onChange={(gender) => set({ gender })} columns={2} />
      <h2>Where are you from?</h2>
      <Combo label="Country" options={countries} selected={value.homeCountry} onPick={(homeCountry) => set({ homeCountry })} />
      <Field label="City">
        <input value={value.homeCity} maxLength={40} onChange={(event) => set({ homeCity: event.target.value })} />
      </Field>
      <Field label="Home university (optional)">
        <input value={value.homeUniversity} maxLength={80} onChange={(event) => set({ homeUniversity: event.target.value })} />
      </Field>
      <h2>What do you speak?</h2>
      <div className={styles.languages} role="group" aria-label="Languages you speak">
        {value.languages.map((code) => (
          <Chip key={code} selected onClick={() => set({ languages: value.languages.filter((other) => other !== code) })}>
            {languageName(code)}
            <X size={14} aria-label="remove" />
          </Chip>
        ))}
      </div>
      {value.languages.length < 8 && (
        <Combo
          label="Add a language you speak"
          options={languages.filter((l) => !value.languages.includes(l.key))}
          onPick={(code) => set({ languages: [...value.languages, code] })}
        />
      )}
    </>
  );
}
