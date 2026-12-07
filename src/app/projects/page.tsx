import { ProjectsClient } from "./ProjectsClient";

// This route performs client-side session hydration before rendering the workspace,
// so it cannot promise an instant-navigation shell in the current app architecture.
export const instant = false;

export default function ProjectsPage() {
  return <ProjectsClient />;
}
