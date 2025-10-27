import { Tema } from "@/features/temas/types/temas/entidades";
import {
  SolicitudPendiente,
  Solicitante,
  SolicitudInscripcionTema,
  SolicitudDetalle,
  SolicitudType,
  SolicitudStatus,
} from "@/features/temas/types/solicitudes/entities";
import {
  EstadoSolicitud as EstadoSolicitudInscripcionTema,
  TipoSolicitud,
} from "@/features/temas/types/solicitudes/enums";
import { ejemploSolicitanteCooasesor } from "@/features/temas/types/solicitudes/mock";
import { EstadoTemaNombre } from "../temas/enums";
import axiosInstance from "@/lib/axios/axios-instance";

/**
 * Transforma un Tema en una SolicitudPendiente.
 * @param tema Tema a transformar
 * @param idx Índice para el id de la solicitud
 * @returns SolicitudPendiente
 */
export function getSolicitudFromTema(
  tema: Tema,
  idx: number,
): SolicitudPendiente {
  let solicitante: Solicitante;
  const asesor = tema.coasesores?.[0];
  if (asesor) {
    solicitante = {
      id: asesor.id,
      tipoSolicitante: asesor.rol ?? "Usuario",
      codigoPucp: asesor.codigoPucp ?? "",
      nombres: asesor.nombres,
      primerApellido: asesor.primerApellido,
      segundoApellido: asesor.segundoApellido,
      correoElectronico: asesor.correoElectronico,
    };
  } else {
    solicitante = ejemploSolicitanteCooasesor;
  }

  return {
    id: idx + 1,
    tipo: TipoSolicitud.INCRIPCION_TEMA,
    titulo: "Aprobación de tema de tesis",
    tema,
    solicitante,
    fechaSolicitud: tema.fechaCreacion || new Date().toISOString(),
    estado:
      (tema.estadoTemaNombre as EstadoTemaNombre) || EstadoTemaNombre.INSCRITO,
  };
}

export async function getSolicitudInscripcionFromTema(
  temaId: number
): Promise<SolicitudInscripcionTema> {
    const { data } = await axiosInstance.get<SolicitudInscripcionTema>(
    `/solicitudes/solicitudInscripcionByTema/${temaId}`
  );
  return data;
}

export async function getSolicitudTemaDetalle(
  temaId: number
): Promise<SolicitudDetalle> {
    const { data } = await axiosInstance.get<SolicitudDetalle>(
    `/solicitudes/consultarInformacionSolicitudTemaPorSolicitud/${temaId}`
  );
  return data;
}

export function mapNameEstadoTemaToEstadoSolicitudInscripcionTema(estadoTema: string): EstadoSolicitudInscripcionTema {
  switch (estadoTema) {
    case "INSCRITO":
      return EstadoSolicitudInscripcionTema.PENDIENTE;
    case "REGISTRADO":
      return EstadoSolicitudInscripcionTema.ACEPTADA;
    case "RECHAZADO":
      return EstadoSolicitudInscripcionTema.RECHAZADA;
    case "OBSERVADO":
      return EstadoSolicitudInscripcionTema.OBSEVADA;
    default:
      return EstadoSolicitudInscripcionTema.PENDIENTE;
  }
}


export function mapNameEstadoTemaEstadoSolicitudToEstadoSolicitudInscripcionTema(estadoTema: EstadoTemaNombre,  estadoSolicitud: SolicitudStatus, wasObservationCommentRegistered: boolean): EstadoSolicitudInscripcionTema {
  switch (estadoTema) {
    case EstadoTemaNombre.REGISTRADO:
      if (estadoSolicitud === SolicitudStatus.RECHAZADA){
        return EstadoSolicitudInscripcionTema.OBSEVADA;
      }
      return EstadoSolicitudInscripcionTema.ACEPTADA;
    case EstadoTemaNombre.INSCRITO:
      if (estadoSolicitud === SolicitudStatus.PENDIENTE){
        return EstadoSolicitudInscripcionTema.PENDIENTE;
      }
      if (estadoSolicitud === SolicitudStatus.RECHAZADA){
        return EstadoSolicitudInscripcionTema.OBSEVADA;
      }
      return EstadoSolicitudInscripcionTema.OBSEVADA;
    case EstadoTemaNombre.OBSERVADO:
      return EstadoSolicitudInscripcionTema.OBSEVADA;
    case EstadoTemaNombre.RECHAZADO:
      if (estadoSolicitud === SolicitudStatus.RECHAZADA && !wasObservationCommentRegistered){
        return EstadoSolicitudInscripcionTema.RECHAZADA;
      }
      if (wasObservationCommentRegistered){
        return EstadoSolicitudInscripcionTema.OBSEVADA;
      }
      return EstadoSolicitudInscripcionTema.PENDIENTE;
    default:
      return EstadoSolicitudInscripcionTema.PENDIENTE;
  }
}

export function mapStyleEstadoTemaEstadoSolicitudToEstadoSolicitudInscripcionTema(estadoTema: EstadoTemaNombre, estadoSolicitud: SolicitudStatus, wasObservationCommentRegistered: boolean): string {
  const stylePendienteStatus: string = "bg-purple-100 text-purple-800 hover:bg-purple-100";
  const styleObservadoStatus: string = "bg-yellow-100 text-yellow-800 hover:bg-yellow-100";
  const styleAceptadoStatus: string = "bg-green-100 text-green-800 hover:bg-green-100";
  const styleRechazadoStatus: string = "bg-red-100 text-red-800 hover:bg-red-100";
  switch (estadoTema) {
    case EstadoTemaNombre.REGISTRADO:
      if (estadoSolicitud === SolicitudStatus.RECHAZADA){
        return styleObservadoStatus;
      }
      return styleAceptadoStatus;
    case EstadoTemaNombre.INSCRITO:
      if (estadoSolicitud === SolicitudStatus.PENDIENTE){
        return stylePendienteStatus;
      }
      if (estadoSolicitud === SolicitudStatus.RECHAZADA){
        return styleObservadoStatus;
      }
      return stylePendienteStatus;
    case EstadoTemaNombre.OBSERVADO:
      return styleObservadoStatus;
    case EstadoTemaNombre.RECHAZADO:
      if (estadoSolicitud === SolicitudStatus.RECHAZADA && !wasObservationCommentRegistered){
        return styleRechazadoStatus;
      }
      if (wasObservationCommentRegistered){
        return styleObservadoStatus;
      }
      return stylePendienteStatus;
    default:
      return stylePendienteStatus;
  }
}


export function mapNameSolicitudTemaDetalleHeader(solicitudType: SolicitudType): string {
  switch(solicitudType){
    case SolicitudType.APROBACION_TEMA:
      return "Solicitud de Aprobación de Tema";
    case SolicitudType.CAMBIO_TITULO:
      return "Solicitud de Cambio de Título";
    case SolicitudType.CAMBIO_RESUMEN:
      return "Solicitud de Cambio de Resumen";
    case SolicitudType.CAMBIO_OBJETIVOS:
      return "Solicitud de Cambio de Objetivos";
    case SolicitudType.CAMBIO_AREAS:
      return "Solicitud de Cambio de Área(s)";
    case SolicitudType.CAMBIO_SUBAREAS:
      return "Solicitud de Cambio de Subárea(s)";
  }
  return "";
}

export function mapStyleEstadoInscripcionTemaSolicitud(estado: EstadoTemaNombre): string {
  switch (estado) {
    case EstadoTemaNombre.INSCRITO:
      return "bg-purple-100 text-purple-800 hover:bg-purple-100";
    case EstadoTemaNombre.REGISTRADO:
      return "bg-green-100 text-green-800 hover:bg-green-100";
    case EstadoTemaNombre.OBSERVADO:
      return "bg-yellow-100 text-yellow-800 hover:bg-yellow-100";
    case EstadoTemaNombre.RECHAZADO:
      return "bg-red-100 text-red-800 hover:bg-red-100";
    default:
      return "bg-purple-100 text-purple-800 hover:bg-purple-100";
  }
}

export function mapEstadoSolToClassName(estado: EstadoTemaNombre): string {
  switch (estado) {
    case EstadoTemaNombre.INSCRITO:
      return "bg-purple-100 text-purple-800 hover:bg-purple-100";
    case EstadoTemaNombre.REGISTRADO:
      return "bg-green-100 text-green-800 hover:bg-green-100";
    case EstadoTemaNombre.OBSERVADO:
      return "bg-yellow-100 text-yellow-800 hover:bg-yellow-100";
    case EstadoTemaNombre.RECHAZADO:
      return "bg-red-100 text-red-800 hover:bg-red-100";
    default:
      return "bg-purple-100 text-purple-800 hover:bg-purple-100";
  }
}

