import axiosInstance from "@/lib/axios/axios-instance";
import { Tema } from "../temas/entidades";
const baseUrl = process.env.NEXT_PUBLIC_API_URL;


export async function fetchProyectosAPI(
  titulo: string = "",
  areaId: number,
  estadoNombre: string,
  limit: number = 100,
  offset: number = 0,
): Promise<Tema[]> {
  try {
    if (areaId === 0) {
      const response = await axiosInstance.get(
        "/temas/porUsuarioTituloAreaCarreraEstadoFecha",
        {
          params: {
            titulo: titulo,
            estadoNombre: estadoNombre,
            limit,
            offset,
          },
        },
      );
      return response.data;
    } else {
      const response = await axiosInstance.get(
        "/temas/porUsuarioTituloAreaCarreraEstadoFecha",
        {
          params: {
            titulo: titulo,
            areaId: areaId,
            estadoNombre: estadoNombre,
            limit,
            offset,
          },
        },
      );
      return response.data;
    }
  } catch (error) {
    console.error("La página no responde. No se obtuvieron los temas.", error);
    throw error;
  }
}
