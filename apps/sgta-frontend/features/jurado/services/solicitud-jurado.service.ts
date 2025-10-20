import axiosInstance from "@/lib/axios/axios-instance";
import { SolicitudJurado } from "../types/solicitud-jurado.types";

/**
 * Obtiene todas las solicitudes de postulación realizadas por el jurado autenticado
 * @returns Lista de solicitudes del jurado
 */
export const obtenerMisSolicitudesJurado = async (): Promise<SolicitudJurado[]> => {
  const response = await axiosInstance.get<SolicitudJurado[]>(
    "/jurado/mis-solicitudes"
  );
  return response.data;
};
