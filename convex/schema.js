import {
  defineSchema,
  defineTable
} from "convex/server";

import { v } from "convex/values";

export default defineSchema({

  settings: defineTable({
    config: v.any(),
    count: v.number()
  }),

  players: defineTable({
    code: v.string(),
    phone: v.string(),
    dob: v.string(),
    board: v.string(),
    status: v.optional(v.string()),
    admin_notes: v.optional(v.string()),
    created_at: v.optional(v.number()),
    data: v.any(),
  })
    .index("code", ["code"])
    .index("duplicate", ["phone", "dob"])
    .index("board", ["board"]),

  networks: defineTable({
    hash: v.string()
  })
    .index("hash", ["hash"]),

  limits: defineTable({
    key: v.string(),
    until: v.number(),
    count: v.number()
  })
    .index("key", ["key"])
    .index("expiry", ["until"]),

});