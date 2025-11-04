import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export default defineSchema({
  todos: defineTable({
    userId: v.string(),
    text: v.string(),
    completed: v.boolean(),
    priority: v.union(v.literal("low"), v.literal("medium"), v.literal("high")),
    dueDate: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_created", ["userId", "createdAt"])
    .index("by_completed", ["userId", "completed"]),

  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    theme: v.union(v.literal("light"), v.literal("dark")),
    createdAt: v.number(),
  }).index("by_clerk_id", ["clerkId"]),
})
