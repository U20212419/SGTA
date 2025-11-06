"use client";

import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import { AccionesDetalleSoliTema } from "../../comite/components/acciones-detalle-soli-tema";
import { AnalisisSimilitudTema } from "../../comite/components/analisis-similitud-tema";
import { InfoDetalleSolicitudTema } from "../../comite/components/info-detalle-solicitud-tema";
import {
  fetchTemasSimilares,
} from "../types/solicitudes/data";
import {
  RequestRevission,  
  SolicitudDetalle,
  TemaSimilar
} from "../types/solicitudes/entities";
import { EstadoTemaNombre } from "../types/temas/enums";
import RevisionesComiteSolicitud from "../components/comite/detalle-solicitud-tema/solicitud-comite-revisiones";
import axiosInstance from "@/lib/axios/axios-instance";
import { EncabezadoDetalleSolicitudTema } from "@/features/comite/components/encabezado-detalle-solicitud-tema";



interface Props {
  solicitud: SolicitudDetalle;
}

export default function DetalleSolicitudesCoordinadorPage({
  solicitud,
}: Readonly<Props>) {
  const [similares, setSimilares] = useState<TemaSimilar[] | []>([]);
  const [revisions, setRevissions] = useState<RequestRevission[] | []>([]);
  const [loadingRevissions, setLoadingRevissions] = useState(false);
  const [updateRevissions, setUpdateRevissions] = useState(true);


  useEffect(() => {
    obtenerTemasSimilares(solicitud.temaId, setSimilares);
  }, [solicitud.temaId]);

  useEffect(() => {
      async function loadRevissions(
        solicitudId: number,
        offset: number,
        limit: number
      ) {
          if (!updateRevissions) return;
          try {
            setLoadingRevissions(true);
            const { data } = await axiosInstance.post(`/temas/revisionComite/listaRevisionesPorSolicitud/${solicitudId}`,
              {
                offset: offset,
                limit: limit
              }
            );
            if (data?.length) {
              setRevissions(data);
            }
            else{
              return null;
            }
          } catch (error) {
            console.error("Error al obtener la solicitud de inscripcion:", error);
            setRevissions([]);
            throw error;
          } finally {
            setLoadingRevissions(false);
            setUpdateRevissions(false);
          }
    }
      loadRevissions(solicitud.solicitudId, 0, 100);
    }, [setLoadingRevissions, solicitud.solicitudId, updateRevissions, setUpdateRevissions]);

  async function obtenerTemasSimilares(
    temaId: number,
    setSimilares: (s: TemaSimilar[]) => void,
  ) {
    try {
      const similares = await fetchTemasSimilares(temaId);
      setSimilares(similares);
    } catch (error) {
      console.error("Error al obtener temas similares:", error);
      setSimilares([]);
    }
  }


  const moduloAnalisisSimilitud = (
    <AnalisisSimilitudTema similares={similares} />
  );
  
  
  return (
    <>
      <Toaster position="top-right" richColors />
      <form className="min-h-screen bg-gray-50 p-4 md:p-6">
        <div className="max-w-6xl mx-auto space-y-6 flex flex-col md:flex-row gap-6">
          {/* #1 Detalles del tema */}
          <div className="flex flex-col gap-4 md:w-3/5">
            <EncabezadoDetalleSolicitudTema solicitud={solicitud} />
            <InfoDetalleSolicitudTema solicitud={solicitud} />
            {moduloAnalisisSimilitud}
          </div>

          {/* # 2 Acciones */}
          <div className="flex flex-col gap-4 md:w-2/5">
            {/* Actions */}
            {solicitud.realizaAprobaciones && (solicitud.estadoSolicitud.includes("PENDIENTE") || solicitud.estadoTema.includes(EstadoTemaNombre.INSCRITO))  &&
            
            <AccionesDetalleSoliTema
              solicitud={solicitud} setUpdateRequest={function (value: boolean): void {
                throw new Error("Function not implemented.");
              } } setBlockForceActionOptions={function (value: boolean): void {
                throw new Error("Function not implemented.");
              } }            />
            }
            <RevisionesComiteSolicitud
              solicitudId={solicitud.solicitudId}
              revissions={revisions}
              loadingRevissions={loadingRevissions}
              setUpdateRevissions={setUpdateRevissions}
              canRegisterComment={solicitud.estadoSolicitud.includes("PENDIENTE")}
            />

          </div>
        </div>
      </form>
    </>
  );
}

