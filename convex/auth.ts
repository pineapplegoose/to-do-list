import { mutation, query } from "./_generated/server"
import { v } from "convex/values"

// Create or get user
export const upsertUser = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
  },
  async handler(ctx, args) {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .first()

    if (existing) {
      return existing
    }

    const userId = await ctx.db.insert("users", {
      clerkId: args.clerkId,
      email: args.email,
      name: args.name,
      theme: "light",
      createdAt: Date.now(),
    })

    return await ctx.db.get(userId)
  },
})

// Update user theme
export const updateUserTheme = mutation({
  args: {
    userId: v.id("users"),
    theme: v.union(v.literal("light"), v.literal("dark")),
  },
  async handler(ctx, args) {
    await ctx.db.patch(args.userId, {
      theme: args.theme,
    })

    return await ctx.db.get(args.userId)
  },
})

// Get user by clerk ID
export const getUserByClerkId = query({
  args: {
    clerkId: v.string(),
  },
  async handler(ctx, args) {
    return await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .first()
  },
})
