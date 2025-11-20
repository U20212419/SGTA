import { Tema } from "../temas/entidades";
import { EstadoTemaNombre } from "../temas/enums";
import { EstadoSolicitud as EstadoSolicitudNombre, StatusSolicitudCambioTema, TipoSolicitud } from "./enums";

export interface SolicitudPendiente {
  id: number;
  tipo: TipoSolicitud;
  titulo: string;
  tema: Tema;
  solicitante: Solicitante;
  fechaSolicitud: string; // formato ISO
  estado: EstadoTemaNombre;
}


export interface SolicitudDetalleAsesor{
  id: number,
  nombres: string,
  primerApellido: string,
  segundoApellido: string,
  correoElectronico: string,
  codigoPucp: string,
  rol: string,
  asignado: boolean
}

export interface SolicitudDetalleTesista{      
  id: number,
  nombres: string,
  primerApellido: string,
  segundoApellido: string,
  correoElectronico: string,
  codigoPucp: string,
  asignado: boolean
}


export interface SolicitudDetalle{
    solicitudId: number,
    temaId: number,
    codigoTema: string,
    titulo: string,
    resumen: string,
    metodologia: string,
    objetivos: string,
    objetivosEspecificos: string,
    fechaLimite: string,
    fechaCreacion: string,
    fechaModificacion: string,
    requisitos: string,
    carreraId: number,
    cambio: string,
    justificacion: string,
    estadoSolicitud: SolicitudStatus,
    observacionSolicitud: string,
    estadoTema: EstadoTemaNombre,
    tipoSolicitud: SolicitudType,
    respuestaSolicitud: string,
    nombreApellidoRevisorSolicitud: string,
    fechaHoraRespuestaSolicitud: string,
    subareas: [
        {
            id: number,
            nombre: string
        }
    ],
    asesores: SolicitudDetalleAsesor[],
    tesistas: SolicitudDetalleTesista[],
    realizaAprobaciones: boolean
}


export interface Solicitante {
  id: number;
  tipoSolicitante: string;
  codigoPucp: string;
  nombres: string;
  primerApellido: string;
  segundoApellido: string;
  correoElectronico: string | null;
}

export interface TemasPages {
  pages: Record<number, Tema[]>; // [Page]: Tema[]
  current: number; // Current Page
  totalCounts: number;
}

export interface SolicitudInscripcionTemaAsesores{
      id: number,
      nombres: string,
      primerApellido: string,
      segundoApellido: string,
      correoElectronico: string,
      codigoPucp: string,
      rol: string,
      asignado: boolean
}

export interface SolicitudInscripcionTemaTesistas{
      id: number,
      nombres: string,
      primerApellido: string,
      segundoApellido: string,
      correoElectronico: string,
      codigoPucp: string,
      asignado: boolean
}


export interface SolicitudInscripcionTema {
  id: number,
  titulo: string,
  fechaCreacion: string,
  estadoTemaNombre: EstadoTemaNombre,
  estadoSolicitudNombre: SolicitudStatus,
  observacionSolicitud: string,
  temaCodigo: string,
  asesores: SolicitudInscripcionTemaAsesores[],
  tesistas: SolicitudInscripcionTemaTesistas[]
  subareasConocimiento: string[]
}

export interface CicloVigencia{
  id: number;
  anio: number;
  semestre: string;
  activo: boolean;
  esVigente: boolean;
}


export interface SolicitudInscripcionTemaPages {
  pages: Record<number, SolicitudInscripcionTema[]>;
  current: number;
  totalCounts: number;
}
export interface SolicitudCambioTemaPages {
  pages: Record<number, SolicitudGeneral[]>;
  current: number;
  totalCounts: number;
}

export type SolicitudInscripcionTemasPagesList = Partial<Record<EstadoTemaNombre, SolicitudInscripcionTemaPages>>;

export type SolicitudCambioTemasPagesList = Partial<Record<StatusSolicitudCambioTema, SolicitudCambioTemaPages>>;

export type PagesList = Partial<Record<EstadoTemaNombre, TemasPages>>;

export type SolicitudAction =
  | "Aprobada"
  | "Rechazada"
  | "Observada"
  | "Eliminada";

export type SolicitudCambioTemaAction =
  | "Aprobada"
  | "Rechazada"

export type TypeSolicitud = "titulo" | "resumen" | "no-enviar" | "titulo y resumen";

export interface TemaSimilar {
  id: number;
  codigo: string;
  titulo: string;
  resumen: string;
  objetivos: string;
  metodologia: string;
  requisitos: string | null;
  portafolioUrl: string | null;
  activo: boolean;
  rechazado: boolean | null;
  fechaLimite: string | null; // formato ISO
  fechaFinalizacion: string | null; // formato ISO
  fechaCreacion: string; // formato ISO
  fechaModificacion: string; // formato ISO
  estadoTemaNombre: string;
  cantPostulaciones: number | null;
  porcentajeSimilitud: number | null;
  // carrera: any | null;
  // area: any | null;
  // subareas: any | null;
  // tesistas: any | null;
  // coasesores: any | null;
  // estadoUsuarioTema: any | null;
}

export type AccionSolicitud =
  | "SIN_ACCION"
  | "PENDIENTE_ACCION"
  | "APROBADO"
  | "RECHAZADO";

export type RolSolicitud = "DESTINATARIO" | "REMITENTE";

export type SolicitudState = "PENDIENTE" | "RECHAZADA" | "ACEPTADA";

export enum SolicitudType {
  APROBACION_TEMA = "Aprobación de tema (por coordinador)",
  CAMBIO_TITULO = "Solicitud de cambio de título",
  CAMBIO_RESUMEN = "Solicitud de cambio de resumen",
  CAMBIO_OBJETIVOS = "Solicitud de cambio de objetivos",
  CAMBIO_AREAS = "Solicitud de cambio de área",
  CAMBIO_SUBAREAS = "Solicitud de cambio de subárea",
  CESE_ASESORIA = "Cese de asesoria (por alumno)",
}

export enum SolicitudStatus {
  PENDIENTE = "PENDIENTE",
  ACEPTADA = "ACEPTADA",
  RECHAZADA = "RECHAZADA",
  PENDIENTE_ACEPTACION_ASESOR = "PENDIENTE_ACEPTACION_ASESOR",
  ACEPTACION_AUTOMATICA = "ACEPTACION_AUTOMATICA",
  PREACEPTADA = "PREACEPTADA",
}


export interface User {
  usuario_solicitud_id: number;
  usuario_id: number;
  nombres: string;
  primerApellido: string;
  segundoApellido: string;
  codigo: string;
  accionSolicitud: AccionSolicitud;
  rolSolicitud: RolSolicitud;
  comentario: string | null;
}

export interface SolicitudGeneral {
  solicitudId: number;
  titulo: string;
  descripcion: string;
  tipoSolicitud: SolicitudType;
  estadoSolicitud: StatusSolicitudCambioTema;
  temaId: number;
  fechaCreacion: string; // formato ISO
  temaCodigo: string;
  usuarios: User[];
  subareasTematicas: string[]
}

export interface SolicitudTema {
  solicitud_id: number;
  descripcion: string;
  tipo_solicitud: string;
  estado_solicitud: SolicitudState;
  usuarios: User[];
}

export interface RequestRevission{
  id: number,
  photoUrl: string | null,
  name: string,
  registerDateTime: string,
  comment: string
}