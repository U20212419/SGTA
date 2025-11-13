//import { useAuthStore } from "@/features/auth";
import {
  AreaConocimiento,
  Carrera,
  Subareas,
  TemaCreateLibre,
  TemaSimilitud,
  Usuario,
} from "@/features/temas/types/temas/entidades";

import { useAuthStore } from "@/features/auth/store/auth-store";
import axiosInstance from "@/lib/axios/axios-instance";

const baseUrl = process.env.NEXT_PUBLIC_API_URL;
const { idToken } = useAuthStore.getState();

//listar areas asesor
export async function fetchAreaConocimientoFindByUsuarioId(
  usuarioId: number,
): Promise<AreaConocimiento[]> {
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

//listar subareas por area conocimiento
export async function fetchSubareasPorAreaConocimiento(
  areaId: number,
): Promise<Subareas[]> {
  try {
    const response = await axiosInstance.get(
      `/subAreaConocimiento/list/${areaId}`
    );
    if (!response.data) {
      throw new Error("Error al obtener las SubAreas de conocimiento.");
    }

    const data = response.data;

    return data;
  } catch (error) {
    console.error("La página no responde.", error);
    throw error;
  }
}

export async function fetchUsuariosFindById(
  usuarioId: number,
): Promise<Usuario> {
  try {
    const response = await axiosInstance.get("/usuario/findById", {
      params: { idUsuario: usuarioId },
    });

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

export async function obtenerCarrerasPorUsuario(): Promise<Carrera[]> {
  try {
    const response = await axiosInstance.get(
      "/usuario/carreras"
    );

    if (!response.data) {
      throw new Error("Error al obtener las carreras del usuario");
    }

    const data = response.data;
    console.log(data);
    return data;
  } catch (error) {
    console.error(
      "La página no responde. No se obtuvieron las carreras.",
      error,
    );
    throw error;
  }
}

export async function fetchTemasAPI(rol: string, estado: string) {
  try {
    console.log({ idToken });
    const response = await axiosInstance.get(
      `/temas/listarTemasPorUsuarioRolEstado?rolNombre=${rol}&estadoNombre=${estado}`
    );

    if (!response.data) {
      throw new Error("Error al obtener los temas del usuario");
    }

    const data = response.data;
    return data;
  } catch (error) {
    console.error("La página no responde. No se obtuvieron los temas.", error);
    throw error;
  }
}

export async function buscarTema(idTema: number) {
  try {
    console.log(`${baseUrl}/temas/buscarTemaPorId?idTema=${idTema}`);
    const response = await axiosInstance.get(
      `/temas/buscarTemaPorId?idTema=${idTema}`
    );

    if (!response.data) {
      throw new Error("Error al obtener el tema");
    }

    const data = response.data;
    return data;
  } catch (error) {
    console.error("La página no responde. No se obtuvo el tema..", error);
    throw error;
  }
}

export async function obtenerObservacionesTema() {
  try {
    const response = await axiosInstance.get(
      "/temas/listarSolicitudesPendientesTemaAlumnos"
    );

    if (!response.data) {
      throw new Error("Error al obtener las observaciones.");
    }

    const data = response.data;
    return data;
  } catch (error) {
    console.error(
      "La página no responde. No se obtuvieron las observaciones del tema.",
      error,
    );
    throw error;
  }
}

export async function crearTemaLibre(
  tema: TemaCreateLibre,
  similares: TemaSimilitud[] = [],
  forzarGuardar: boolean = false,
) {
  try {
    const response = await axiosInstance.post("/temas/crearTemaLibre", tema);

    if (!response.data) {
      throw new Error("Error al insertar el tema.");
    }

    const temaId = response.data;
    console.log("Tema creado con ID:", temaId);

    if (forzarGuardar && similares.length > 0) {
      try {
        const similitudesPayload = similares.map((sim) => ({
          tema: { id: temaId },
          temaRelacion: { id: sim.tema.id },
          porcentajeSimilitud: sim.similarityScore,
        }));

        const resSim = await axiosInstance.post(
          "/temas/guardarSimilitudes",
          similitudesPayload
        );
        if (!resSim.data) {
          throw new Error("Error al insertar las similitudes");
        }
      } catch (error) {
        console.error("Error al guardar similitudes:", error);
        throw new Error("Error al guardar similitudes del tema.");
      }
    }
    return;
  } catch (error) {
    console.error(
      "La página no responde. No se pudo registrar el tema libre.",
      error,
    );
    throw error;
  }
}

export async function verificarSimilitudTema(body: {
  id: number;
  titulo: string;
  resumen: string;
  objetivos: string;
  palabrasClaves: string[];
  estadoTemaNombre: string;
}) {
  try {
    console.log("Verificando similitud del tema:", body);
    const res = await axiosInstance.post("/temas/findSimilar?threshold=75.0", body);
    const data = res.data;
    if (!res.data) {
      throw new Error("Error al verificar similitud del tema.");
    }
    return data;
  } catch (err) {
    console.error("Error al verificar similitud:", err);
    throw new Error("Error al verificar similitud del tema.");
  }
}

export async function EliminarTema(idTema: number, comment: string = "") {
  try {
    console.log(idTema);
    await axiosInstance.post("/temas/deleteTema", {
      temaId: idTema,
      motivo: comment
    });
    return true;
  } catch (error) {
    console.error("La página no responde. No se pudo eliminar el tema.", error);
    throw error;
  }
}

export async function SolicitarEliminarTema(idTema: number) {
  try {
    const response = await axiosInstance.post("/solicitudes/solicitarDeleteTema", idTema);

    if (!response.data) {
      throw new Error("Error al solicitar la eliminación del tema.");
    }

    return true;
  } catch (error) {
    console.error("La página no responde. No se pudo solicitar la eliminación del tema.", error);
    throw error;
  }
}

export async function editarTema(body: TemaCreateLibre) {
  try {
    const res = await axiosInstance.post("/temas/actualizarTemaLibre", body);

    // Verificar si la respuesta fue exitosa antes de intentar parsearla
    if (!res.data) {
      const errorData = res.data; // Parsear el mensaje de error si no fue exitoso
      throw new Error(errorData.message || "Error al editar el tema.");
    }

    // Parsear la respuesta solo si es exitosa
    const data = res.data;
    return data;
  } catch (err) {
    console.error("Error al editar tema:", err);
    throw new Error("Error al editar el tema.");
  }
}

export async function obtenerHistorialTema(idTema: number) {
  try {
    const response = await axiosInstance.get(
      `/temas/${idTema}/historial`
    );

    if (!response.data) {
      throw new Error("Error al obtener el historial del tema.");
    }

    const data = response.data;
    return data;
  } catch (error) {
    console.error(
      "La página no responde. No se pudo obtener el historial.",
      error,
    );
    throw error;
  }
}

export async function fetchDeletedTopics(
  offset: number = 0,
  limit: number = 100,
) {
  try {
    const { data } = await axiosInstance.get(
      "/temas/listDeletedTopics",
      {
        params: { offset, limit },
      },
    );
    return data;
  } catch (error) {
    console.error("Error fetching deleted topics:", error);
    throw error;
  }
}