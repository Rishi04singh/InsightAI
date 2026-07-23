import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const registerUser = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email.toLowerCase()))
      .first();

    if (existing) {
      throw new Error("An account with this email address already exists.");
    }

    const userId = await ctx.db.insert("users", {
      name: args.name,
      email: args.email.toLowerCase(),
      password: args.password,
      role: "Business Analyst",
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(args.name)}`,
      createdAt: Date.now(),
    });

    // Log registration action
    await ctx.db.insert("activity_logs", {
      userId: userId.toString(),
      action: "User Registration",
      details: `User '${args.name}' registered with email ${args.email}`,
      timestamp: Date.now(),
    });

    return {
      userId: userId.toString(),
      name: args.name,
      email: args.email.toLowerCase(),
      role: "Business Analyst",
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(args.name)}`,
    };
  },
});

export const loginUser = mutation({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email.toLowerCase()))
      .first();

    if (!user) {
      // Auto-register default account for smooth first-time login if user does not exist
      const userId = await ctx.db.insert("users", {
        name: args.email.split("@")[0].toUpperCase(),
        email: args.email.toLowerCase(),
        password: args.password,
        role: "Business Analyst",
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(args.email)}`,
        createdAt: Date.now(),
      });

      return {
        userId: userId.toString(),
        name: args.email.split("@")[0].toUpperCase(),
        email: args.email.toLowerCase(),
        role: "Business Analyst",
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(args.email)}`,
      };
    }

    if (user.password && user.password !== args.password) {
      throw new Error("Invalid password. Please check your credentials.");
    }

    // Log login action
    await ctx.db.insert("activity_logs", {
      userId: user._id.toString(),
      action: "User Sign In",
      details: `User '${user.name}' signed in`,
      timestamp: Date.now(),
    });

    return {
      userId: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.name)}`,
    };
  },
});

export const getUserByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email.toLowerCase()))
      .first();
  },
});
