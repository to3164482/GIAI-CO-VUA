import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";

const url = process.env.CONVEX_SITE_URL || "https://effervescent-egret-70.convex.site";
const key = process.env.BRIDGE_SECRET || "";
const email = process.env.ADMIN_EMAIL || "";
const password = process.env.ADMIN_PASSWORD || "";

function sign(value) {
  return createHmac("sha256", key).update(value).digest("hex");
}

function equal(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && timingSafeEqual(a, b);
}

export default async function handler(req, res) {
  const send = (body, status = 200) => {
    if (typeof res.status === "function") res.status(status);
    return typeof res.json === "function" ? res.json(body) : body;
  };
  const bad = (status, error = "bad-request") => send({ error }, status);
  const cookie = (value, seconds) => {
    if (typeof res.setHeader !== "function") return;
    res.setHeader(
      "Set-Cookie",
      `tournament_admin=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${seconds}`,
    );
  };

  try {
    if (!url || key.length < 32) return bad(500, "bridge-not-configured");
    const body = req.body || {};
    const op = String(body.op || "");
    const p = body.p && typeof body.p === "object" ? body.p : {};
    if (JSON.stringify(p).length > 40000) return bad(413);

    let admin = false;
    const rawCookies = req.headers?.cookie || "";
    const match = rawCookies.match(/(?:^|;\s*)tournament_admin=([^;]+)/);
    if (match) {
      try {
        const decoded = decodeURIComponent(match[1]);
        const [untilText, signature] = decoded.split(".", 2);
        const until = Number(untilText);
        if (
          until > Date.now() &&
          equal(signature, sign(`session:${until}:${email}:${password}`))
        ) {
          admin = true;
        }
      } catch {
        admin = false;
      }
    }

    if (op === "session") return send({ data: admin });
    if (op === "logout") {
      cookie("", 0);
      return send({ data: true });
    }

    const address =
      req.headers["x-vercel-forwarded-for"] ||
      req.headers["x-real-ip"] ||
      req.socket?.remoteAddress ||
      "unknown";
    const ip = sign(`ip:${address}`);

    const call = async (convexOp, payload) => {
      const response = await fetch(`${url.replace(/\/$/, "")}/tournament`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({ op: convexOp, p: payload, ip, admin }),
      });
      if (!response.ok) throw new Error("backend");
      return response.json();
    };

    if (["login", "lookup", "duplicate", "register"].includes(op)) {
      const limit = await call("limit", { kind: op });
      if (!limit.data) return bad(429, "rate-limit");
    }

    if (op === "login") {
      if (!equal(p.email, email) || !equal(p.password, password)) return bad(401);
      const until = Date.now() + 8 * 3600000;
      cookie(`${until}.${sign(`session:${until}:${email}:${password}`)}`, 28800);
      return send({ data: true });
    }

    const publicOps = ["config", "roster", "roster-count", "lookup", "duplicate", "register"];
    const adminOps = ["update", "delete", "update-config", "list"];
    if (!publicOps.includes(op) && !(admin && adminOps.includes(op))) return bad(403);

    if (op === "register") {
      p.codes = Array.from(
        { length: 5 },
        () => `CV-${randomBytes(8).toString("hex").toUpperCase()}`,
      );
    }

    const result = await call(op, p);
    return send(result, result.error ? 400 : 200);
  } catch {
    return bad(502, "backend");
  }
}
