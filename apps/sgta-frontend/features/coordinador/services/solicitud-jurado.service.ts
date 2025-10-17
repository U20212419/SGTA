import axiosInstance from "@/lib/axios/axios-instance";
import { SolicitudPostulacionJurado, DetalleSolicitanteJurado } from "../types/solicitud-jurado.types";

/**
 * Obtiene todas las solicitudes de postulación de jurado (tipo_solicitud_id = 11)
 * Solo accesible para coordinadores
 * @returns Lista de solicitudes de postulación
 */
export const obtenerSolicitudesPostulacionJurado = async (): Promise<
  SolicitudPostulacionJurado[]
> => {
  const response = await axiosInstance.get<SolicitudPostulacionJurado[]>(
    "/jurado/solicitudes-postulacion"
  );
  return response.data;
};

/**
 * Obtiene el detalle completo de un solicitante para una postulación de jurado
 * @param usuarioId - ID del usuario solicitante
 * @param temaId - ID del tema al que se postula
 * @returns Detalle del solicitante con biografía, áreas y sub-áreas de conocimiento
 */
export const obtenerDetalleSolicitante = async (
  usuarioId: number,
  temaId: number
): Promise<DetalleSolicitanteJurado> => {
  const response = await axiosInstance.get<DetalleSolicitanteJurado>(
    `/jurado/solicitudes-postulacion/solicitante/${usuarioId}/tema/${temaId}`
  );
  return response.data;
};

/**
 * Rechaza una solicitud de postulación de jurado
 * @param solicitudId - ID de la solicitud a rechazar
 */
export const rechazarSolicitudJurado = async (
  solicitudId: number
): Promise<void> => {
  await axiosInstance.patch(
    `/jurado/solicitudes-postulacion/${solicitudId}/rechazar`
  );
};

/**
 * Aprueba una solicitud de postulación de jurado
 * @param solicitudId - ID de la solicitud a aprobar
 */
export const aprobarSolicitudJurado = async (
  solicitudId: number
): Promise<void> => {
  await axiosInstance.patch(
    `/jurado/solicitudes-postulacion/${solicitudId}/aprobar`
  );
};

/**
 * Asigna un jurado a un tema
 * @param data - Datos para asignar jurado (usuarioId, temaId, rolId)
 */
export const asignarJuradoATema = async (data: {
  usuarioId: number;
  temaId: number;
  rolId: number;
}): Promise<void> => {
  await axiosInstance.post("/jurado/asignar-tema", data);
};
