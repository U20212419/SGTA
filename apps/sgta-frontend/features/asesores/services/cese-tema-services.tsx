// Update the import path below if the actual path is different
import axiosInstance from "@/lib/axios/axios-instance";
import axios from "axios";
import {
  DetalleSolicitudCeseTema,
  SolicitudCeseTemaRegistro,
  SolicitudCeseTemaResumen,
} from "../types/cese-tema/entidades";
import { PageResponse } from "@/features/configuracion/services/etapa-formativa-ciclo";
import { AreaTematica, SubAreaTematica, SubAreaTematicaRequest } from "../types/perfil/entidades";

export async function getDetalleSolicitudCeseTema(
  idSolicitud: number,
): Promise<DetalleSolicitudCeseTema> {
  try {
    const response = await axiosInstance.get(
      "/solicitudes/listarDetalleSolicitudCeseTema",
      {
        params: { idSolicitud },
      },
    );
    return response.data as DetalleSolicitudCeseTema;
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      console.error(
        "Error al obtener el detalle de la solicitud:",
        error.message,
      );
    } else {
      console.error("Error inesperado al obtener el detalle:", error);
    }
    throw error;
  }
}

export async function getAreasConocimientoAsociadosRol(
  rol: string
): Promise<AreaTematica[]> {
  console.log(rol);
  try {
    const response = await axiosInstance.get(
      "/areaConocimiento/listarAsociadosRol",
      {
        params: {
          rolename: rol
        },
      },
    );
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      console.error(
        "Error al obtener las áreas temáticas asociadas al rol:",
        error.message,
      );
    } else {
      console.error("Error inesperado al obtener los resúmenes:", error);
    }
    throw error;
  }
}


export async function getSubAreasConocimientoAsociadosRol(
  rol: string,
  areaTematicaId: number = 0
): Promise<SubAreaTematica[]> {
  try {
    const response = await axiosInstance.get(
      "/subAreaConocimiento/listarAsociadosRolAreaTematica",
      {
        params: {
          areaTematicaId,
          rolename: rol
        },
      },
    );
    const subAreas: SubAreaTematica[] = response.data.map((item: SubAreaTematicaRequest) => ({
      id: item.idTema,
      nombre: item.nombre,
      areaTematicaId: item.areaTematica?.idArea ?? null
    }));
    return subAreas;
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      console.error(
        "Error al obtener las áreas temáticas asociadas al rol:",
        error.message,
      );
    } else {
      console.error("Error inesperado al obtener los resúmenes:", error);
    }
    throw error;
  }
}

export async function getResumenesSolicitudCeseTema(
  rol: string,
  status: string,
  criterioBusqueda: string = "",
  esCicloVigente: boolean = true,
  areaConocimientoId: number = 0,
  subAreaConocimientoId: number = 0,
  page: number = 0,
  size: number = 10
): Promise<PageResponse<SolicitudCeseTemaResumen>> {
  try {
    const response = await axiosInstance.get(
      "/solicitudes/listarResumenSolicitudCeseTemaPorCarrerasUsuario",
      {
        params: {
          rolUsuario: rol,
          estadoSolicitud: status,
          criterioBusqueda,
          esCicloVigente,
          areaConocimientoId,
          subAreaConocimientoId,
          page,
          size
        },
      },
    );
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      console.error(
        "Error al obtener los resúmenes de solicitudes:",
        error.message,
      );
    } else {
      console.error("Error inesperado al obtener los resúmenes:", error);
    }
    throw error;
  }
}

export async function getResumenesSolicitudCeseTemaCoordinador(): Promise<
  SolicitudCeseTemaResumen[]
> {
  try {
    const response = await axiosInstance.get(
      "/solicitudes/listarResumenSolicitudCeseTemaCoordinador",
    );
    return response.data as SolicitudCeseTemaResumen[];
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      console.error(
        "Error al obtener los resúmenes de solicitudes del coordinador:",
        error.message,
      );
    } else {
      console.error("Error inesperado al obtener los resúmenes:", error);
    }
    throw error;
  }
}

export async function aceptarSolicitudCeseTema(
  solicitudId: number,
): Promise<void> {
  try {
    await axiosInstance.post(
      "/temas/approveSolicitudesCeseTema",
      null,
      {
        params: {
          solicitudId,
        },
      },
    );
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      console.error("Error al aceptar la solicitud:", error.message);
    } else {
      console.error("Error inesperado al aceptar la solicitud:", error);
    }
    throw error;
  }
}

export async function rechazarSolicitudCeseTema(
  solicitudId: number,
  respuesta: string,
): Promise<void> {
  try {
    await axiosInstance.post(
      "/temas/rejectSolicitudesCeseTema",
      null,
      {
        params: {
          solicitudId,
          respuesta
        },
      },
    );
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      console.error("Error al rechazar la solicitud:", error.message);
    } else {
      console.error("Error inesperado al rechazar la solicitud:", error);
    }
    throw error;
  }
}

export async function registrarSolicitudCeseTema(
  data: SolicitudCeseTemaRegistro,
): Promise<{ success: boolean; message: string; solicitudId?: number }> {
  try {
    const response = await axiosInstance.post(
      "/solicitudes/registrarSolicitudCeseTema",
      data,
    );

    return {
      success: true,
      message: "Solicitud registrada exitosamente",
      solicitudId: response.data?.solicitudId,
    };
  } catch (error: unknown) {
    let message = "Ocurrió un error al registrar la solicitud.";

    if (axios.isAxiosError(error)) {
      message = error.response?.data?.message ?? message;
    }

    console.error("Error al registrar solicitud:", error);

    return {
      success: false,
      message,
    };
  }
}
