"use client";

import { ReactNode } from "react";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { ConvexHttpClient } from "convex/browser";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL || "https://incredible-mouse-897.convex.cloud";

// For use with useQuery, useMutation etc. in React components
const convexReact = new ConvexReactClient(convexUrl);

// For use in non-React files
const convexHttp = new ConvexHttpClient(convexUrl);

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  return <ConvexProvider client={convexReact}>{children}</ConvexProvider>;
}

export { convexHttp as convex };
