"use client";

import { useEffect, useState } from "react";

import axiosInstance from "@/lib/axios/axios-instance";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "sonner";
import { AccionesDetalleSoliTema } from "../../comite/components/acciones-detalle-soli-tema";
import { AnalisisSimilitudTema } from "../../comite/components/analisis-similitud-tema";
import { InfoDetalleSolicitudTema } from "../../comite/components/info-detalle-solicitud-tema";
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
  SolicitudCambioTemaAction,
  SolicitudDetalle,
  SolicitudGeneral,
  SolicitudStatus,
  SolicitudType,
  TemaSimilar,
  TypeSolicitud,
} from "../types/solicitudes/entities";
import { EstadoTemaNombre } from "../types/temas/enums";
import RevisionesComiteSolicitud from "../components/comite/detalle-solicitud-tema/solicitud-comite-revisiones";
import axiosInstance from "@/lib/axios/axios-instance";
import { EncabezadoDetalleSolicitudTema } from "@/features/comite/components/encabezado-detalle-solicitud-tema";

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
    Ejecuta lógica de crear solicitudes de inscripcion de tema.
    Cambia el estado en caso el tema está en estado INSCRITO
  */
  const handleAccionSolicitudInscripcion = async (accion: SolicitudAction) => {
    try {
      setLoading(true);
      if (accion === "Eliminada") {
        await eliminarTemaPorCoordinador(solicitud.solicitudId);
        router.push("/coordinador/aprobaciones");
      } else {
        // Actualizar Estado del tema
        if (
          [EstadoTemaNombre.INSCRITO].includes(solicitud.estadoTema) ||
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
              tipoSolicitudNombre: tipoSolicitud
            },
          };

          await cambiarEstadoTemaPorCoordinador(payload);

        }

        if ([EstadoTemaNombre.PENDIENTE_ELIMINACION].includes(solicitud.estadoTema) && accion === "Rechazada") {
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

  /*
    Ejecuta lógica de crear solicitudes de cambio de tema.
    Realiza modificaciones sobre los temas.
  */
  const handleAccionSolicitudCambio = async (accion: SolicitudCambioTemaAction) => {
    try {
      setLoading(true);
      
      // Show Succes Message
      toast.success(`Solicitud ${accion.toLowerCase()} exitosamente.`);
      await axiosInstance.post(
      `/temas/updatesolicitudesCoordinador?solicitudId=${solicitud.solicitudId}&respuesta=${encodeURIComponent(accion)}`,
      );
    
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


  const temaPorAprobar = [
    EstadoTemaNombre.INSCRITO,
    EstadoTemaNombre.OBSERVADO,
  ].includes(solicitud.estadoTema as EstadoTemaNombre);

  const temaPorEliminar = [
    EstadoTemaNombre.PENDIENTE_ELIMINACION,
  ].includes(solicitud.estadoTema as EstadoTemaNombre);

  

  const temaPorObservar =
    solicitud.tipoSolicitud === SolicitudType.APROBACION_TEMA &&
    solicitud.estadoSolicitud === SolicitudStatus.PENDIENTE;
    

  // Config Aprobar Tema Actions
  const accionesAprobarTemaConfig = {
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

    // Config Aprobar Tema Actions
  const accionesAprobarSolicitudConfig = {
    aprobar: { show: solicitud.tipoSolicitud !== SolicitudType.APROBACION_TEMA && solicitud.estadoSolicitud === SolicitudStatus.PENDIENTE, disabled: false },
    rechazar: { show: solicitud.tipoSolicitud !== SolicitudType.APROBACION_TEMA && solicitud.estadoSolicitud === SolicitudStatus.PENDIENTE, disabled: false },
  };

  console.log(solicitud);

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
            {solicitud.realizaAprobaciones && solicitud.estadoSolicitud.includes("PENDIENTE")  &&
            
            <AccionesDetalleSoliTema
              dialogAbierto={dialogAbierto}
              setDialogAbierto={setDialogAbierto}
              handleAccionSolicitudInscripcion={handleAccionSolicitudInscripcion}
              handleAccionSolicitudCambio={handleAccionSolicitudCambio}
              accionesConfig={accionesAprobarTemaConfig}
              accionesAprobarSolicitudConfig={accionesAprobarSolicitudConfig}
              comentario={comentario}
              setComentario={setComentario}
              errorComentario={errorComentario}
              setErrorComentario={setErrorComentario}
              tipoSolicitud={tipoSolicitud}
              setTipoSolicitud={setTipoSolicitud}
              errorTipoSolicitud={errorTipoSolicitud}
              setErrorTipoSolicitud={setErrorTipoSolicitud}
              loading={loading}
            />
            }

            <RevisionesComiteSolicitud
              solicitudId={solicitud.solicitudId}
              revissions={revisions}
              setUpdateRevissions={setUpdateRevissions}
              canRegisterComment={solicitud.estadoSolicitud.includes("PENDIENTE")}
            />

          </div>
        </div>
      </form>
    </>
  );
}

