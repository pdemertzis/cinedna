import { expect, it, vi } from "vitest";

const postToAll = vi.fn();
vi.mock("@/lib/social", () => ({ DNA_ORDER: ["d"], postToAll }));
vi.mock("@/lib/rateLimit", () => ({ rateLimit: async () => ({ success: true }) }));

it("publishes nothing while social posting is switched off", async () => {
  vi.stubEnv("CRON_SECRET", "s");
  vi.stubEnv("ADMIN_SECRET", "a");
  const { GET } = await import("@/app/api/cron/weekly/route");
  const { POST } = await import("@/app/api/social/post/route");

  await GET(new Request("http://test", { headers: { Authorization: "Bearer s" } }));
  await POST(
    new Request("http://test", {
      method: "POST",
      body: JSON.stringify({ secret: "a", dnaKey: "d", dnaName: "x" }),
    }),
  );
  expect(postToAll).not.toHaveBeenCalled();
});
