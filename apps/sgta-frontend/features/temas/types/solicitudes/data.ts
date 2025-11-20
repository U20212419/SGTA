import { Carrera, Tema } from "@/features/temas/types/temas/entidades";
import axiosInstance from "@/lib/axios/axios-instance";
import { EstadoTemaNombre } from "../temas/enums";
import { CicloVigencia, SolicitudDetalle, SolicitudGeneral, SolicitudInscripcionTema, SolicitudTema, TemaSimilar } from "./entities";
import { StatusSolicitudCambioTema } from "./enums";
import { PageResponse } from "@/features/configuracion/services/etapa-formativa-ciclo";

/**
 * 1) Obtener las carreras (y el ID implícito del usuario) de un miembro del comité
 *    GET /usuario/{usuarioId}/carreras
 */
export async function fetchCarrerasMiembroComite(): Promise<Carrera[]> {
  const { data } = await axiosInstance.get<Carrera[]>("/usuario/carreras");
  return data;
}

/**
 * 2) Listar temas pendientes de aprobación de tipo "Inscripción de tema"
 *    GET /temas/listarTemasPorCarrera/{carreraId}/{estado}
 */
export async function listarTemasPorCarreraDeprecated(
  carreraId: number,
  estado: EstadoTemaNombre,
  limit: number = 100,
  offset: number = 0,
): Promise<Tema[]> {
  const { data } = await axiosInstance.get<Tema[]>(
    `/temas/listarTemasPorCarrera/${carreraId}/${estado}`,
    {
      params: { limit, offset },
    },
  );
  return data;
}

export async function listarTemasPorCarrera(
  carreraId: number,
  estado: EstadoTemaNombre | null,
  limit: number = 100,
  offset: number = 0,
  titulo?: string,
  areaId?: number,
  user?: {
    nombreUsuario?: string;
    primerApellidoUsuario?: string;
    segundoApellidoUsuario?: string;
  },
  activo: boolean = true,
): Promise<Tema[]> {
  const { data } = await axiosInstance.get<Tema[]>("/temas/filtradoCompleto", {
    params: {
      titulo: titulo ?? "",
      estadoNombre: estado,
      carreraId,
      areaId: areaId ?? "",
      nombreUsuario: user?.nombreUsuario ?? "",
      primerApellidoUsuario: user?.primerApellidoUsuario ?? "",
      segundoApellidoUsuario: user?.segundoApellidoUsuario ?? "",
      limit,
      offset,
      activo
    },
  });
  return data;
}


interface PaginationSolicitudesInscripcionTemasParams {
  page: number;
  size: number;
}

interface SearchParamsSolicitudesInscripcionTemas {
  criterioBusqueda?: string;
  estadoNombre: EstadoTemaNombre;
  cicloId?: number;
  areaConocimientoId?: number;
  subAreaConocimientoId?: number;
}

export async function listarSolicitudesInscripcionTemasPorCarrera(
  searchParams: SearchParamsSolicitudesInscripcionTemas,
  paginationParams?: PaginationSolicitudesInscripcionTemasParams
): Promise<PageResponse<SolicitudInscripcionTema>> {
  const { data } = await axiosInstance.get<PageResponse<SolicitudInscripcionTema>>("/temas/filtradoCompletoSolicitudInscripcionTemas", {
    params: {
      criterioBusqueda: searchParams.criterioBusqueda ?? "",
      estadoNombre: searchParams.estadoNombre ?? "",
      cicloId: searchParams.cicloId ?? 0,
      areaConocimientoId: searchParams.areaConocimientoId ?? 0,
      subAreaConocimientoId: searchParams.subAreaConocimientoId ?? 0,
      page: paginationParams?.page ?? 0,
      size: paginationParams?.size ?? 10
    },
  });
  return data;
}

export async function listarTodosLosCiclosIndicaVigentes (
): Promise<CicloVigencia[]> {
  const response  = await axiosInstance.get<CicloVigencia[]>("/ciclos/listarTodosLosCiclosIndicaVigentes");
  return response.data;
}


export enum TipoSolicitudCambioTema {
  TODOS = "all",
  TITULO = "Solicitud de cambio de título",
  RESUMEN = "Solicitud de cambio de resumen",
  OBJETIVOS = "Solicitud de cambio de objetivos",
  AREAS = "Solicitud de cambio de área"
}

// constants.ts
export const tiposSolicitudCambioTema = {
  [TipoSolicitudCambioTema.TODOS]: {
    label: "Todos los tipos",
    value: TipoSolicitudCambioTema.TODOS
  },
  [TipoSolicitudCambioTema.TITULO]: {
    label: "Cambio de título",
    value: TipoSolicitudCambioTema.TITULO
  },
  [TipoSolicitudCambioTema.RESUMEN]: {
    label: "Cambio de resumen",
    value: TipoSolicitudCambioTema.RESUMEN
  },
  [TipoSolicitudCambioTema.OBJETIVOS]: {
    label: "Cambio de objetivos",
    value: TipoSolicitudCambioTema.OBJETIVOS
  },
  [TipoSolicitudCambioTema.AREAS]: {
    label: "Cambio de área",
    value: TipoSolicitudCambioTema.AREAS
  }

};


interface PaginationSolicitudesCambioTemasParams {
  page: number;
  size: number;
}

interface SearchParamsSolicitudesCambioTemas {
  criterioBusqueda?: string;
  estadoSolicitud: StatusSolicitudCambioTema;
  tipoSolicitud?: TipoSolicitudCambioTema;
  cicloId?: number;
  areaConocimientoId?: number;
  subAreaConocimientoId?: number;
}

export async function listarSolicitudesCambioTemasPorEstadoCriterioBusqueda(
  searchParams: SearchParamsSolicitudesCambioTemas,
  paginationParams?: PaginationSolicitudesCambioTemasParams
): Promise<PageResponse<SolicitudGeneral>> {
  const { data } = await axiosInstance.get<PageResponse<SolicitudGeneral>>(
    "/temas/listSolicitudesCambioTemaPorEstadoTipoSolicitud",
    {
      params: {
        criterioBusqueda: searchParams.criterioBusqueda ?? "",
        estadoSolicitud: searchParams.estadoSolicitud,
        cicloId: searchParams.cicloId ?? 0,
        areaConocimientoId: searchParams.areaConocimientoId ?? 0,
        subAreaConocimientoId: searchParams.subAreaConocimientoId ?? 0,
        tipoSolicitud: (searchParams.tipoSolicitud ?? "") === "all" ? "" : (searchParams.tipoSolicitud ?? ""),
        page: paginationParams?.page ?? 0,
        size: paginationParams?.size ?? 10
      },
    }
  );
  return data;
}

// Get tamaño
export async function lenTemasPorCarrera(
  carreraId: number,
  estado: EstadoTemaNombre,
): Promise<number> {
  const temas = await listarTemasPorCarrera(carreraId, estado, 2000, 0); // TODO: Debe traer un number
  return temas.length;
}


/**
 * Obtener temas similares a un tema dado
 * GET /temas/{temaId}/similares
 */
export async function fetchTemasSimilares(
  temaId: number,
): Promise<TemaSimilar[]> {
  const { data } = await axiosInstance.get<TemaSimilar[]>(
    `/temas/${temaId}/similares`,
  );
  return data;
}

/**
 * 3) Cambiar el estado de un tema (aprobar, rechazar u observar)
 *    PATCH /temas/CambiarEstadoTemaPorCoordinador
 */
export interface CambioEstadoPayload {
  tema: {
    id: number;
    estadoTemaNombre: EstadoTemaNombre;
  };
  usuarioSolicitud: {
    comentario: string;
  };
}

export async function cambiarEstadoTemaPorCoordinador(
  payload: CambioEstadoPayload,
): Promise<void> {
  await axiosInstance.patch("/temas/CambiarEstadoTemaPorCoordinador", payload);
}


/** */
export async function rechazarSolicitudEliminacionTema(
  payload: CambioEstadoPayload,
): Promise<void> {
  await axiosInstance.patch("/temas/rechazarSolicitudEliminacionTema", payload);
}


/**
 * 4) Eliminar un tema como coordinador
 *    DELETE /temas/{temaId}/eliminar?usuarioId=...
 */
export async function eliminarTemaPorCoordinador(
  temaId: number,
): Promise<void> {
  await axiosInstance.patch(`/temas/${temaId}/eliminar`);
}

/**
 * 5) Obtener un tema específico por su ID
 *    GET /temas/buscarTemaPorId?idTema=...
 *
 *    Ejemplo:
 *    GET http://localhost:5000/temas/buscarTemaPorId?idTema=22
 */
export async function buscarTemaPorId(idTema: number): Promise<Tema> {
  const { data } = await axiosInstance.get<Tema>("/temas/buscarTemaPorId", {
    params: { idTema },
  });
  console.log("Tema obtenido:", data);
  return data;
}
/**
 * 7) Crear solicitud de cambio de resumen
 *    POST /temas/solicitud/cambio-resumen/{tema_id}
 *    body: { usuarioSolicitud: { comentario: string } }
 */
export async function crearSolicitudCambioResumen(
  temaId: number,
  comentario: string,
): Promise<void> {
  await axiosInstance.post(`/temas/solicitud/cambio-resumen/${temaId}`, {
    usuarioSolicitud: {
      comentario,
    },
  });
}

/**
 * 6) Crear solicitud de cambio de título
 *    POST /temas/solicitud/cambio-titulo/{tema_id}
 *    body: { usuarioSolicitud: { comentario: string } }
 */
export async function crearSolicitudCambioTitulo(
  temaId: number,
  comentario: string,
): Promise<void> {
  await axiosInstance.post(`/temas/solicitud/cambio-titulo/${temaId}`, {
    usuarioSolicitud: {
      comentario,
    },
  });
}

/**
 * 8) Crear registro de revision
 *    POST /temas/revisionComite/{solicitudId}
 *    body: { revisionComite: { comentario: string } }
 */
export async function registrarComentarionComite(
  solicitudId: number,
  comentario: string,
): Promise<void> {
  const fechaHoraRegistro = new Date().toISOString(); 
  await axiosInstance.post(`/temas/revisionComite/${solicitudId}`, {
    revisionComite: {
      comentario,
      fechaHoraRegistro
    },
  });
}

/**
 * Obtener revisiones de una solicitud
 * GET /temas/{temaId}/similares
 */
export async function fetchRevisionesSolicitud(
  solicitudId: number,
): Promise<TemaSimilar[]> {
  const { data } = await axiosInstance.get<TemaSimilar[]>(
    `/temas/listaRevisionesComitePorSolicitud/${solicitudId}`,
  );
  return data;
}


export async function fetchSolicitudesDeTema(
  temaId: number,
  offset: number = 0,
  limit: number = 100,
) {
  try {
    const { data } = await axiosInstance.get("/temas/listarSolicitudesDeTema", {
      params: { temaId, offset, limit },
    });
    return data;
  } catch (error) {
    console.error("Error al obtener las solicitudes del tema:", error);
    throw error;
  }
}

export async function fetchSolicitudInscripcionByTema(
  temaId: number
): Promise<SolicitudTema | null> {
  try {
    const data = await axiosInstance.get(`/solicitudes/solicitudInscripcionByTema/${temaId}`);
    const dataArray =  data?.data?.changeRequests;
    if (dataArray?.length) {
      return dataArray[0];
    }
    else{
      return null;
    }
  } catch (error) {
    console.error("Error al obtener la solicitud de inscripcion:", error);
    throw error;
  }
}

export async function fetchInformationSolicitudTema(
  solicitudId: number
): Promise<SolicitudDetalle | null> {
  try {
    const data = await axiosInstance.get(`/solicitudes/consultarInformacionSolicitudTemaPorSolicitud/${solicitudId}`);
    const dataArray =  data?.data?.changeRequests;
    if (dataArray?.length) {
      return dataArray[0];
    }
    else{
      return null;
    }
  } catch (error) {
    console.error("Error al obtener la solicitud de inscripcion:", error);
    throw error;
  }
}

export async function fetchTodasSolicitudesPendientes(
  offset: number = 0,
  limit: number = 100,
) {
  try {
    const { data } = await axiosInstance.get(
      "/temas/listSolicitudesCambioTema",
      {
        params: { offset, limit },
      },
    );
    return data;
  } catch (error) {
    console.error("Error al obtener todas las solicitudes pendientes:", error);
    throw error;
  }
}

export async function fetchUpdateSolicitudCoordinador(
  solicitudId: number,
  respuesta: string,
) {
  try {
    await axiosInstance.post(
      `/temas/updatesolicitudesCoordinador?solicitudId=${solicitudId}&respuesta=${encodeURIComponent(respuesta)}`,
    );
  } catch (error) {
    console.error("Error al actualizar la solicitud:", error);
    throw error;
  }
}

