import {
  Postulacion,
  TemaDto,
} from "@/features/temas/types/postulaciones/entidades";

import { useAuthStore } from "@/features/auth/store/auth-store";
import axiosInstance from "@/lib/axios/axios-instance";
const { idToken } = useAuthStore.getState();

export async function fetchPostulacionesAlAsesor(
  debouncedSearchTerm: string,
  debounceEstado: string,
  debounceFechaFin: string,
  limit: number,
  offset: number,
): Promise<Postulacion[]> {
  try {
    const response = await axiosInstance.get(
      `/temas/listarPostuladosTemaLibre?busqueda=${debouncedSearchTerm}&estado=${debounceEstado}&fechaLimite=${debounceFechaFin}&limit=${limit}&offset=${offset}`
    );

    if (!response.data) {
      throw new Error("Error al obtener las postulaciones.");
    }

    const data = response.data;

    return data;
  } catch (error) {
    console.error("La página no responde.", error);
    throw error;
  }
}

export async function buscarUsuarioPorToken() {
  try {
    const response = await axiosInstance.get(
      `/usuario/getInfoUsuarioLogueado`
    );

    if (!response.data) {
      throw new Error("Error al obtener el usuario.");
    }

    const data = response.data;

    return data;
  } catch (error) {
    console.error(
      "La página no responde. No se pudo encontrar al usuario.",
      error,
    );
    throw error;
  }
}

export async function rechazarPostulacionDeAlumno(tema: TemaDto) {
  try {
    const response = await axiosInstance.put(
      `/temas/rechazarPostulacionAlumnoTemaLibre`,
      tema
    );

    if (!response.data) {
      throw new Error("Error al rechazar la postulación.");
    }

    console.log("Postulación rechazada correctamente");
  } catch (error) {
    console.error(
      "La página no responde. No se pudo rechazar la postulación.",
      error,
    );
    throw error;
  }
}

export async function aceptarPostulacionDeAlumno(tema: TemaDto) {
  try {
    const response = await axiosInstance.put(
      `/temas/aceptarPostulacionAlumnoTemaLibre`,
      tema
    );

    if (!response.data) {
      throw new Error("Error al aceptar la postulación.");
    }

    console.log("Postulación aceptada correctamente");
  } catch (error) {
    console.error(
      "La página no responde. No se pudo aceptar la postulación.",
      error,
    );
    throw error;
  }
}

export async function contarPostulacionesAlAsesor(
  debouncedSearchTerm: string,
  debounceEstado: string,
  debounceFechaFin: string,
): Promise<number> {
  try {
    const response = await axiosInstance.get(
      `/temas/contarPostuladosAlumnosTemaLibreAsesor?busqueda=${debouncedSearchTerm}&estado=${debounceEstado}&fechaLimite=${debounceFechaFin}`
    );

    if (!response.data) {
      throw new Error("Error al obtener las postulaciones.");
    }

    const data = response.data;

    return data;
  } catch (error) {
    console.error("La página no responde.", error);
    throw error;
  }
}
