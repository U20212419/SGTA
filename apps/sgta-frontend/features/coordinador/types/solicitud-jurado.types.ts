/**
 * DTO para las solicitudes de postulación de jurado
 * Corresponde a SolicitudPostulacionJuradoDto del backend
 */
export interface SolicitudPostulacionJurado {
  solicitudId: number;
  temaId: number;
  tituloTema: string;
  solicitanteId: number;
  nombreSolicitante: string;
  descripcion: string;
  fechaCreacion: string; // ISO date string
  estadoSolicitud: string;
}

/**
 * DTO para el detalle del solicitante de una postulación
 * Corresponde a DetalleSolicitanteJuradoDto del backend
 */
export interface DetalleSolicitanteJurado {
  usuarioId: number;
  nombreCompleto: string;
  grupoInvestigacion: string;
  areasConocimiento: AreaConocimientoDetalle[];
  biografia: string | null;
  areasConocimientoTema: AreaConocimientoDetalle[];
}

export interface AreaConocimientoDetalle {
  areaId: number;
  areaNombre: string;
  subAreas: SubAreaDetalle[];
}

export interface SubAreaDetalle {
  subAreaId: number;
  subAreaNombre: string;
}
