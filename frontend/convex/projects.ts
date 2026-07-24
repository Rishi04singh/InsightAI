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
export const getSystemStats = query({
  args: {},
  handler: async (ctx) => {
    const projects = await ctx.db.query("projects").collect();
    const logs = await ctx.db.query("activity_logs").collect();
    
    // Calculate unique users across projects and logs
    const uniqueUsers = new Set<string>();
    projects.forEach(p => uniqueUsers.add(p.userId));
    logs.forEach(l => uniqueUsers.add(l.userId));

    // Ensure we count "user_demo" and real emails correctly, fallback to at least 1 user if empty
    const totalUsers = Math.max(uniqueUsers.size, 1);

    return {
      totalUsers,
      totalDatasets: projects.length,
      totalRequests: logs.length,
      isOnline: true
    };
  },
});

export const getSystemUsers = query({
  args: {},
  handler: async (ctx) => {
    const projects = await ctx.db.query("projects").collect();
    
    // Group projects by userId
    const userMap: Record<string, number> = {};
    projects.forEach(p => {
      userMap[p.userId] = (userMap[p.userId] || 0) + 1;
    });

    // If empty, return a dummy user so the table isn't entirely blank
    if (Object.keys(userMap).length === 0) {
      return [{
        name: "Admin User",
        email: "admin@insightai.io",
        role: "Admin",
        datasets: 0,
        status: "Active"
      }];
    }

    return Object.entries(userMap).map(([userId, count]) => {
      const isEmail = userId.includes("@");
      const name = isEmail ? userId.split("@")[0] : userId;
      const email = isEmail ? userId : `${userId}@local.dev`;
      
      return {
        name: name,
        email: email,
        role: name === "user_demo" ? "Demo User" : "Analyst",
        datasets: count,
        status: "Active"
      };
    });
  }
});
