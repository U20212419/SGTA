import axios from "axios";

import axiosInstance from "@/lib/axios/axios-instance";

import {
  DisponibilidadJurado,
  RegistrarDisponibilidadJuradoPayload,
} from "../types/disponibilidad.types";

const mapDisponibilidades = (data: DisponibilidadJurado[]) =>
  data.map((item) => ({
    ...item,
    fecha: item.fecha ?? "",
    horaInicio: item.horaInicio ?? "",
    horaFin: item.horaFin ?? "",
    estado: item.estado ?? "",
  }));

export const listarDisponibilidadesJurado = async (): Promise<
  DisponibilidadJurado[]
> => {
  const fetchFrom = async (url: string) => {
    const response = await axiosInstance.get<DisponibilidadJurado[]>(url);
    return mapDisponibilidades(response.data);
  };

  try {
    return await fetchFrom("/jurado/disponibilidad/mis");
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      if (status === 404 || status === 405) {
        try {
          return await fetchFrom("/jurado/disponibilidad/mis");
        } catch (fallbackError) {
          console.error(
            "Error al listar disponibilidades del jurado (fallback):",
            fallbackError,
          );
          return [];
        }
      }
    }

    console.error("Error al listar disponibilidades del jurado:", error);
    return [];
  }
};

export const registrarDisponibilidadJurado = async (
  payload: RegistrarDisponibilidadJuradoPayload,
) => {
  try {
    const response = await axiosInstance.post(
      "/jurado/disponibilidad",
      payload,
    );

    return response.data;
  } catch (error) {
    const message =
      axios.isAxiosError(error) &&
      (error.response?.data?.mensaje || error.response?.data?.message)
        ? (error.response?.data?.mensaje || error.response?.data?.message)
        : "No se pudo registrar la disponibilidad. Inténtalo nuevamente.";

    console.error("Error al registrar disponibilidad del jurado:", error);
    throw new Error(message);
  }
};