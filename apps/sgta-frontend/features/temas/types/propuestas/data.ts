import {
  Area,
  Proyecto_M,
  SubAreaConocimiento,
  Usuario,
} from "@/features/temas/types/propuestas/entidades";

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

import { useAuthStore } from "@/features/auth/store/auth-store";
import axiosInstance from "@/lib/axios/axios-instance";
const { idToken } = useAuthStore.getState();

export async function fetchTemasPropuestosAlAsesor(
  titulo?: string,
  limit?: number,
  offset?: number,
): Promise<Proyecto_M[]> {
  try {
    const params = new URLSearchParams();

    params.append("titulo", titulo != null ? titulo?.toString() : "");
    params.append("limit", limit != null ? limit.toString() : "50");
    params.append("offset", offset != null ? offset.toString() : "0");
    console.log(
      `${baseUrl}/temas/listarTemasPropuestosAlAsesor?${params.toString()}`,
    );
    console.log({ idToken });
    const response = await axiosInstance.get(
      `/temas/listarTemasPropuestosAlAsesor?${params.toString()}`
    );

    if (!response.data) {
      throw new Error("Error al obtener los temas.");
    }

    const data = response.data;

    const updatedData = await Promise.all(
      data.map(async (item: Proyecto_M) => {
        // Crear un array para almacenar los estudiantes y areas
        const estudiantes = [];
        const subAreas = [];

        for (const idEstudiante of item?.tesistas?.map(
          (item: Usuario) => item.id,
        ) || []) {
          const estudiante = await fetchUsuariosFindById(idEstudiante);
          estudiantes.push(estudiante);
        }

        for (const idSubArea of item.subareas.map(
          (item: SubAreaConocimiento) => item.id,
        ) || []) {
          const area = await fetchSubAreaConocimientoFindById(idSubArea);
          subAreas.push(area);
        }

        return {
          ...item,
          tipo: "directa",
          estudiantes: estudiantes,
          subAreas: subAreas,
        };
      }),
    );

    return updatedData;
  } catch (error) {
    console.error("La página no responde.", error);
    throw error;
  }
}

export async function fetchTemasPropuestosPorSubAreaConocimiento(
  subAreas: SubAreaConocimiento[],
  titulo?: string,
  limit?: number,
  offset?: number,
): Promise<Proyecto_M[]> {
  try {
    const params = new URLSearchParams();
    const idsSubAreas = subAreas.map((item) => item.id);
    // Agregar múltiples valores para el mismo parámetro
    idsSubAreas.forEach((id) => params.append("subareaIds", id.toString()));

    if (titulo) params.append("titulo", titulo);
    params.append("limit", limit ? limit.toString() : "10");
    params.append("offset", offset ? offset.toString() : "0");

    const response = await axiosInstance.get(
      `/temas/listarTemasPropuestosPorSubAreaConocimiento?${params.toString()}`
    );

    if (!response.data) {
      throw new Error("Error al obtener los temas.");
    }

    const data = response.data;

    const updatedData = await Promise.all(
      data.map(async (item: Proyecto_M) => {
        // Crear un array para almacenar los estudiantes y areas
        const estudiantes = [];
        const subAreas = [];

        for (const idEstudiante of item?.tesistas?.map(
          (item: Usuario) => item.id,
        ) || []) {
          const estudiante = await fetchUsuariosFindById(idEstudiante);
          estudiantes.push(estudiante);
        }

        for (const idSubArea of item.subareas.map(
          (item: SubAreaConocimiento) => item.id,
        ) || []) {
          const area = await fetchSubAreaConocimientoFindById(idSubArea);
          subAreas.push(area);
        }

        return {
          ...item,
          tipo: "general",
          estudiantes: estudiantes,
          subAreas: subAreas,
        };
      }),
    );

    return updatedData;
  } catch (error) {
    console.error("La página no responde.", error);
    throw error;
  }
}

export async function fetchUsuariosFindById(
  usuarioId: number,
): Promise<Usuario> {
  try {
    const response = await axiosInstance.get(
      `/usuario/findById?idUsuario=${usuarioId}`
    );

    if (!response.data) {
      throw new Error("Error al obtener los usuarios.");
    }

    const data = response.data;

    return data;
  } catch (error) {
    console.error("La página no responde.", error);
    throw error;
  }
}

export async function fetchAreaConocimientoFindByUsuarioId(
  usuarioId: number,
): Promise<Area[]> {
  try {
    const response = await axiosInstance.get(
      `/areaConocimiento/listarPorUsuario?usuarioId=${usuarioId}`
    );

    if (!response.data) {
      throw new Error("Error al obtener las áreas de conocimiento.");
    }

    const data = response.data;

    return data;
  } catch (error) {
    console.error("La página no responde.", error);
    throw error;
  }
}

export async function fetchSubAreaConocimientoFindByUsuarioId(
  usuarioId: number,
): Promise<SubAreaConocimiento[]> {
  try {
    const response = await axiosInstance.get(
      `/subAreaConocimiento/listarPorUsuario?usuarioId=${usuarioId}`
    );

    if (!response.data) {
      throw new Error("Error al obtener las áreas de conocimiento.");
    }

    const data = response.data;

    return data;
  } catch (error) {
    console.error("La página no responde.", error);
    throw error;
  }
}

export async function fetchSubAreaConocimientoFindById(
  areaId: number,
): Promise<SubAreaConocimiento> {
  try {
    const response = await axiosInstance.get(
      `/subAreaConocimiento/findById?idSubArea=${areaId}`
    );

    if (!response.data) {
      throw new Error("Error al obtener las sub-áreas de conocimiento.");
    }

    const data = response.data;

    return data;
  } catch (error) {
    console.error("La página no responde.", error);
    throw error;
  }
}

export async function postularTemaPropuestoGeneral(
  idAlumno: number,
  idTema: number,
  comentario: string,
) {
  try {
    const response = await axiosInstance.post(
      `/temas/postularAsesorTemaPropuestoGeneral?idAlumno=${idAlumno}&idTema=${idTema}&comentario=${encodeURIComponent(comentario)}`
    );

    if (!response.data) {
      throw new Error("Error al postular al tema.");
    }

    console.log("Postulación general realizada con éxito.");
  } catch (error) {
    console.error("Error en la solicitud:", error);
  }
}

export async function enlazarTesistasATemaPropuestoDirecta(
  usuariosId: number[],
  temaId: number,
  comentario: string,
) {
  try {
    const response = await axiosInstance.post(
      `/temas/enlazarTesistasATemaPropuestDirecta`,
      {
        usuariosId,
        temaId,
        comentario,
      }
    );

    if (!response.data) {
      throw new Error("Error al aceptar el tema.");
    }

    console.log("Aceptación realizada con éxito.");
  } catch (error) {
    console.error("Error en la solicitud:", error);
  }
}

export async function rechazarTema(
  alumnoId: number,
  temaId: number,
  comentario: string,
) {
  try {
    const response = await axiosInstance.post(
      `/temas/rechazarTemaPropuestaDirecta?alumnoId=${alumnoId}&comentario=${encodeURIComponent(comentario)}&temaId=${temaId}`
    );

    if (!response.data) {
      throw new Error("Error al rechazar el tema.");
    }

    console.log("Rechazo realizado con éxito.");
  } catch (error) {
    console.error("Error en la solicitud:", error);
  }
}

export async function buscarUsuarioPorToken() {
  try {
    const response = await axiosInstance.get(
      `/usuario/getInfoUsuarioLogueado`
    );
    console.log({ idToken });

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

export async function buscarTemasSimilaresALaPropuesta(temaId: number) {
  try {
    const response = await axiosInstance.get(
      `/temas/${temaId}/similares`
    );

    if (!response.data) {
      throw new Error("Error al obtener los temas similares.");
    }

    const data = response.data;

    return data;
  } catch (error) {
    console.error(
      "La página no responde para listar los temas similares.",
      error,
    );
    throw error;
  }
}
