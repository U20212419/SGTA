"use client";

import { SolicitudDetalle } from "@/features/temas/types/solicitudes/entities";
import { getSolicitudTemaDetalle } from "@/features/temas/types/solicitudes/lib";
import DetalleSolicitudesCoordinadorPage from "@/features/temas/views/detalle-solicitudes-coordinador-page";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

const Page: React.FC = () => {
  const params = useParams();
  const idSolicitud = Number(params.idSolicitud);

  const [solicitud, setSolicitud] = useState<SolicitudDetalle | null>(null);
  const [loading, setLoading] = useState(true);

 
  useEffect(() => {
    async function fetchSolicitud(
    ) {
      setLoading(true);
      try {
        const solicitud = await getSolicitudTemaDetalle(idSolicitud);
        setSolicitud(solicitud);
      } catch (error) {
        console.error("Error al buscar la solicitud:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchSolicitud();
  }, [idSolicitud]);


  if (loading) {
    return <div>Cargando solicitud...</div>;
  }

  if (!solicitud) {
    return <div>Error: No se encontró la solicitud.</div>;
  }

  return (
    <DetalleSolicitudesCoordinadorPage
      solicitud={solicitud}
    />
  );
};

export default Page;

