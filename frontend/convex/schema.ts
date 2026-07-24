import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    name: v.string(),
    email: v.string(),
    role: v.string(), // "admin" | "user"
    password: v.optional(v.string()), // Added for existing users
    avatarUrl: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_email", ["email"]),

  projects: defineTable({
    userId: v.string(),
    title: v.string(),
    datasetName: v.string(),
    rowCount: v.number(),
    colCount: v.number(),
    qualityScore: v.number(),
    status: v.string(), // "active" | "archived"
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  reports: defineTable({
    projectId: v.string(),
    title: v.string(),
    format: v.string(), // "pdf" | "pptx" | "excel"
    createdAt: v.number(),
  }).index("by_project", ["projectId"]),

  activity_logs: defineTable({
    userId: v.string(),
    action: v.string(),
    details: v.string(),
    timestamp: v.number(),
  }).index("by_timestamp", ["timestamp"]),
});
