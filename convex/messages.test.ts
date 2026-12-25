import { expect, test } from "vitest";
import { api } from "./_generated/api";
import { addMatch, addPerson, agree, newTest } from "./test.helpers";

test("nobody writes before a mission, from outside, or after the match closes", async () => {
  const t = newTest();
  const match = await addMatch(t);
  const { matchId } = match;
  const stranger = await addPerson(t);
  const send = (token: string, text = "hi") => t.mutation(api.messages.send, { token, matchId, text });

  await expect(send(match.newcomer.token)).rejects.toThrow("CHAT_LOCKED");
  await agree(t, match);
  await expect(send(stranger.token)).rejects.toThrow("NOT_FOUND");
  expect(await t.query(api.messages.list, { token: stranger.token, matchId })).toBeNull();
  await expect(send(match.newcomer.token, "a".repeat(501))).rejects.toThrow("INVALID_INPUT");

  await send(match.newcomer.token, "Today?");
  const seen = await t.query(api.messages.list, { token: match.local.token, matchId });
  expect(seen).toMatchObject([{ text: "Today?", mine: false }]);
  const [row] = (await t.query(api.matches.list, { token: match.newcomer.token }))!;
  expect(row.lastMessage).toEqual({ text: "Today?", mine: true });

  await t.mutation(api.matches.unmatch, { token: match.local.token, matchId });
  await expect(send(match.newcomer.token)).rejects.toThrow("NOT_FOUND");
  expect(await t.query(api.messages.list, { token: match.newcomer.token, matchId })).toBeNull();
});
