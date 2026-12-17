import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

function request(question: string) {
  return payload({ action: "check", question });
}
function payload(data: object) {
  return new Request("http://localhost/api/room", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(data),
  });
}

describe("Local room", () => {
  beforeEach(() => {
    vi.stubEnv("APP_ENV", "development");
    vi.stubEnv("RUNTIME_ADAPTER", "local");
    vi.stubEnv("ALLOW_LOCAL_RUNTIME_ADAPTER", "true");
    vi.stubEnv("STARGUIDANCE_ROOM_PREVIEW", "true");
    vi.stubEnv("SITE_ID", undefined);
    vi.stubEnv("SITE_NAME", undefined);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });
  it("keeps birth data and the question out of the committed shuffle", async () => {
    const prepare = { action: "prepare" };
    expect((await POST(payload({ ...prepare, birth: "1990-01-01" }))).status).toBe(400);
    const deck = await (await POST(payload(prepare))).json();
    expect(Object.keys(deck).sort()).toEqual(["commitment", "id"]);
    const deal = { ...deck, action: "deal", nonce: "A".repeat(43), cut: 33 };
    expect((await POST(payload({ ...deal, question: "Will they text?" }))).status).toBe(400);
    expect((await POST(payload({ ...deal, cut: 78 }))).status).toBe(400);
    const initial = await (await POST(payload(deal))).json();
    expect(initial.cards).toHaveLength(9);
    expect(await (await POST(payload({ ...deal, cut: 63 }))).json()).toEqual(initial);
  });
  it.each([
    ["SITE_ID", "hosted"],
    ["APP_ENV", "production"],
    ["STARGUIDANCE_ROOM_PREVIEW", "false"],
    ["RUNTIME_ADAPTER", "supabase"],
  ])("returns 404 if %s blocks preview", async (variable, value) => {
    vi.stubEnv(variable, value);
    expect((await POST(request("Should I change roles?"))).status).toBe(404);
  });
  it("checks guest questions before answering them", async () => {
    expect(await (await POST(request("Should I change roles?"))).json()).toEqual({ message: "" });
    expect((await (await POST(request("Will I win the lottery?"))).json()).message).toContain(
      "qualified adviser",
    );
  });
});
