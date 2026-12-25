import type { Me } from "./session";

/** The link in the QR. In a demo it also invites into the same world, with the other role. */
export function inviteLink(me: Me): string {
  const url = new URL("/", window.location.origin);
  url.searchParams.set("city", me.stay.cityId);
  if (me.worldId) {
    url.searchParams.set("demo", me.worldId);
    url.searchParams.set("role", me.stay.role === "new" ? "local" : "new");
  }
  return url.toString();
}

/** The phone's share panel where there is one, otherwise the clipboard. */
export async function shareLink(url: string): Promise<"shared" | "copied"> {
  if (!navigator.share) {
    await navigator.clipboard.writeText(url);
    return "copied";
  }
  try {
    await navigator.share({ url });
  } catch (failure) {
    // Closing the panel is not an error.
    if ((failure as Error).name !== "AbortError") throw failure;
  }
  return "shared";
}

/** The phone's share panel if it takes files, otherwise a download. */
export async function shareImage(image: Blob, name: string): Promise<void> {
  const file = new File([image], name, { type: image.type });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
    } catch (failure) {
      if ((failure as Error).name !== "AbortError") throw failure;
    }
    return;
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
