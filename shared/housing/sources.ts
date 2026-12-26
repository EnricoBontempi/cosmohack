import type { SourceId } from "./types.ts";

type Source = { name: string; sample: boolean; hosts: readonly string[] };

/** Both are made up. A real source also lists the only hosts its links may point to. */
export const SOURCES: Record<SourceId, Source> = {
  "sample-a": { name: "Sample source A", sample: true, hosts: [] },
  "sample-b": { name: "Sample source B", sample: true, hosts: [] },
};

export const samplePath = (source: SourceId, externalId: string) => `/housing/sample/${source}/${encodeURIComponent(externalId)}`;

/** The link to one listing: our own page for a sample, otherwise HTTPS on an approved host without credentials. */
export function isListingUrl(url: string, source: Source, sourceId: SourceId, externalId: string): boolean {
  if (source.sample) return url === samplePath(sourceId, externalId);
  if (!URL.canParse(url)) return false;
  const { protocol, hostname, username, password, pathname } = new URL(url);
  return protocol === "https:" && source.hosts.includes(hostname) && !username && !password && pathname !== "/";
}
