import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/lib/axios/axios-instance";

export interface ReporteNota {
  temaId: number;
  tema: string;
  asesor: string;
  alumnos: string[];
  notasEntregables: Record<string, number | null>;
}

interface UseReporteNotasParams {
  etapaFormativaId: number | null;
  cicloNombre: string | null;
}

export const useReporteNotas = ({ etapaFormativaId, cicloNombre }: UseReporteNotasParams) => {
  return useQuery<ReporteNota[]>({
    queryKey: ["reporte-notas", etapaFormativaId, cicloNombre],
    queryFn: async () => {
      const response = await axiosInstance.get("/reportes/notas-entregables", {
        params: {
          etapaFormativaId,
          cicloNombre,
        },
      });
      return response.data;
    },
    enabled: !!etapaFormativaId && !!cicloNombre,
  });
};
