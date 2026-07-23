import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const listProjects = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("projects")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .take(20);
  },
});

export const createProject = mutation({
  args: {
    userId: v.string(),
    title: v.string(),
    datasetName: v.string(),
    rowCount: v.number(),
    colCount: v.number(),
    qualityScore: v.number(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const projectId = await ctx.db.insert("projects", {
      ...args,
      status: "active",
      createdAt: now,
      updatedAt: now,
    });
    
    // Log activity
    await ctx.db.insert("activity_logs", {
      userId: args.userId,
      action: "Created Project",
      details: `Project '${args.title}' created with dataset '${args.datasetName}'.`,
      timestamp: now,
    });

    return projectId;
  },
});

export const deleteProject = mutation({
  args: { id: v.id("projects") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});

export const listLogs = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("activity_logs")
      .order("desc")
      .take(50);
  },
});

export const logActivity = mutation({
  args: {
    userId: v.string(),
    action: v.string(),
    details: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("activity_logs", {
      ...args,
      timestamp: Date.now(),
    });
  },
});

