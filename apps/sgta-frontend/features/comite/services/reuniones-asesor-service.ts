import axiosInstance from "@/lib/axios/axios-instance";
import { ReunionDto } from "../dtos/ReunionDto";
import { ReunionesXUsuariosDto } from "../dtos/ReunionesXUsuariosDto";
import { UsuarioXReunionDto } from "../dtos/UsuarioXReunionDto";

export const getReunionesXUsuario = async (usuarioId: number): Promise<UsuarioXReunionDto[]> => {
  const res = await axiosInstance.get(`/reuniones/usuario/${usuarioId}`);
  return res.data;
};

export const getReunionesXAlumno = async (): Promise<ReunionesXUsuariosDto[]> => {
  const res = await axiosInstance.get("/reuniones/asesor-alumno");
  console.log("res completa:", res);
  return res.data;
};

export const getReunionPorId = async (reunionId: number): Promise<ReunionDto> => {
  const res = await axiosInstance.get(`/reuniones/${reunionId}`);
  return res.data;
};


