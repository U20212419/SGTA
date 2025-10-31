/**
 * Tipo para las solicitudes de postulación realizadas por un jurado
 * Coincide con la estructura retornada por listar_solicitudes_jurado()
 */
export interface SolicitudJurado {
  solicitudId: number;
  temaId: number;
  tituloTema: string;
  estadoSolicitud: string; // PENDIENTE, ACEPTADA, RECHAZADA
  nombreEstudiante: string;
  estudianteId: string;
}
