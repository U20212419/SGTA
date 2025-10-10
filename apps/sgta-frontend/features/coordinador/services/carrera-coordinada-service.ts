import axiosInstance from "@/lib/axios/axios-instance";
import { CarreraDto } from "../dtos/CarreraDto";

export const getCarreraCoordinadaPorUsuario = async (usuarioId: number): Promise<CarreraDto> => {
  const response = await axiosInstance.get(`/carrera/coordinada-por-usuario/${usuarioId}`);
  return response.data;
};