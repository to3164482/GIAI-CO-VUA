import { internalMutationGeneric } from "convex/server";
import { v } from "convex/values";

const DEFAULT_CONFIG = {
  name: "GIẢI CỜ VUA HỌC SINH 2026–2027",
  max_players: 1500,
  virtual_registered: 479,
  registration_open: false,
  closing_date: "",
  groups: [
    { code: "N1", label: "Lớp 1", min_grade: 1, max_grade: 1 },
    { code: "N2", label: "Lớp 2", min_grade: 2, max_grade: 2 },
    { code: "N3", label: "Lớp 3", min_grade: 3, max_grade: 3 },
    { code: "N4", label: "Lớp 4", min_grade: 4, max_grade: 4 },
    { code: "N5", label: "Lớp 5", min_grade: 5, max_grade: 5 },
  ],
  rules: "Điều lệ giải đấu sẽ được Ban Tổ chức cập nhật.",
  contact_name: "Ban Tổ chức Giải Cờ vua Học sinh",
  contact_phone: "",
  contact_email: "",
};

export const run = internalMutationGeneric({
  args: {
    op: v.string(),
    p: v.optional(v.any()),
    ip: v.optional(v.string()),
    admin: v.optional(v.boolean()),
  },
  handler: async (ctx, { op, p = {}, ip = "", admin = false }) => {
    const setting = await ctx.db.query("settings").first();
    const config = setting?.config
      ? { ...DEFAULT_CONFIG, ...setting.config }
      : DEFAULT_CONFIG;

    if (op === "config") return { data: config };

    if (op === "limit") {
      const key = `${ip}:${p.kind || "general"}`;
      const now = Date.now();
      const existing = await ctx.db
        .query("limits")
        .withIndex("key", (query) => query.eq("key", key))
        .first();
      if (existing && existing.until > now) {
        if (existing.count >= (p.kind === "login" ? 8 : 40)) return { error: "rate-limit" };
        await ctx.db.patch(existing._id, { count: existing.count + 1 });
      } else if (existing) {
        await ctx.db.patch(existing._id, { count: 1, until: now + 600000 });
      } else {
        await ctx.db.insert("limits", { key, count: 1, until: now + 600000 });
      }
      return { data: true };
    }

    if (op === "roster") {
      const limit = Math.min(Math.max(Number(p.limit) || 50, 1), 500);
      const offset = Math.max(Number(p.offset) || 0, 0);
      const rows = await ctx.db.query("players").order("desc").collect();
      const filtered = p.board_group
        ? rows.filter((row) => row.board === p.board_group)
        : rows;
      return {
        data: filtered.slice(offset, offset + limit).map((row) => ({
          code: row.code,
          full_name: row.data.full_name,
          school: row.data.school,
          section: row.data.section,
          board_group: row.board,
          created_at: row.created_at || 0,
        })),
      };
    }

    if (op === "roster-count") {
      const rows = await ctx.db.query("players").collect();
      return { data: rows.length };
    }

    if (op === "lookup") {
      const code = String(p.code || "").trim().toUpperCase();
      const phone = String(p.phone || "").trim();
      const row = await ctx.db
        .query("players")
        .withIndex("code", (query) => query.eq("code", code))
        .first();
      if (!row || row.phone !== phone) return { data: null };
      return {
        data: {
          id: row._id,
          code: row.code,
          ...row.data,
          status: row.status || "pending",
          admin_notes: row.admin_notes || "",
          created_at: row.created_at || 0,
          dob: row.dob,
          board_group: row.board,
        },
      };
    }

    if (op === "duplicate") {
      const phone = String(p.phone || "").trim();
      const dob = String(p.dob || "").trim();
      const row = await ctx.db
        .query("players")
        .withIndex("duplicate", (query) => query.eq("phone", phone).eq("dob", dob))
        .first();
      return { data: Boolean(row) };
    }

    if (op === "register") {
      if (!config.registration_open) return { error: "closed" };
      const children = Array.isArray(p.children) ? p.children : [];
      if (children.length < 1 || children.length > 5) return { error: "invalid-batch" };

      const players = await ctx.db.query("players").collect();
      if (players.length + config.virtual_registered + children.length > config.max_players)
        return { error: "capacity" };

      const network = await ctx.db
        .query("networks")
        .withIndex("hash", (query) => query.eq("hash", ip))
        .first();
      if (network) return { error: "ip-used" };
      await ctx.db.insert("networks", { hash: ip });

      const registrations = [];
      const now = Date.now();
      for (let index = 0; index < children.length; index++) {
        const child = children[index];
        const code = Array.isArray(p.codes) && p.codes[index]
          ? p.codes[index]
          : `CV-${Date.now().toString(36).slice(-8).toUpperCase()}${index}`;
        await ctx.db.insert("players", {
          code,
          phone: String(p.parent_phone || ""),
          dob: String(child.dob || ""),
          board: String(child.board_group || ""),
          status: "pending",
          admin_notes: "",
          created_at: now,
          data: {
            ...child,
            parent_name: p.parent_name || "",
            parent_phone: p.parent_phone || "",
          },
        });
        registrations.push({ code, name: child.full_name || "" });
      }
      return { data: registrations };
    }

    if (!admin) return { error: "forbidden" };

    if (op === "list") {
      const rows = await ctx.db.query("players").order("desc").collect();
      return {
        data: rows.map((row) => ({
          id: row._id,
          code: row.code,
          ...row.data,
          status: row.status || "pending",
          admin_notes: row.admin_notes || "",
          created_at: row.created_at || 0,
          dob: row.dob,
          board_group: row.board,
          parent_phone: row.phone,
        })),
      };
    }

    if (op === "update") {
      const row = await ctx.db.get(p.id);
      if (!row) return { error: "not-found" };
      const patch = p.patch || {};
      await ctx.db.patch(row._id, {
        phone: patch.parent_phone ?? row.phone,
        dob: patch.dob ?? row.dob,
        board: patch.board_group ?? row.board,
        status: patch.status ?? row.status,
        admin_notes: patch.admin_notes ?? row.admin_notes,
        data: { ...row.data, ...patch },
      });
      return { data: true };
    }

    if (op === "delete") {
      const row = await ctx.db.get(p.id);
      if (!row) return { error: "not-found" };
      await ctx.db.delete(row._id);
      return { data: true };
    }

    if (op === "update-config") {
      const next = { ...config, ...p.patch };
      if (setting) await ctx.db.patch(setting._id, { config: next, count: next.virtual_registered || 479 });
      else await ctx.db.insert("settings", { config: next, count: next.virtual_registered || 479 });
      return { data: true };
    }

    return { error: "unknown-op" };
  },
});
