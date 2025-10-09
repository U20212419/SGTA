"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import axiosInstance from "@/lib/axios/axios-instance";
import { ArrowLeft, Edit, Loader2, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

// --- Definición de tipos para Rol ---
interface Rol {
  id: number;
  nombre: string;
  descripcion: string;
  activo: boolean;
  fechaCreacion: string;
  fechaModificacion: string;
}

interface Usuario {
  id: number;
  codigoPucp: string;
  nombres: string;
  primerApellido: string;
  segundoApellido: string;
  correoElectronico: string;
  activo: boolean;
}

export default function DetalleRolPage({ params }: { params: Promise<{ id: string }> }) {
  const [rol, setRol] = useState<Rol | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loadingUsuarios, setLoadingUsuarios] = useState(true);
  const [errorUsuarios, setErrorUsuarios] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(0); // Spring Pageable es 0-indexed
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const usuariosUnicos = usuarios.filter(
    (u, index, self) => index === self.findIndex(x => x.id === u.id)
  );

  useEffect(() => {
    const loadRol = async () => {
        const resolvedParams = await params;
        const rolId = parseInt(resolvedParams.id);
        if (isNaN(rolId)) {
            setError("ID de rol inválido.");
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);
        try {
            const response = await axiosInstance.get(`/rol/${rolId}`);
            setRol(response.data);
        } catch (err: any) {
            if (err.response && err.response.status === 404) {
            setError("El rol solicitado no existe.");
            } else {
            setError("Error al cargar el detalle del rol.");
            console.error("Error al cargar el rol:", err);
            }
        } finally {
            setLoading(false);
        }
    };
    loadRol();
  }, [params]);

  useEffect(() => {
    const loadUsuarios = async () => {
        const resolvedParams = await params;
        const rolId = parseInt(resolvedParams.id);
        if (isNaN(rolId)) return; // No hacer nada si el ID no es válido

        setLoadingUsuarios(true);
        setErrorUsuarios(null);
        try {
            const usersResponse = await axiosInstance.get(
                `/rol/${rolId}/usuarios`,
            );
            
            setUsuarios(usersResponse.data.content);
            setTotalPages(usersResponse.data.totalPages);
            setTotalElements(usersResponse.data.totalElements);

        } catch (userErr) {
            setErrorUsuarios("No se pudieron cargar los usuarios asociados.");
            console.error("Error al cargar usuarios:", userErr);
        } finally {
            setLoadingUsuarios(false);
        }
    };

    loadUsuarios();
  }, [params, currentPage]);

  /*useEffect(() => {
    const loadRolAndUsuarios = async () => {
        const resolvedParams = await params;
        const rolId = parseInt(resolvedParams.id);
            
        if (isNaN(rolId)) {
            setError("ID de rol inválido.");
            setLoading(false);
            return;
        }

        setLoading(true);
        setLoadingUsuarios(true); 
        setError(null);
        setErrorUsuarios(null);

        try {
            // Cargar el detalle del rol
            const response = await axiosInstance.get(`/rol/${rolId}`);
            const rolData: Rol = response.data;
            
            setRol(rolData);

            try {
                setLoadingUsuarios(true);
                const usersResponse = await axiosInstance.get(`/rol/${rolId}/usuarios?page=${currentPage}&size=5`);
                setUsuarios(usersResponse.data.content);
                setTotalPages(usersResponse.data.totalPages);
                setTotalElements(usersResponse.data.totalElements);
            } catch (userErr) {
                setErrorUsuarios("No se pudieron cargar los usuarios asociados.");
                console.error("Error al cargar usuarios:", userErr);
            }

        } catch (err: any) {
            if (err.response && err.response.status === 404) {
                setError("El rol solicitado no existe.");
            } else {
                setError("Error al cargar el detalle del rol.");
                console.error("Error al cargar el rol:", err);
            }
        } finally {
            setLoading(false);
            setLoadingUsuarios(false);
        }
    };

    loadRolAndUsuarios();
  }, [params, currentPage]); // Dependencia clave: rolId*/

  // --- Estados de Carga y Error ---

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        <p className="text-gray-500">Cargando detalle de rol...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto py-8">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/administrador/configuracion/roles-permisos">
            <Button variant="ghost" size="icon">
              <ArrowLeft size={20} />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">Detalle de Rol</h1>
        </div>
        <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
             <p className="text-red-700 font-medium">{error}</p>
        </div>
      </div>
    );
  }

  if (!rol) {
    return (
      <div className="flex justify-center items-center py-8">
        <p className="text-gray-500">Rol no encontrado</p>
      </div>
    );
  }

  // --- Renderizado del Detalle ---

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/administrador/configuracion/roles-permisos">
          <Button variant="ghost" size="icon">
            <ArrowLeft size={20} />
          </Button>
        </Link>
        <Users size={28} className="text-gray-600" /> {/* Ícono para Roles */}
        <h1 className="text-2xl font-bold">Detalle de Rol</h1>
      </div>

      <Card className="mb-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <CardTitle>{rol.nombre}</CardTitle>
            <Badge variant={rol.activo ? "default" : "secondary"}>
              {rol.activo ? "Activo" : "Inactivo"}
            </Badge>
          </div>
          <Link href={`/administrador/configuracion/roles-permisos/${rol.id}/editar`}>
            <Button variant="outline" size="sm" className="flex items-center gap-1">
              <Edit size={16} />
              <span>Editar</span>
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* ID del Rol */}
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">ID</h3>
              <p>{rol.id}</p>
            </div>
            {/* Fecha de Creación */}
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Fecha de Creación</h3>
              <p>{new Date(rol.fechaCreacion).toLocaleDateString()}</p>
            </div>
          </div>
          
          {/* Descripción */}
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-1">Descripción</h3>
            <p className="text-gray-600">{rol.descripcion || "Sin descripción"}</p>
          </div>
        </CardContent>
      </Card>
      
      {/* Sección para Permisos */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-xl">Permisos Asignados</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500">Aquí se listarán los permisos específicos asociados a este rol.</p>
        </CardContent>
      </Card>

      {/* Sección para Usuarios con este Rol */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-xl">Usuarios con el Rol</CardTitle>
            {totalElements > 0 && (
              <span className="text-sm text-gray-500">
                Total: {totalElements} usuarios
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {loadingUsuarios ? (
            <div className="flex items-center text-gray-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Cargando usuarios...
            </div>
          ) : errorUsuarios ? (
            <p className="text-red-600">{errorUsuarios}</p>
          ) : (
            <div>
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-gray-50 text-left">
                                <th className="px-4 py-3 text-sm font-medium text-gray-500">Código PUCP</th>
                                <th className="px-4 py-3 text-sm font-medium text-gray-500">Nombre</th>
                                <th className="px-4 py-3 text-sm font-medium text-gray-500">Estado</th>
                            </tr>
                        </thead>
                    <tbody className="divide-y">
                        {usuariosUnicos.length > 0 ? (
                        usuariosUnicos.map((usuario) => (
                            <tr key={usuario.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm font-medium">{usuario.codigoPucp}</td>
                                <td className="px-4 py-3 text-sm">{usuario.nombres} {usuario.primerApellido} {usuario.segundoApellido}</td>
                                <td className="px-4 py-3 text-sm">
                                    <Badge variant={usuario.activo ? "default" : "secondary"}>
                                        {usuario.activo ? "Activo" : "Inactivo"}
                                    </Badge>
                                </td>
                            </tr>
                        ))
                        ) : (
                            <tr>
                                <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                                    No hay usuarios con este rol asignado.
                                </td>
                            </tr>
                        )}
                    </tbody>
                    </table>
                </div>
            </div>
          )}
        </CardContent>
        {totalPages > 1 && (
          <CardFooter className="flex items-center justify-between border-t pt-4">
            <span className="text-sm text-gray-600">
              Página {currentPage + 1} de {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 0}
              >
                Anterior
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage >= totalPages - 1}
              >
                Siguiente
              </Button>
            </div>
          </CardFooter>
        )}
      </Card>

    </div>
  );
}