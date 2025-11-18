import axiosInstance from "@/lib/axios/axios-instance";
import { Roadmap } from "../types/roadmap";

export const roadmapService = {
  /**
   * Subir un nuevo roadmap con archivo PNG
   */
  subirRoadmap: async (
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

    const response = await axiosInstance.post<number>("/roadmap/subir", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  },

  /**
   * Obtener el roadmap actual de una etapa formativa x ciclo
   */
  obtenerRoadmapActual: async (
    etapaFormativaXCicloId: number
  ): Promise<Roadmap | null> => {
    const response = await axiosInstance.get<Roadmap | null>("/roadmap/actual", {
      params: { etapaFormativaXCicloId },
    });

    return response.data;
  },

  /**
   * Listar historial de roadmaps de una etapa formativa x ciclo
   */
  listarHistorial: async (
    etapaFormativaXCicloId: number
  ): Promise<Roadmap[]> => {
    const response = await axiosInstance.get<Roadmap[]>("/roadmap/historial", {
      params: { etapaFormativaXCicloId },
    });

    return response.data;
  },

  /**
   * Marcar un roadmap como actual
   */
  marcarComoActual: async (roadmapId: number): Promise<void> => {
    await axiosInstance.put(`/roadmap/marcar-actual/${roadmapId}`);
  },

  /**
   * Eliminar un roadmap (soft delete)
   */
  eliminar: async (roadmapId: number): Promise<void> => {
    await axiosInstance.delete(`/roadmap/${roadmapId}`);
  },

  /**
   * Obtener URL de CloudFront para visualizar la imagen
   */
  obtenerUrlCloudFront: async (rutaImagen: string): Promise<string> => {
    const rutaBase64 = window.btoa(rutaImagen);
    const response = await axiosInstance.get<string>(
      `/roadmap/url-cloudfront/${rutaBase64}`
    );

    return response.data;
  },
};
