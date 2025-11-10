import axiosInstance from "@/lib/axios/axios-instance";
import { AxiosError } from "axios";

export interface SolicitarPostulacionJuradoPayload {
  temaId: number;
  comentario?: string;
  userId: number;
}

export interface VerificarLimiteJuradosResponse {
  puedePostular: boolean;
  cantidadJuradosActuales: number;
  limiteMaximoJurados: number;
  mensaje: string;
}

export interface VerificarLimiteProyectosJuradoResponse {
  puedePostular: boolean;
  mensaje: string;
}

export async function solicitarPostulacionJurado({
  temaId,
  comentario,
  userId,
}: SolicitarPostulacionJuradoPayload): Promise<void> {
  try {
    await axiosInstance.post(`/jurado/temas/${temaId}/postulaciones`, {
      comentario,
      userId,
    });
  } catch (error) {
    console.error("Error al enviar solicitud", error);
    // Re-lanzar el error para que el componente pueda manejarlo
    throw error;
  }
}

export async function verificarLimiteJuradosPorTema(
  temaId: number
): Promise<VerificarLimiteJuradosResponse> {
  try {
    const response = await axiosInstance.get<VerificarLimiteJuradosResponse>(
      `/jurado/temas/${temaId}/verificar-limite-jurados`
    );
    return response.data;
  } catch (error) {
    console.error("Error al verificar límite de jurados:", error);
    // En caso de error, permitir la postulación (fail-open)
    return {
      puedePostular: true,
      cantidadJuradosActuales: 0,
      limiteMaximoJurados: 5,
      mensaje: "No se pudo verificar el límite de jurados",
    };
  }
}

export async function verificarLimiteProyectosPorJurado(): Promise<VerificarLimiteProyectosJuradoResponse> {
  try {
    const response = await axiosInstance.get<VerificarLimiteProyectosJuradoResponse>(
      `/jurado/verificar-limite-proyectos`
    );
    return response.data;
  } catch (error) {
    console.error("Error al verificar límite de proyectos por jurado:", error);
    // En caso de error, permitir la postulación (fail-open)
    return {
      puedePostular: true,
      mensaje: "No se pudo verificar el límite de proyectos",
    };
  }
}
