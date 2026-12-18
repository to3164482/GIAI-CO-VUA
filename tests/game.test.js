import { test, expect, vi } from "vitest";
test("Vercel bridge preserves default tournament limits", async () => {
  const key = "a".repeat(40);
  vi.stubEnv("BRIDGE_SECRET", key);
  vi.stubEnv("CONVEX_SITE_URL", "https://demo.convex.site");
  vi.stubEnv("ADMIN_EMAIL", "test@example.com");
  vi.stubEnv("ADMIN_PASSWORD", "sample-only-not-production");
  vi.resetModules();
  const { default: handler } = await import("../api/tournament.js");

  vi.stubGlobal("fetch", async (_url, init) => {
    const body = JSON.parse(init.body);
    if (body.op === "limit") return new Response(JSON.stringify({ data: true }), { status: 200 });
    if (body.op === "config") {
      return new Response(JSON.stringify({ data: {
        max_players: 1500,
        virtual_registered: 479,
        registration_open: false,
      } }), { status: 200 });
    }
    if (body.op === "register") return new Response(JSON.stringify({ error: "closed" }), { status: 200 });
    return new Response(JSON.stringify({ error: "forbidden" }), { status: 403 });
  });

  let cookie = "";
  const run = async (op, p = {}, ip = "local") => {
    const req = {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-real-ip": ip,
        cookie,
      },
      body: { op, p },
    };
    const res = {
      setHeader(name, value) {
        if (name === "Set-Cookie") cookie = value.split(";")[0];
      },
      status() {
        return this;
      },
      json(value) {
        return value;
      },
    };
    return handler(req, res);
  };

  const defaults = (await run("config")).data;
  expect(defaults.max_players).toBe(1500);
  expect(defaults.virtual_registered).toBe(479);
  expect(defaults.max_players - defaults.virtual_registered).toBe(1021);
  expect(defaults.registration_open).toBe(false);
  expect(defaults).not.toHaveProperty("start_at");
  expect(defaults).not.toHaveProperty("end_at");
  expect((await run("list")).error).toBeTruthy();

  const child = {
    full_name: "Test A",
    gender: "Nữ",
    dob: "2018-01-01",
    section: "Bảng Phong trào",
    board_group: "N1",
    grade: "Lớp 1",
    province: "HN",
    school: "Test",
  };
  const batch = {
    children: [child],
    parent_name: "Test",
    parent_phone: "0900000000",
    agreed: true,
  };
  expect(await run("register", batch)).toEqual({ error: "closed" });
});
