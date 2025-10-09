import axiosInstance from "@/lib/axios/axios-instance";
import { Usuario } from "./rol-service"; // Reutilizamos la interfaz Usuario

/**
 * Busca usuarios por un término de búsqueda (nombre, correo, etc.).
 */
const search = async (query: string): Promise<Usuario[]> => {
  if (!query) return []; // No buscar si el query está vacío
  const response = await axiosInstance.get(`/usuario/search?query=${query}`);
  return response.data;
};

export const usuarioService = {
  search,
};
