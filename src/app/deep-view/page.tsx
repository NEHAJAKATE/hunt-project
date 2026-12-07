import { redirect } from "next/navigation";

// Deep View now lives only inside a project's workbench.
export default function DeepViewLegacyRoute() {
  redirect("/projects");
}
