const countries = new Intl.DisplayNames(["en"], { type: "region" });
const languages = new Intl.DisplayNames(["en"], { type: "language" });

export const countryName = (code: string) => countries.of(code) ?? code;
export const languageName = (code: string) => languages.of(code) ?? code;
