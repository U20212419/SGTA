import axiosInstance from "@/lib/axios/axios-instance";
import { EtapaFormativaDto } from "../dtos/EtapaFormativaDto";


export const getEtapasFormativasDelCoordinador = async (
  usuarioId: number
): Promise<EtapaFormativaDto[]> => {
  const response = await axiosInstance.get(`/etapas-formatiaxiosvas/listarActivasPorCoordinador/${usuarioId}`);
  return response.data;
};
