/** Names one send, so that a second tap or a retry does it once. Works on a plain http address too. */
export const newRequestId = () => [...crypto.getRandomValues(new Uint8Array(16))].map((byte) => byte.toString(16).padStart(2, "0")).join("");
