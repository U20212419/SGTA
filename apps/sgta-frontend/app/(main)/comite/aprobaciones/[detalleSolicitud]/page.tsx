"use client";

import { buscarTemaPorId, fetchSolicitudInscripcionByTema } from "@/features/temas/types/solicitudes/data";
import { getSolicitudFromTema } from "@/features/temas/types/solicitudes/lib";
import { SolicitudInscripcionTema, Tema } from "@/features/temas/types/temas/entidades";
import DetalleSolicitudesComitePage from "@/features/temas/views/detalle-solicitudes-comite-page";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

const Page: React.FC = () => {
  const params = useParams();
  const idSolicitud = Number(params.detalleSolicitud);
  const [solicitud, setSolicitud] = useState<SolicitudInscripcionTema | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchSolicitud(
    idTema: number,
    setTema: (t: SolicitudInscripcionTema | null) => void,
    setLoading: (l: boolean) => void,
  ) {
    setLoading(true);
    try {
      if (!idTema) return;
      const solicitud = await fetchSolicitudInscripcionByTema(idTema);
      const solicitudTemplate = getSolicitudFromTema(tema, 0);
      if (!solicitud){
        throw new Error("No inscription request found.");
      }
      setTema(tema);
      setSolicitud(solicitudTemplate);
    } catch (error) {
      console.error("Error al buscar la solicitud:", error);
      setTema(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchSolicitud(idSolicitud, setTema, setLoading);
  }, [idSolicitud]);

  if (loading) {
    return <div>Cargando solicitud...</div>;
  }

  if (!tema) {
    return <div>Error: No se encontró la solicitud.</div>;
  }

  return (
    <DetalleSolicitudesComitePage
      solicitud={solicitud}
      setTema={setTema}
    />
  );
};

export default Page;

