import axiosInstance from "@/lib/axios/axios-instance";
import { AxiosError } from "axios";

export interface SolicitarPostulacionJuradoPayload {
  temaId: number;
  comentario?: string;
  userId: number;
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