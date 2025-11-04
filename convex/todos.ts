import { mutation, query } from "./_generated/server"
import { v } from "convex/values"

// Get all todos for a user
export const getTodos = query({
  args: {
    userId: v.string(),
    filter: v.optional(
      v.union(v.literal("all"), v.literal("active"), v.literal("completed"))
    ),
  },
  async handler(ctx, args) {
    const todos = await ctx.db
      .query("todos")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect()

    if (!args.filter || args.filter === "all") {
      return todos.sort((a, b) => b.createdAt - a.createdAt)
    }

    const filtered = todos.filter((todo) => {
      if (args.filter === "active") return !todo.completed
      if (args.filter === "completed") return todo.completed
      return true
    })

    return filtered.sort((a, b) => b.createdAt - a.createdAt)
  },
})

// Create a new todo
export const createTodo = mutation({
  args: {
    userId: v.string(),
    text: v.string(),
    priority: v.optional(
      v.union(v.literal("low"), v.literal("medium"), v.literal("high"))
    ),
    dueDate: v.optional(v.string()),
  },
  async handler(ctx, args) {
    const todoId = await ctx.db.insert("todos", {
      userId: args.userId,
      text: args.text,
      completed: false,
      priority: args.priority || "medium",
      dueDate: args.dueDate,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    })

    return await ctx.db.get(todoId)
  },
})

// Update a todo
export const updateTodo = mutation({
  args: {
    todoId: v.id("todos"),
    text: v.optional(v.string()),
    completed: v.optional(v.boolean()),
    priority: v.optional(
      v.union(v.literal("low"), v.literal("medium"), v.literal("high"))
    ),
    dueDate: v.optional(v.string()),
  },
  async handler(ctx, args) {
    const { todoId, ...updates } = args

    await ctx.db.patch(todoId, {
      ...updates,
      updatedAt: Date.now(),
    })

    return await ctx.db.get(todoId)
  },
})

// Delete a todo
export const deleteTodo = mutation({
  args: {
    todoId: v.id("todos"),
  },
  async handler(ctx, args) {
    await ctx.db.delete(args.todoId)
    return { success: true }
  },
})

// Toggle todo completion
export const toggleTodo = mutation({
  args: {
    todoId: v.id("todos"),
  },
  async handler(ctx, args) {
    const todo = await ctx.db.get(args.todoId)
    if (!todo) throw new Error("Todo not found")

    await ctx.db.patch(args.todoId, {
      completed: !todo.completed,
      updatedAt: Date.now(),
    })

    return await ctx.db.get(args.todoId)
  },
})

// Get todo statistics
export const getTodoStats = query({
  args: {
    userId: v.string(),
  },
  async handler(ctx, args) {
    const todos = await ctx.db
      .query("todos")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect()

    return {
      total: todos.length,
      completed: todos.filter((t) => t.completed).length,
      active: todos.filter((t) => !t.completed).length,
      high: todos.filter((t) => t.priority === "high").length,
    }
  },
})

// Delete all completed todos
export const deleteCompleted = mutation({
  args: {
    userId: v.string(),
  },
  async handler(ctx, args) {
    const todos = await ctx.db
      .query("todos")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect()

    const completed = todos.filter((t) => t.completed)
    for (const todo of completed) {
      await ctx.db.delete(todo._id)
    }

    return { deletedCount: completed.length }
  },
})
