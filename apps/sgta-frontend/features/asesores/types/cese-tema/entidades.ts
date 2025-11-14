import { UsuarioSolicitud } from "../cambio-asesor/entidades";

export interface SolicitudCeseTemaResumen {
  solicitudId: number;
  fechaEnvio: string;
  estadoGlobal: string;
  estadoAccion: string;
  temaId: number;
  temaTitulo: string;
  temaCodigo: string;
  nombreSolicitante: string;
  correoSolicitante: string;
  nombreAsesorActual: string;
  subareasTematicas: string[];
}

export interface DetalleSolicitudCeseTema {
  solicitudId: number;
  fechaEnvio: string;
  estadoGlobal: string;
  motivoEstudiante: string;
  temaId: number;
  temaTitulo: string;
  solicitante: UsuarioSolicitud;
  asesorActual: UsuarioSolicitud;
  coordinador: UsuarioSolicitud;
  fechaResolucion: string | null;
  canReviewAsCommitteeMember: boolean;
  canApproveReject: boolean;
  temaCodigo: string;
}

export interface SolicitudCeseTemaRegistro {
  solicitudId?: number;
  creadorId: number;
  temaId: number;
  estadoTema: string;
  motivo: string;
}
