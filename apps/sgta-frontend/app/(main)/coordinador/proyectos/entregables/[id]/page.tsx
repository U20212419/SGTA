import RevisionProyectoPage from "@/features/temas/views/revision-proyecto-page";

interface PageProps {
  params: Promise<{ id: string }>;
}

const Page = async ({ params }: PageProps) => {
  const resolvedParams = await params;
  return <RevisionProyectoPage params={resolvedParams.id} />;
};

export default Page;
