// hooks/useEtapasFormativas.ts
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/lib/axios/axios-instance";

export interface EtapaFormativa {
  id: number;
  nombre: string;
}

export const useEtapasFormativas = () => {
  return useQuery<EtapaFormativa[]>({
    queryKey: ["etapas-formativas"],
    queryFn: async () => {
      const response = await axiosInstance.get("/reportes/etapas-formativas");
      return response.data;
    },
    staleTime: 1000 * 60 * 5, // cache por 5 minutos
  });
};
