import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/lib/axios/axios-instance";

export interface Tema {
  id: number;
  titulo: string;
  asesor: string;
  alumnos: string[];
}

export interface Entregable {
  id: number;
  nombre: string;
}

export interface Nota {
  temaId: number;
  entregableId: number;
  nota: number | null;
}

export interface ReporteNotasResponse {
  temas: Tema[];
  entregables: Entregable[];
  notas: Nota[];
}

interface UseReporteNotasParams {
  etapaFormativaId: number | null;
  cicloNombre: string | null;
}

export const useReporteNotas = ({ etapaFormativaId, cicloNombre }: UseReporteNotasParams) => {
  return useQuery<ReporteNotasResponse>({
    queryKey: ["reporte-notas", etapaFormativaId, cicloNombre],
    queryFn: async () => {
      const response = await axiosInstance.get("/reportes/notas", {
        params: {
          etapaFormativaId,
          cicloNombre,
        },
      });
      return response.data;
    },
    enabled: !!etapaFormativaId && !!cicloNombre, // solo se ejecuta si hay ambos
    staleTime: 1000 * 60 * 5,
  });
};
