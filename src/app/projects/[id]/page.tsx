import { ProjectClient } from "./ProjectClient";

export function generateStaticParams() {
  return [
    { id: "synapse-corp-ai" },
    { id: "brainhunt-core" },
    { id: "spiderbrain-core" },
  ];
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProjectClient projectId={id} />;
}
