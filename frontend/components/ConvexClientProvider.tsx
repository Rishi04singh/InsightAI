"use client";

import { ReactNode } from "react";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { ConvexHttpClient } from "convex/browser";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL || "https://incredible-mouse-897.convex.cloud";
const convex = new ConvexHttpClient(convexUrl);

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export { convex };
