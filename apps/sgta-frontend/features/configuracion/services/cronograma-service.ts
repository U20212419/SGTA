import axiosInstance from "@/lib/axios/axios-instance";
import { Cronograma } from "../types/cronograma";

export const cronogramaService = {
  /**
   * Subir un nuevo cronograma con archivo PDF
   */
  subirCronograma: async (
    etapaFormativaXCicloId: number,
    titulo: string,
    descripcion: string | undefined,
    archivo: File
  ): Promise<number> => {
    const formData = new FormData();
    formData.append("etapaFormativaXCicloId", etapaFormativaXCicloId.toString());
    formData.append("titulo", titulo);
    if (descripcion) {
      formData.append("descripcion", descripcion);
    }
    formData.append("archivo", archivo);

    const response = await axiosInstance.post<number>("/cronograma/subir", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  },

  /**
   * Obtener el cronograma actual de una etapa formativa x ciclo
   */
  obtenerCronogramaActual: async (
    etapaFormativaXCicloId: number
  ): Promise<Cronograma | null> => {
    const response = await axiosInstance.get<Cronograma | null>("/cronograma/actual", {
      params: { etapaFormativaXCicloId },
    });

    return response.data;
  },

  /**
   * Listar historial de cronogramas de una etapa formativa x ciclo
   */
  listarHistorial: async (
    etapaFormativaXCicloId: number
  ): Promise<Cronograma[]> => {
    const response = await axiosInstance.get<Cronograma[]>("/cronograma/historial", {
      params: { etapaFormativaXCicloId },
    });

    return response.data;
  },

  /**
   * Marcar un cronograma como actual
   */
  marcarComoActual: async (cronogramaId: number): Promise<void> => {
    await axiosInstance.put(`/cronograma/marcar-actual/${cronogramaId}`);
  },

  /**
   * Eliminar un cronograma (soft delete)
   */
  eliminar: async (cronogramaId: number): Promise<void> => {
    await axiosInstance.delete(`/cronograma/${cronogramaId}`);
  },

  /**
   * Obtener URL de CloudFront para visualizar el PDF
   */
  obtenerUrlCloudFront: async (rutaArchivo: string): Promise<string> => {
    const rutaBase64 = window.btoa(rutaArchivo);
    const response = await axiosInstance.get<string>(
      `/cronograma/url-cloudfront/${rutaBase64}`
    );

    return response.data;
  },
};
