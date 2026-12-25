import { CODE_LENGTH } from "./limits";

// Letters and digits nobody confuses: no I, L, O or U. 32 of them, so a random byte falls evenly on each.
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

export function makeCode(bytes: Uint8Array): string {
  return Array.from(bytes.slice(0, CODE_LENGTH), (byte) => ALPHABET[byte % ALPHABET.length]).join("");
}

/** What someone typed or heard, as it was written on the other phone. */
export function cleanCode(text: string): string {
  return text.toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
}

/** After the #, so the code never reaches a web server. */
export function stampLink(origin: string, missionId: string, code: string): string {
  return `${origin}/stamp/${missionId}#${code}`;
}

export function readStampLink(text: string): { missionId: string; code: string } | null {
  const found = /\/stamp\/([a-z0-9]+)#([0-9A-Z]+)$/.exec(text);
  return found && found[2].length === CODE_LENGTH ? { missionId: found[1], code: found[2] } : null;
}
