"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import axiosInstance from "@/lib/axios/axios-instance";
import { Edit, Eye, Loader2, Trash2 } from "lucide-react";
import Link from "next/link";
import { forwardRef, useEffect, useImperativeHandle, useState } from "react";

// --- Definición de tipos ---
interface Rol {
  id: number;
  nombre: string;
  descripcion: string;
  activo: boolean;
  fechaCreacion: string;
  fechaModificacion: string;
}

export interface RolesListRef {
  refresh: () => void;
}

// Componente de lista
export const RolesList = forwardRef<RolesListRef>(({}, ref) => {
  const [roles, setRoles] = useState<Rol[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRoles = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // LLAMADA REAL AL BACKEND
      const response = await axiosInstance.get(
          "/rol/all",
        );
      
      if (!response.data) {
        throw new Error(`Error al cargar los roles: ${response.statusText}`);
      }
      
      const data: Rol[] = response.data;
      const sortedData = data.sort((a, b) => a.id - b.id);
      setRoles(sortedData);

    }catch (err) { 
      let errorMessage = "No se pudieron cargar los roles. Error: desconocido";
      if (err instanceof Error) {
        errorMessage = `No se pudieron cargar los roles. Error: ${err.message}`;
      }
      setError(errorMessage);
      console.error("Error al obtener roles:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRoles();
  }, []);

  // Expone la función de recarga a través del ref
  useImperativeHandle(ref, () => ({
    refresh: loadRoles,
  }));

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Cargando roles...
      </div>
    );
  }

  if (error) {
    return (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-700 font-medium">Error de Carga</p>
            <p className="text-sm text-red-600">{error}</p>
        </div>
    );
  }
  
  return (
    <div>
        <div className="overflow-x-auto">
            <table className="w-full border-collapse">
                <thead>
                    <tr className="bg-gray-50 text-left">
                        <th className="px-4 py-3 text-sm font-medium text-gray-500">ID</th>
                        <th className="px-4 py-3 text-sm font-medium text-gray-500">Nombre</th>
                        <th className="px-4 py-3 text-sm font-medium text-gray-500">Descripción</th>
                        <th className="px-4 py-3 text-sm font-medium text-gray-500">Estado</th>
                        <th className="px-4 py-3 text-sm font-medium text-gray-500">Acciones</th>
                    </tr>
                </thead>
            <tbody className="divide-y">
                {roles.length > 0 ? (
                roles.map((rol) => (
                    <tr key={rol.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium">{rol.id}</td>
                    <td className="px-4 py-3 text-sm">{rol.nombre}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{rol.descripcion}</td>
                    <td className="px-4 py-3 text-sm">
                        <Badge variant={rol.activo ? "default" : "secondary"}>
                        {rol.activo ? "Activo" : "Inactivo"}
                        </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm">
                        <div className="flex gap-2">
                        <Link href={`/administrador/configuracion/roles/${rol.id}`}>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Eye size={16} />
                            </Button>
                        </Link>
                        <Link href={`/administrador/configuracion/roles/${rol.id}/editar`}>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Edit size={16} />
                            </Button>
                        </Link>
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-red-500 hover:text-red-700"
                        >
                            <Trash2 size={16} />
                        </Button>
                        </div>
                    </td>
                    </tr>
                ))
                ) : (
                <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                        No hay roles registrados en el sistema.
                    </td>
                </tr>
                )}
            </tbody>
            </table>
        </div>
    </div>
  );
});

RolesList.displayName = "RolesList";