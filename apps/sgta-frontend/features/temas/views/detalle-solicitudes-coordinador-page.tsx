"use client";

import { useEffect, useState } from "react";

import axiosInstance from "@/lib/axios/axios-instance";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "sonner";
import RevisionesComiteSolicitud from "../components/comite/detalle-solicitud-tema/solicitud-comite-revisiones";
import { AccionesDetalleSoliTema } from "../components/coordinador/detalle-solicitud-tema/acciones-detalle-soli-tema";
import { AnalisisSimilitudTema } from "../components/coordinador/detalle-solicitud-tema/analisis-similitud-tema";
import { ComentariosDetalleSolicitudTema } from "../components/coordinador/detalle-solicitud-tema/comentarios-detalle-solicitud-tema";
import { EncabezadoDetalleSolicitudTema } from "../components/coordinador/detalle-solicitud-tema/encabezado-detalle-solicitud-tema";
import { InfoDetalleSolicitudTema } from "../components/coordinador/detalle-solicitud-tema/info-detalle-solicitud-tema";
import {
  buscarTemaPorId,
  cambiarEstadoTemaPorCoordinador,
  crearSolicitudCambioResumen,
  crearSolicitudCambioTitulo,
  eliminarTemaPorCoordinador,
  fetchTemasSimilares,
  rechazarSolicitudEliminacionTema
} from "../types/solicitudes/data";
import {
  RequestRevission,
  SolicitudAction,
  SolicitudDetalle,
  SolicitudGeneral,
  SolicitudType,
  TemaSimilar,
  TypeSolicitud,
} from "../types/solicitudes/entities";
import { EstadoTemaNombre } from "../types/temas/enums";

const actionToStateMap: Record<SolicitudAction, EstadoTemaNombre> = {
  Aprobada: EstadoTemaNombre.REGISTRADO,
  Rechazada: EstadoTemaNombre.RECHAZADO,
  Observada: EstadoTemaNombre.OBSERVADO,
  Eliminada: EstadoTemaNombre.RECHAZADO,
};

interface Props {
  solicitud: SolicitudDetalle;
}

export default function DetalleSolicitudesCoordinadorPage({
  solicitud,
}: Readonly<Props>) {
  const router = useRouter();
  const [comentario, setComentario] = useState("");
  const [dialogAbierto, setDialogAbierto] = useState<
    "aprobar" | "rechazar" | "observar" | "eliminar" | ""
  >("");
  const [errorComentario, setErrorComentario] = useState("");
  const [tipoSolicitud, setTipoSolicitud] =
    useState<TypeSolicitud>("no-enviar");
  const [errorTipoSolicitud, setErrorTipoSolicitud] = useState("");
  const [loading, setLoading] = useState(false);
  const [similares, setSimilares] = useState<TemaSimilar[] | []>([]);
  const [solicitudes, setSolicitudes] = useState<SolicitudGeneral[] | []>([]);
  const [_, setListoSolicitudes] = useState(
    solicitud.estadoTema !== EstadoTemaNombre.OBSERVADO,
  );
  const [revisions, setRevissions] = useState<RequestRevission[] | []>([]);
  const [loadingRevissions, setLoadingRevissions] = useState(false);
  const [updateRevissions, setUpdateRevissions] = useState(true);

  const errorTexts = {
    tipoSolicitud: "Ingresar el tipo de solicitud.",
    comentario: "Debe ingresar un comentario para la solicitud.",
  };

  /*
    Ejecuta lógica de crear solicitudes.
    Cambia el estado en caso el tema está en estado INSCRITO
  */
  const handleAccion = async (accion: SolicitudAction) => {
    try {
      setLoading(true);
      if (accion === "Eliminada") {
        await eliminarTemaPorCoordinador(solicitud.solicitudId);
        router.push("/coordinador/aprobaciones");
      } else {
        // Actualizar Estado del tema
        if (
          [EstadoTemaNombre.INSCRITO].includes(solicitud.estadoTema as EstadoTemaNombre) ||
          (solicitud.estadoTema === EstadoTemaNombre.OBSERVADO &&
            accion !== "Observada")
        ) {
          const payload = {
            tema: {
              id: solicitud.temaId,
              estadoTemaNombre: actionToStateMap[accion],
            },
            usuarioSolicitud: {
              comentario,
            },
          };

          await cambiarEstadoTemaPorCoordinador(payload);

        }

        if ([EstadoTemaNombre.PENDIENTE_ELIMINACION].includes(solicitud.estadoTema as EstadoTemaNombre) && accion === "Rechazada") {
          const payload = {
            tema: {
              id: solicitud.temaId,
              estadoTemaNombre: EstadoTemaNombre.EN_PROGRESO,
            },
            usuarioSolicitud: {
              comentario
            },
          };
          await rechazarSolicitudEliminacionTema(payload);
          await buscarTemaPorId(solicitud.temaId); // Visualizar cambios
        }


        // Crear solicitud
        if (
          tipoSolicitud &&
          tipoSolicitud !== "no-enviar" &&
          accion === "Observada"
        ) {
          if (tipoSolicitud === "resumen") {
            await crearSolicitudCambioResumen(solicitud.temaId, comentario);
          } else {
            await crearSolicitudCambioTitulo(solicitud.temaId, comentario);
          }
        }

        
        
      }

      // Show Succes Message
      toast.success(`Solicitud ${accion.toLowerCase()} exitosamente.`);

      // Reestablecer campos
      setDialogAbierto("");
      setComentario("");
      setTipoSolicitud("no-enviar");
    } catch (error) {
      console.error("Error al procesar la solicitud:", error);
      toast.error("Ocurrió un error. Por favor, intente nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  const validateComment = () => {
    if (!comentario.trim() && tipoSolicitud !== "no-enviar") {
      setErrorComentario(errorTexts.comentario);
    } else {
      setErrorComentario("");
    }
  };

  const validateTipoSolicitud = () => {
    if (!tipoSolicitud?.trim()) {
      setErrorTipoSolicitud(errorTexts.tipoSolicitud);
    } else {
      setErrorTipoSolicitud("");
    }
  };

  useEffect(() => {
    validateComment();
    validateTipoSolicitud();
  }, [tipoSolicitud, comentario]);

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
            setLoadingRevissions(false);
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
            setLoadingRevissions(true);
            setUpdateRevissions(false);
          }
    }
      loadRevissions(solicitud.solicitudId, 0, 10);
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


  const temaPorAprobar = [
    EstadoTemaNombre.INSCRITO,
    EstadoTemaNombre.OBSERVADO,
  ].includes(solicitud.estadoTema as EstadoTemaNombre);

  const temaPorEliminar = [
    EstadoTemaNombre.PENDIENTE_ELIMINACION,
  ].includes(solicitud.estadoTema as EstadoTemaNombre);

  const temaInscritoConSolicitudAprobacion =
    EstadoTemaNombre.INSCRITO === solicitud.estadoTema &&
    solicitudes.some(
      (sol) => sol.tipo_solicitud === SolicitudType.APROBACION_TEMA,
    ); // Evitar error al observar

  const temaPorObservar =
    EstadoTemaNombre.OBSERVADO === solicitud.estadoTema ||
    temaInscritoConSolicitudAprobacion;

  // Config Actions
  const accionesConfig = {
    observar: {
      show: temaPorObservar,
      disabled:
        tipoSolicitud === "no-enviar" ||
        !comentario.trim().length ||
        !tipoSolicitud?.trim().length ||
        loading,
    },
    aprobar: {
      show: temaPorAprobar,
      disabled:
        // (!listoSolicitudes &&
        //   solicitud.estado === EstadoTemaNombre.OBSERVADO) ||
        tipoSolicitud !== "no-enviar" || loading,
    },
    rechazar: {
      show: temaPorAprobar || temaPorEliminar,
      disabled: tipoSolicitud !== "no-enviar" || loading,
    },
    eliminar: { show: true, disabled: loading },
  };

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
            {/* <HistorialDetalleSolicitudTema historial={historialMock} /> */}
            {/* <RevisionesComiteSolicitud
              solicitudId={solicitud.id}
              revissions={revisions}
              setUpdateRevissions={setUpdateRevissions}
            /> */}
            <InfoDetalleSolicitudTema solicitud={solicitud} />
            {temaPorAprobar && moduloAnalisisSimilitud}
            {/* <HistorialDetalleSolicitudTema historial={historialMock} /> */}
          </div>

          {/* # 2 Acciones */}
          <div className="flex flex-col gap-4 md:w-2/5">
            {/* Actions */}
            <AccionesDetalleSoliTema
              accionesConfig={accionesConfig}
              dialogAbierto={dialogAbierto}
              handleAccion={handleAccion}
              setDialogAbierto={setDialogAbierto}
              loading={loading}
            />

            {/* Comentarios del Comité y selección del tipo de solicitud */}
            {temaPorObservar && (
              <ComentariosDetalleSolicitudTema
                tipoSolicitud={tipoSolicitud}
                setTipoSolicitud={setTipoSolicitud}
                comentario={comentario}
                setComentario={setComentario}
                errorComentario={errorComentario}
                errorTipoSolicitud={errorTipoSolicitud}
                comentarioOpcional={tipoSolicitud === "no-enviar"}
              />
            )}

            <RevisionesComiteSolicitud
              solicitudId={solicitud.solicitudId}
              revissions={revisions}
              setUpdateRevissions={setUpdateRevissions}
            />

            {/* Similitud */}
            {!temaPorAprobar && moduloAnalisisSimilitud}

            
          </div>
        </div>
      </form>
    </>
  );
}

