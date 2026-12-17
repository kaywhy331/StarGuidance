import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

function request(question: string) {
  return new Request("http://localhost/api/room", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action: "check", question }),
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
  it.each([
    ["SITE_ID", "hosted"],
    ["APP_ENV", "production"],
    ["STARGUIDANCE_ROOM_PREVIEW", "false"],
    ["RUNTIME_ADAPTER", "supabase"],
  ])("returns 404 if %s blocks preview", async (variable, value) => {
    vi.stubEnv(variable, value);
    expect((await POST(request("Should I change roles?"))).status).toBe(404);
  });
  it("uses the existing preflight before any chart calculation", async () => {
    expect(await (await POST(request("Should I change roles?"))).json()).toEqual({ message: "" });
    expect((await (await POST(request("Will I win the lottery?"))).json()).message).toContain(
      "qualified adviser",
    );
  });
});
