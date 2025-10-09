import axiosInstance from "@/lib/axios/axios-instance";

export interface Rol {
  id: number;
  nombre: string;
  descripcion: string;
  activo: boolean;
  fechaCreacion: string;
  fechaModificacion: string;
}

export interface Usuario {
  id: number;
  codigoPucp: string;
  nombres: string;
  primerApellido: string;
  segundoApellido: string;
  correoElectronico: string;
  activo: boolean;
}

/**
 * Obtiene un rol por su ID.
 */
const getById = async (id: number): Promise<Rol> => {
  const response = await axiosInstance.get(`/rol/${id}`);
  return response.data;
};

/**
 * Actualiza un rol existente.
 */
const update = async (rol: Rol): Promise<Rol> => {
  const response = await axiosInstance.put(`/rol/update/${rol.id}`, rol);
  return response.data;
};

/**
 * Asigna un usuario a un rol específico.
 */
const assignUser = async (rolId: number, usuarioId: number): Promise<void> => {
  await axiosInstance.post(`/rol/${rolId}/usuarios/${usuarioId}`);
};

/**
 * Quita un usuario de un rol específico.
 */
const removeUser = async (rolId: number, usuarioId: number): Promise<void> => {
  await axiosInstance.delete(`/rol/${rolId}/usuarios/${usuarioId}`);
};


export const rolService = {
  getById,
  update,
  assignUser,
  removeUser,
};
