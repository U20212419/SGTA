"use client";

import { Dispatch, useEffect, useState } from "react";

import { useRouter } from "next/navigation";
import { toast, Toaster } from "sonner";
import { AccionesDetalleSoliTema } from "../components/comite/detalle-solicitud-tema/acciones-detalle-soli-tema";
import { ComentariosDetalleSolicitudTema } from "../components/comite/detalle-solicitud-tema/comentarios-detalle-solicitud-tema";
import { DialogSolicitudes } from "../components/comite/detalle-solicitud-tema/dialog-solicitudes";
import {
  buscarTemaPorId,
  cambiarEstadoTemaPorCoordinador,
  crearSolicitudCambioResumen,
  crearSolicitudCambioTitulo,
  eliminarTemaPorCoordinador,
  fetchSolicitudInscripcionByTema,
  fetchTemasSimilares,
  fetchTodasSolicitudesPendientes,
} from "../types/solicitudes/data";
import {
  RequestRevission,
  SolicitudAction,
  SolicitudGeneral,
  SolicitudPendiente,
  SolicitudType,
  TemaSimilar,
  TypeSolicitud,
} from "../types/solicitudes/entities";
import { Tema } from "../types/temas/entidades";
import { EstadoTemaNombre } from "../types/temas/enums";
import { EncabezadoDetalleSolicitudTemaComite } from "../components/comite/detalle-solicitud-tema/encabezado-detalle-solicitud-tema-comite";
import { InfoDetalleSolicitudTemaComite } from "../components/comite/detalle-solicitud-tema/info-detalle-solicitud-tema-comite";
import RevisionesComiteSolicitud from "../components/comite/detalle-solicitud-tema/solicitud-comite-revisiones";
import axiosInstance from "@/lib/axios/axios-instance";
import { AnalisisSimilitudTema } from "@/features/comite/components/analisis-similitud-tema";

const actionToStateMap: Record<SolicitudAction, EstadoTemaNombre> = {
  Aprobada: EstadoTemaNombre.REGISTRADO,
  Rechazada: EstadoTemaNombre.RECHAZADO,
  Observada: EstadoTemaNombre.OBSERVADO,
  Eliminada: EstadoTemaNombre.RECHAZADO,
};

interface Props {
  solicitud: SolicitudPendiente;
  setTema: Dispatch<Tema>;
}

export default function DetalleSolicitudesComitePage({
  solicitud,
  setTema,
}: Readonly<Props>) {
  const router = useRouter();
  const [comentario, setComentario] = useState("");
  const [dialogAbierto, setDialogAbierto] = useState<
    "aprobar" | "rechazar" | "observar" | "eliminar" | ""
  >("");
  const [revisions, setRevissions] = useState<RequestRevission[] | []>([]);
  const [errorComentario, setErrorComentario] = useState("");
  const [tipoSolicitud, setTipoSolicitud] = useState<TypeSolicitud>("no-enviar");
  const [errorTipoSolicitud, setErrorTipoSolicitud] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingRevissions, setLoadingRevissions] = useState(false);
  const [updateRevissions, setUpdateRevissions] = useState(true);
  const [similares, setSimilares] = useState<TemaSimilar[] | []>([]);
  const [solicitudes, setSolicitudes] = useState<SolicitudGeneral[] | []>([]);
  const [listoSolicitudes, setListoSolicitudes] = useState(
    solicitud.estado !== EstadoTemaNombre.OBSERVADO,
  );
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
        await eliminarTemaPorCoordinador(solicitud.tema.id);
        router.push("/comite/aprobaciones");
      } else {
        // Actualizar Estado del tema
        if (
          [EstadoTemaNombre.INSCRITO].includes(solicitud.estado) ||
          (solicitud.estado === EstadoTemaNombre.OBSERVADO &&
            accion !== "Observada")
        ) {
          const payload = {
            tema: {
              id: solicitud.tema.id,
              estadoTemaNombre: actionToStateMap[accion],
            },
            usuarioSolicitud: {
              comentario,
            },
          };

          await cambiarEstadoTemaPorCoordinador(payload);

          setTema(await buscarTemaPorId(solicitud.tema.id)); // Visualizar cambios
        }

        // Crear solicitud
        if (
          tipoSolicitud &&
          tipoSolicitud !== "no-enviar" &&
          accion === "Observada"
        ) {
          if (tipoSolicitud === "resumen") {
            await crearSolicitudCambioResumen(solicitud.tema.id, comentario);
          } else {
            await crearSolicitudCambioTitulo(solicitud.tema.id, comentario);
          }
        }

        // Lists Updated Solicitudes
        getSolicitudes();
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

  useEffect(() => {
    obtenerTemasSimilares(solicitud.tema.id, setSimilares);
  }, [solicitud.tema.id]);

  async function getSolicitudes() {
    try {
      const data: SolicitudGeneral[] | [] =
        await fetchTodasSolicitudesPendientes();

      setSolicitudes(data.filter((sol) => sol.tema_id === solicitud.tema.id));
      setListoSolicitudes(
        data.reduce(
          (acc, curr) => acc && curr.estado_solicitud !== "PENDIENTE",
          true,
        ),
      );
    } catch (error) {
      console.error("Error al obtener las solicitudes del tema:", error);
      setSolicitudes([]);
    }
  }


  const temaPorAprobar = [
    EstadoTemaNombre.INSCRITO,
    EstadoTemaNombre.OBSERVADO,
  ].includes(solicitud.estado);

  const temaInscritoConSolicitudAprobacion =
    EstadoTemaNombre.INSCRITO === solicitud.estado &&
    solicitudes.some(
      (sol) => sol.tipo_solicitud === SolicitudType.APROBACION_TEMA,
    ); // Evitar error al observar

  const temaPorObservar =
    EstadoTemaNombre.OBSERVADO === solicitud.estado ||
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
      show: temaPorAprobar,
      disabled: tipoSolicitud !== "no-enviar" || loading,
    },
    eliminar: { show: true, disabled: loading },
  };

  const moduloAnalisisSimilitud = (
    <AnalisisSimilitudTema similares={similares} />
  );

  const moduloSolicitudes = (
    <DialogSolicitudes
      solicitudes={solicitudes}
      estadoTema={solicitud.estado}
      listoSolicitudes={listoSolicitudes} // Solicitudes ok
      setListoSolicitudes={setListoSolicitudes}
    />
  );

  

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
      loadRevissions(solicitud.id, 0, 100);
    }, [setLoadingRevissions, solicitud.id, updateRevissions, setUpdateRevissions]);

  return (
    <>
      <Toaster position="top-right" richColors />
      <form className="min-h-screen bg-gray-50 p-4 md:p-6">
        <div className="max-w-6xl mx-auto space-y-6 flex flex-col md:flex-row gap-6">
          {/* #1 Detalles del tema */}
          <div className="flex flex-col gap-4 md:w-3/5">
            <EncabezadoDetalleSolicitudTemaComite solicitud={solicitud} revisionQuantity={!loadingRevissions ? "-" : (revisions.length).toString()}/>
            
            {/* <HistorialDetalleSolicitudTema historial={historialMock} /> */}
            <RevisionesComiteSolicitud
              solicitudId={solicitud.id}
              revissions={revisions}
              setUpdateRevissions={setUpdateRevissions}
              canRegisterComment={solicitud.estado.includes("PENDIENTE")}
            />
          </div>

          <div className="flex flex-col gap-4 md:w-2/5">
            {/* Actions */}
            {!!solicitudes.length && <AccionesDetalleSoliTema
              accionesConfig={accionesConfig}
              dialogAbierto={dialogAbierto}
              handleAccion={handleAccion}
              setDialogAbierto={setDialogAbierto}
              loading={loading}
              
            />}

            <InfoDetalleSolicitudTemaComite solicitud={solicitud} />

            {/* Similitud */}
            {!temaPorAprobar && moduloAnalisisSimilitud}

            {/* Temas similares */}
            {temaPorAprobar && moduloAnalisisSimilitud}
          </div>
        </div>
      </form>
    </>
  );
}

