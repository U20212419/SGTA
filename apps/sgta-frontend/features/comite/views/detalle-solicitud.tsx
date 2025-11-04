import React, { useEffect, useState } from "react";
import { RolSolicitudTemaEnum } from "../dtos/RolSolicitudTemaDto";
import { RequestRevission, SolicitudDetalle, TemaSimilar } from "@/features/temas/types/solicitudes/entities";
import { Toaster } from "sonner";
import { EncabezadoDetalleSolicitudTema } from "../components/encabezado-detalle-solicitud-tema";
import { InfoDetalleSolicitudTema } from "../components/info-detalle-solicitud-tema";
import { AnalisisSimilitudTema } from "../components/analisis-similitud-tema";
import { fetchTemasSimilares } from "@/features/temas/types/solicitudes/data";

import { getSolicitudTemaDetalle } from "@/features/temas/types/solicitudes/lib";
import { EstadoTemaNombre } from "@/features/temas/types/temas/enums";
import { AccionesDetalleSoliTema } from "../components/acciones-detalle-soli-tema";
import RevisionesComiteSolicitud from "@/features/temas/components/comite/detalle-solicitud-tema/solicitud-comite-revisiones";
import axiosInstance from "@/lib/axios/axios-instance";

interface ListaSolicitudesProps {
  rolename: RolSolicitudTemaEnum;
  idSolicitud: number;
}

const DetalleSolicitudPage: React.FC<ListaSolicitudesProps> = ({rolename, idSolicitud}) => {
    const [solicitud, setSolicitud] = useState<SolicitudDetalle | null>(null);
    const [loadingSolicitud, setLoadingSolicitud] = useState(true);
    const [similares, setSimilares] = useState<TemaSimilar[] | []>([]);
    const [revisions, setRevissions] = useState<RequestRevission[] | []>([]);
    const [loadingRevissions, setLoadingRevissions] = useState(false);
    const [updateRevissions, setUpdateRevissions] = useState(true);
    // Estado para bloquear las opciones de registro de revisiones y aprobaciones tras haber respondido la solicitud
    const [blockForceActionOptions, setBlockForceActionOptions] = useState(false);
    // Estado para actualizar el estado de la solicitud tras haberla respondido
    const [updateRequest, setUpdateRequest] = useState(false);
    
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
        loadRevissions(idSolicitud, 0, 100);
    }, [setLoadingRevissions, idSolicitud, updateRevissions, setUpdateRevissions]);
    
    useEffect(() => {
        async function fetchSolicitud(
        ) {
            setLoadingSolicitud(true);
            try {
            const solicitud = await getSolicitudTemaDetalle(idSolicitud);
            setSolicitud(solicitud);
            } catch (error) {
            console.error("Error al buscar la solicitud:", error);
            } finally {
            setLoadingSolicitud(false);
            }
        }
        fetchSolicitud();
    }, [idSolicitud]);

    useEffect(()=>{
        if (updateRequest && idSolicitud){
            async function fetchSolicitudPerUpdate() {
                try {
                    const solicitudRes = await getSolicitudTemaDetalle(idSolicitud);
                    setSolicitud(solicitudRes);
                } catch (error) {
                    console.error("Error al buscar la solicitud:", error);
                } finally{
                    setUpdateRequest(false);
                }
            }
            fetchSolicitudPerUpdate();
        }
    }, [updateRequest, idSolicitud]);
    

    useEffect(() => {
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
        if (solicitud){
            obtenerTemasSimilares(solicitud.temaId, setSimilares);
        }
    }, [solicitud]);



    
    if (loadingSolicitud) {
    return <div>Cargando solicitud...</div>;
    }

    if (!solicitud || !idSolicitud) {
    return <div>Error: No se encontró la solicitud.</div>;
    }

    return (
    <>
        <Toaster position="top-right" richColors />
        <form className="min-h-screen bg-gray-50 p-4 md:p-6">
            <div className="max-w-6xl mx-auto space-y-6 flex flex-col md:flex-row gap-6">
                {/* Detalles del tema */}
                <div className="flex flex-col gap-4 md:w-3/5">
                    <EncabezadoDetalleSolicitudTema solicitud={solicitud} />
                    <InfoDetalleSolicitudTema solicitud={solicitud} />
                    <AnalisisSimilitudTema similares={similares} />
                </div>

                {/* Acciones */}
                <div className="flex flex-col gap-4 md:w-2/5">
                    {!blockForceActionOptions && solicitud.realizaAprobaciones && (solicitud.estadoSolicitud.includes("PENDIENTE") || solicitud.estadoTema.includes(EstadoTemaNombre.INSCRITO))  &&
                    <AccionesDetalleSoliTema
                        solicitud={solicitud}
                        setBlockForceActionOptions={setBlockForceActionOptions}
                        setUpdateRequest={setUpdateRequest}
                    />
                    }
                    <RevisionesComiteSolicitud
                        solicitudId={solicitud.solicitudId}
                        revissions={revisions}
                        loadingRevissions={loadingRevissions}
                        setUpdateRevissions={setUpdateRevissions}
                        canRegisterComment={!blockForceActionOptions && solicitud.estadoSolicitud.includes("PENDIENTE")}
                    />

                </div>
            </div>
        </form>
    
    </>
    );
};

export default DetalleSolicitudPage;