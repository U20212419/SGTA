import ExposicionesJuradoPage from "@/features/jurado/views/vista-exposiciones/exposiciones-proyecto-page";

interface PageProps {
  params: Promise<{ id: string }>;
}

const Page = async ({ params }: PageProps) => {
  const resolvedParams = await params;
  return <ExposicionesJuradoPage params={resolvedParams.id} />;
};

export default Page;
