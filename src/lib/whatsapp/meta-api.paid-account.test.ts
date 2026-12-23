import { afterEach, describe, expect, it, vi } from "vitest";
import { sendTextMessage } from "./meta-api";

// Meta refuses some Embedded Signup sends with "(#10) Viewer cannot access
// the provided Paid Message Account <id>" until the request names the
// Messaging account explicitly. The sender retries once with the WABA id.

const paidAccountError = () =>
  new Response(
    JSON.stringify({
      error: {
        message: "(#10) Viewer cannot access the provided Paid Message Account 2081885679881345",
        code: 10,
        type: "OAuthException",
      },
    }),
    { status: 400 },
  );
const ok = () =>
  new Response(JSON.stringify({ messages: [{ id: "wamid.OK" }] }), { status: 200 });

const ARGS = {
  phoneNumberId: "pn-1",
  accessToken: "tok",
  to: "918610318934",
  text: "hi",
};

function bodies(fetchMock: ReturnType<typeof vi.fn>) {
  return fetchMock.mock.calls.map(([, init]) => JSON.parse((init as RequestInit).body as string));
}

describe("sendTextMessage — Paid Message Account retry", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("sends without messaging_account_id when Meta accepts the first try", async () => {
    const f = vi.fn().mockResolvedValueOnce(ok());
    vi.stubGlobal("fetch", f);
    await expect(sendTextMessage({ ...ARGS, messagingAccountId: "waba-1" })).resolves.toEqual({
      messageId: "wamid.OK",
    });
    expect(f).toHaveBeenCalledTimes(1);
    expect(bodies(f)[0]).not.toHaveProperty("messaging_account_id");
  });

  it("retries once naming the WABA as messaging_account_id", async () => {
    const f = vi.fn().mockResolvedValueOnce(paidAccountError()).mockResolvedValueOnce(ok());
    vi.stubGlobal("fetch", f);
    await expect(sendTextMessage({ ...ARGS, messagingAccountId: "waba-1" })).resolves.toEqual({
      messageId: "wamid.OK",
    });
    expect(f).toHaveBeenCalledTimes(2);
    expect(bodies(f)[1]).toMatchObject({ messaging_account_id: "waba-1", text: { body: "hi" } });
  });

  it("does not retry without a known WABA id", async () => {
    const f = vi.fn().mockResolvedValueOnce(paidAccountError());
    vi.stubGlobal("fetch", f);
    await expect(sendTextMessage(ARGS)).rejects.toThrow(/Paid Message Account/);
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("does not retry other errors", async () => {
    const f = vi.fn().mockResolvedValueOnce(
      new Response(JSON.stringify({ error: { message: "(#131047) Re-engagement message", code: 131047 } }), {
        status: 400,
      }),
    );
    vi.stubGlobal("fetch", f);
    await expect(sendTextMessage({ ...ARGS, messagingAccountId: "waba-1" })).rejects.toThrow(/131047/);
    expect(f).toHaveBeenCalledTimes(1);
  });
});
