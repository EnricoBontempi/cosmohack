import type { SourceId } from "./types.ts";

export type Source = { name: string; sample: boolean; hosts: readonly string[] };

/** The samples are made up. A real source lists the only hosts its links and pictures may point to. */
export const SOURCES: Record<SourceId, Source> = {
  "sample-a": { name: "Sample source A", sample: true, hosts: [] },
  "sample-b": { name: "Sample source B", sample: true, hosts: [] },
  milanhousing: { name: "Milan Housing", sample: false, hosts: ["milanhousing.it"] },
  milanolocare: { name: "milanolocare", sample: false, hosts: ["www.milanolocare.it"] },
};

export const samplePath = (source: SourceId, externalId: string) => `/housing/sample/${source}/${encodeURIComponent(externalId)}`;

/** HTTPS on an approved host, without credentials, and never just its home page. */
function isOnSource(url: string, hosts: readonly string[]): boolean {
  if (!URL.canParse(url)) return false;
  const { protocol, hostname, username, password, pathname } = new URL(url);
  return protocol === "https:" && hosts.includes(hostname) && !username && !password && pathname !== "/";
}

/** The link to one listing: our own page for a sample, the source's own page otherwise. */
export function isListingUrl(url: string, source: Source, sourceId: SourceId, externalId: string): boolean {
  return source.sample ? url === samplePath(sourceId, externalId) : isOnSource(url, source.hosts);
}

/** A sample uses our drawings; a real listing only shows pictures served by its source. */
export const isPhotoUrl = (path: string, source: Source) => source.sample || isOnSource(path, source.hosts);
