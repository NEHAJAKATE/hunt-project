import type { ReactNode } from "react";

// Protected project pages wait for client-side session hydration before showing content.
export const instant = false;

export default function ProjectsLayout({ children }: { children: ReactNode }) {
  return children;
}
