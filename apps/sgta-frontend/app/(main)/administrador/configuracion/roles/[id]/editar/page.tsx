"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Rol, rolService, Usuario } from "@/features/configuracion/services/rol-service";
import { usuarioService } from "@/features/configuracion/services/usuario-service";
import { useDebounce } from "@/hooks/use-debounce";
import axiosInstance from "@/lib/axios/axios-instance";
import { ArrowLeft, Loader2, Save, Trash2, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

interface Props {
  params: { id: string };
}

export default function EditarRolPage({ params }: Props) {
  const router = useRouter();
  const [rol, setRol] = useState<Rol | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
  });

  const [assignedUsers, setAssignedUsers] = useState<Usuario[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [errorUsers, setErrorUsers] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Usuario[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const [rolId, setRolId] = useState<number | null>(null);

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [actionToConfirm, setActionToConfirm] = useState<{
    type: 'add' | 'remove';
    user: Usuario;
  } | null>(null);

  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  const uniqueUsers = assignedUsers.filter(
    (u, index, self) => index === self.findIndex(x => x.id === u.id)
  );

  useEffect(() => {
    const fetchRolId = async () => {
        const resolvedParams = await params;
        const parsedId = parseInt(resolvedParams.id);
        if (!isNaN(parsedId)) {
        setRolId(parsedId);
        } else {
        toast.error("ID de rol inválido.");
        setLoading(false);
        }
    };
    fetchRolId();
  }, [params]);

  const loadAssignedUsers = useCallback(async () => {
    if (!rolId) return;
    setLoadingUsers(true);
    try {
      const usersResponse = await axiosInstance.get(`/rol/${rolId}/usuarios`);
      setAssignedUsers(usersResponse.data.content || usersResponse.data);
    } catch (error) {
      console.error("Error al cargar usuarios asignados", error);
      toast.error("No se pudieron cargar los usuarios asignados");
    } finally {
      setLoadingUsers(false);
    }
  }, [rolId]);

  useEffect(() => {
    if (!rolId) return;

    const loadRolData = async () => {
      try {
        setLoading(true);
        const rolData = await rolService.getById(rolId);
        setRol(rolData);
        setFormData({
          nombre: rolData.nombre,
          descripcion: rolData.descripcion || "",
        });
      } catch (error) {
        toast.error("Error al cargar los datos del rol");
      } finally {
        setLoading(false);
      }
    };

    loadRolData();
    loadAssignedUsers();
  }, [rolId, loadAssignedUsers]);

  // Efecto para buscar usuarios cuando el query debounced cambia
  useEffect(() => {
    const searchUsers = async () => {
      if (!debouncedSearchQuery) {
        setSearchResults([]);
        return;
      }
      setIsSearching(true);
      try {
        const results = await usuarioService.search(debouncedSearchQuery);
        // Filtramos para no mostrar usuarios que ya están asignados
        const newResults = results.filter(
          user => !assignedUsers.some(assigned => assigned.id === user.id)
        );
        setSearchResults(newResults);
      } catch (error) {
        toast.error("Error al buscar usuarios");
      } finally {
        setIsSearching(false);
      }
    };
    searchUsers();
  }, [debouncedSearchQuery, assignedUsers]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rol) return;

    try {
      setSaving(true);
      
      // Construimos el objeto actualizado, manteniendo los datos originales que no se editan
      const updatedRol: Rol = {
        ...rol,
        nombre: formData.nombre,
        descripcion: formData.descripcion,
      };

      await rolService.update(updatedRol);
      toast.success("Rol actualizado exitosamente");
      router.push(`/administrador/configuracion/roles/${rol.id}`); // Redirige a la página de detalle

    } catch (error) {
      console.error("Error al actualizar el rol:", error);
      toast.error("Error al actualizar el rol");
    } finally {
      setSaving(false);
    }
  };

  // Handler para quitar un usuario
  const handleRemoveUser = async (usuarioId: number) => {
    if (!rolId) return; // Guarda de seguridad
    try {
      await rolService.removeUser(rolId, usuarioId);
      toast.success("Usuario quitado del rol");
      loadAssignedUsers(); // Recargamos la lista
    } catch (error) {
      toast.error("Error al quitar el usuario");
    }
  };

  // Handler para añadir un usuario
  const handleAddUser = async (usuarioId: number) => {
    if (!rolId) return; // Guarda de seguridad
    try {
      await rolService.assignUser(rolId, usuarioId);
      toast.success("Usuario añadido al rol");
      loadAssignedUsers();
      setIsModalOpen(false);
      setSearchQuery("");
      setSearchResults([]);
    } catch (error) {
      toast.error("Error al añadir el usuario");
    }
  };

  // Función para abrir el modal de confirmación
  const openConfirmationModal = (type: 'add' | 'remove', user: Usuario) => {
    setActionToConfirm({ type, user });
    setIsConfirmModalOpen(true);
  };

  // Función que se ejecuta al confirmar la acción
  const handleConfirmAction = () => {
    if (!actionToConfirm) return;

    if (actionToConfirm.type === 'add') {
      handleAddUser(actionToConfirm.user.id);
    } else if (actionToConfirm.type === 'remove') {
      handleRemoveUser(actionToConfirm.user.id);
    }

    // Cerramos el modal
    setIsConfirmModalOpen(false);
    setActionToConfirm(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        <p>Cargando rol...</p>
      </div>
    );
  }

  if (!rol) {
    return (
      <div className="flex justify-center items-center py-8">
        <p>Rol no encontrado</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Link href={`/administrador/configuracion/roles/${rol.id}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft size={20} />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">Editar Rol</h1>
      </div>
      
      {/* --- Cabecera y Formulario de Edición --- */}
      <Card>
        <CardHeader>
          <CardTitle>Información del Rol</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="nombre">Nombre del Rol</Label>
              <Input
                id="nombre"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="descripcion">Descripción</Label>
              <Textarea
                id="descripcion"
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                rows={4}
              />
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Link href={`/administrador/configuracion/roles/${rol.id}`}>
                <Button type="button" variant="outline">
                  Cancelar
                </Button>
              </Link>
              <Button type="submit" disabled={saving} className="flex items-center gap-2">
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    Guardar Cambios
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    
      {/* --- Sección de Usuarios --- */}
      <Card className="mt-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Usuarios Asignados</CardTitle>
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="flex items-center gap-2">
                <UserPlus size={16} />
                Añadir Usuario
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Añadir Usuario al Rol</DialogTitle>
              </DialogHeader>
              <div className="py-4">
                <Input
                  placeholder="Buscar por nombre, correo o código..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <div className="mt-4 space-y-2 max-h-60 overflow-y-auto">
                  {isSearching && <p className="text-sm text-gray-500">Buscando...</p>}
                  {!isSearching && searchResults.length === 0 && debouncedSearchQuery && (
                    <p className="text-sm text-gray-500">No se encontraron resultados.</p>
                  )}
                  {searchResults.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-2 rounded hover:bg-gray-100">
                      <div>
                        <p className="font-medium">{user.nombres} {user.primerApellido}</p>
                        <p className="text-sm text-gray-500">{user.correoElectronico}</p>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => openConfirmationModal('add', user)}>
                        Añadir
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {loadingUsers ? (
            <div className="flex items-center text-gray-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Cargando usuarios...
            </div>
          ) : errorUsers ? (
            <p className="text-red-600">{errorUsers}</p>
          ) : (
            <div>
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-gray-50 text-left">
                                <th className="px-4 py-3 text-sm font-medium text-gray-500">Código PUCP</th>
                                <th className="px-4 py-3 text-sm font-medium text-gray-500">Nombre</th>
                                <th className="px-4 py-3 text-sm font-medium text-gray-500">Estado</th>
                                <th className="px-4 py-3 text-sm font-medium text-gray-500 text-right">Acciones</th>
                            </tr>
                        </thead>
                    <tbody className="divide-y">
                        {uniqueUsers.length > 0 ? (
                        uniqueUsers.map((user) => (
                            <tr key={user.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm font-medium">{user.codigoPucp}</td>
                                <td className="px-4 py-3 text-sm">{user.nombres} {user.primerApellido} {user.segundoApellido}</td>
                                <td className="px-4 py-3 text-sm">
                                    <Badge variant={user.activo ? "default" : "secondary"}>
                                        {user.activo ? "Activo" : "Inactivo"}
                                    </Badge>
                                </td>
                                <td className="px-4 py-3 text-right">
                                    <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => openConfirmationModal('remove', user)}
                                    >
                                    <Trash2 className="h-4 w-4 text-red-500" />
                                    </Button>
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
      </Card>

      {/* --- Componente AlertDialog para la confirmación --- */}
      <AlertDialog open={isConfirmModalOpen} onOpenChange={setIsConfirmModalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {`Confirmar ${actionToConfirm?.type === 'add' ? 'Asignación' : 'Eliminación'}`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {actionToConfirm?.type === 'add'
                ? `¿Estás seguro de que deseas añadir a ${actionToConfirm?.user.nombres} ${actionToConfirm?.user.primerApellido} al rol de ${rol?.nombre}?`
                : `¿Estás seguro de que deseas quitar a ${actionToConfirm?.user.nombres} ${actionToConfirm?.user.primerApellido} del rol de ${rol?.nombre}?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setActionToConfirm(null)}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmAction}
              // Cambia el color del botón si la acción es de eliminar
              className={actionToConfirm?.type === 'remove' ? 'bg-red-600 hover:bg-red-700' : ''}
            >
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
