"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import axiosInstance from "@/lib/axios/axios-instance";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpDown, Search, X, Pencil } from "lucide-react";
import { AlumnoXSalon } from "../dtos/alumno-x-salon";
import { toast } from "sonner";
import AppLoading from "@/components/loading/app-loading";

interface VisualizacionSalonesPageProps {
  cursoId: number;
}

interface SalonData {
  profesorNombres: string;
  profesorApellidos: string;
  profesorCorreo: string;
  alumnos: AlumnoXSalon[];
}

type OrdenCampo = 'codigo' | 'nombre';
type OrdenDireccion = 'asc' | 'desc';

interface FiltrosSalon {
  busqueda: string;
  ordenCampo: OrdenCampo;
  ordenDireccion: OrdenDireccion;
}

const VisualizacionSalonesPage: React.FC<VisualizacionSalonesPageProps> = ({ cursoId }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [salones, setSalones] = useState<Map<number, SalonData>>(new Map());
  const [cursoNombre, setCursoNombre] = useState("");
  const [cicloNombre, setCicloNombre] = useState("");
  const [filtrosPorSalon, setFiltrosPorSalon] = useState<Map<number, FiltrosSalon>>(new Map());
  const [buscadoresExpandidos, setBuscadoresExpandidos] = useState<Set<number>>(new Set());
  
  // Estados para el modal de edición
  const [modalEdicionAbierto, setModalEdicionAbierto] = useState(false);
  const [alumnoSeleccionado, setAlumnoSeleccionado] = useState<AlumnoXSalon | null>(null);
  const [salonActualId, setSalonActualId] = useState<number | null>(null);
  const [accionSeleccionada, setAccionSeleccionada] = useState<'cambiar' | 'eliminar' | null>(null);
  const [nuevoSalonId, setNuevoSalonId] = useState<string>("");
  const [modalConfirmacionAbierto, setModalConfirmacionAbierto] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Obtener información del curso
        const cursosResponse = await axiosInstance.get(
          "/etapa-formativa-x-ciclo/listarEtapasFormativasXCicloXCarrera"
        );
        const curso = cursosResponse.data.find((c: any) => c.id === cursoId);
        if (curso) {
          setCursoNombre(curso.etapaFormativaNombre);
          setCicloNombre(curso.cicloNombre);
        }

        // Obtener alumnos por salón
        const alumnosResponse = await axiosInstance.get(
          `/etapaFormativaXCicloXUsuarioRol/alumnos-por-salon/curso/${cursoId}`
        );
        
        // Agrupar alumnos por salón
        const salonesMap = new Map<number, SalonData>();
        alumnosResponse.data.forEach((alumno: AlumnoXSalon) => {
          if (!salonesMap.has(alumno.salonAsignado)) {
            salonesMap.set(alumno.salonAsignado, {
              profesorNombres: alumno.profesorNombres,
              profesorApellidos: alumno.profesorApellidos,
              profesorCorreo: alumno.profesorCorreoElectronico,
              alumnos: []
            });
          }
          salonesMap.get(alumno.salonAsignado)?.alumnos.push(alumno);
        });
        
        setSalones(salonesMap);
        
      } catch (error) {
        console.error("Error al cargar datos:", error);
        toast.error("Error al cargar los datos del salón.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [cursoId]);

  // Obtener filtros para un salón específico (con valores por defecto)
  const getFiltrosSalon = (salonId: number): FiltrosSalon => {
    return filtrosPorSalon.get(salonId) || {
      busqueda: '',
      ordenCampo: 'codigo',
      ordenDireccion: 'asc'
    };
  };

  // Actualizar filtros de un salón
  const actualizarFiltrosSalon = (salonId: number, filtros: Partial<FiltrosSalon>) => {
    const filtrosActuales = getFiltrosSalon(salonId);
    const nuevosFiltros = { ...filtrosActuales, ...filtros };
    setFiltrosPorSalon(new Map(filtrosPorSalon.set(salonId, nuevosFiltros)));
  };

  // Filtrar y ordenar alumnos de un salón
  const filtrarYOrdenarAlumnos = (alumnos: AlumnoXSalon[], salonId: number): AlumnoXSalon[] => {
    const filtros = getFiltrosSalon(salonId);
    
    // Filtrar por búsqueda
    let alumnosFiltrados = alumnos;
    if (filtros.busqueda.trim()) {
      const busquedaLower = filtros.busqueda.toLowerCase();
      alumnosFiltrados = alumnos.filter((alumno) => {
        const codigoMatch = alumno.codigoPucp.toLowerCase().includes(busquedaLower);
        const nombreMatch = `${alumno.apellidos}, ${alumno.nombres}`.toLowerCase().includes(busquedaLower);
        return codigoMatch || nombreMatch;
      });
    }

    // Ordenar
    const alumnosOrdenados = [...alumnosFiltrados].sort((a, b) => {
      let comparacion = 0;
      
      if (filtros.ordenCampo === 'codigo') {
        comparacion = a.codigoPucp.localeCompare(b.codigoPucp);
      } else {
        const nombreA = `${a.apellidos}, ${a.nombres}`;
        const nombreB = `${b.apellidos}, ${b.nombres}`;
        comparacion = nombreA.localeCompare(nombreB);
      }

      return filtros.ordenDireccion === 'asc' ? comparacion : -comparacion;
    });

    return alumnosOrdenados;
  };

  // Alternar ordenamiento
  const toggleOrden = (salonId: number, campo: OrdenCampo) => {
    const filtros = getFiltrosSalon(salonId);
    
    if (filtros.ordenCampo === campo) {
      // Si ya está ordenando por este campo, cambiar dirección
      actualizarFiltrosSalon(salonId, {
        ordenDireccion: filtros.ordenDireccion === 'asc' ? 'desc' : 'asc'
      });
    } else {
      // Si cambia de campo, ordenar ascendente
      actualizarFiltrosSalon(salonId, {
        ordenCampo: campo,
        ordenDireccion: 'asc'
      });
    }
  };

  // Alternar expansión del buscador
  const toggleBuscador = (salonId: number) => {
    const nuevosExpandidos = new Set(buscadoresExpandidos);
    if (nuevosExpandidos.has(salonId)) {
      nuevosExpandidos.delete(salonId);
      // Limpiar búsqueda al colapsar
      actualizarFiltrosSalon(salonId, { busqueda: '' });
    } else {
      nuevosExpandidos.add(salonId);
    }
    setBuscadoresExpandidos(nuevosExpandidos);
  };

  // Abrir modal de edición
  const abrirModalEdicion = (alumno: AlumnoXSalon, salonId: number) => {
    setAlumnoSeleccionado(alumno);
    setSalonActualId(salonId);
    setAccionSeleccionada(null);
    setNuevoSalonId("");
    setModalEdicionAbierto(true);
  };

  // Cerrar modal de edición
  const cerrarModalEdicion = () => {
    setModalEdicionAbierto(false);
    setAlumnoSeleccionado(null);
    setSalonActualId(null);
    setAccionSeleccionada(null);
    setNuevoSalonId("");
    setModalConfirmacionAbierto(false);
  };

  // Manejar el botón Guardar (mostrar confirmación)
  const handleGuardar = () => {
    if (accionSeleccionada === 'cambiar' && !nuevoSalonId) {
      toast.error("Por favor, selecciona un salón de destino");
      return;
    }
    if (!accionSeleccionada) {
      toast.error("Por favor, selecciona una acción");
      return;
    }
    setModalConfirmacionAbierto(true);
  };

  // Confirmar el cambio
  const confirmarCambio = async () => {
    if (!alumnoSeleccionado || !salonActualId) return;

    try {
      if (accionSeleccionada === 'eliminar') {
        // Llamar al endpoint para eliminar alumno del curso
        await axiosInstance.delete(
          `/etapa-formativa-x-ciclo-x-usuario-rol/alumno/${alumnoSeleccionado.alumnoId}/curso/${cursoId}`
        );
        toast.success("Alumno eliminado del curso exitosamente");
      } else if (accionSeleccionada === 'cambiar' && nuevoSalonId) {
        // Llamar al endpoint para cambiar de salón
        await axiosInstance.put(
          `/etapa-formativa-x-ciclo-x-usuario-rol/alumno/${alumnoSeleccionado.alumnoId}/cambiar-salon`,
          null,
          {
            params: {
              nuevoSalonId: parseInt(nuevoSalonId),
            },
          }
        );
        toast.success("Alumno cambiado de salón exitosamente");
      }

      // Recargar los datos
      const response = await axiosInstance.get(
        `/etapa-formativa-x-ciclo-x-usuario-rol/alumnos-por-salon/curso/${cursoId}`
      );

      const alumnosData: AlumnoXSalon[] = response.data;
      const salonesMap = new Map<number, SalonData>();

      alumnosData.forEach((alumno) => {
        if (!salonesMap.has(alumno.salonAsignado)) {
          salonesMap.set(alumno.salonAsignado, {
            profesorNombres: alumno.profesorNombres,
            profesorApellidos: alumno.profesorApellidos,
            profesorCorreo: alumno.profesorCorreoElectronico,
            alumnos: [],
          });
        }
        salonesMap.get(alumno.salonAsignado)?.alumnos.push(alumno);
      });

      setSalones(salonesMap);
      cerrarModalEdicion();
    } catch (error) {
      console.error("Error al realizar el cambio:", error);
      toast.error("Error al realizar el cambio");
    }
  };

  if (loading) {
    return <AppLoading />;
  }

  return (
    <div className="w-full px-6 py-6">
      <div className="flex items-center mb-3 justify-between">
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="icon"
            className="mr-2"
            onClick={() => router.push('/coordinador/configuracion/asignar-revisor-curso')}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Visualización de Salones</h1>
            <p className="text-sm text-muted-foreground">
              {cursoNombre} ({cicloNombre})
            </p>
          </div>
        </div>
      </div>

      <hr className="my-6 border-gray-200" />

          <div>
            <h3 className="text-4xl font-semibold mb-4 mt-8">Distribución de alumnos:</h3>
            
            {salones.size === 0 ? (
              <p className="text-sm text-muted-foreground italic">
                No hay salones formados para este curso.
              </p>
            ) : (
              <div className="space-y-6">
                {Array.from(salones.entries()).map(([salonId, salonData]) => {
                  const filtros = getFiltrosSalon(salonId);
                  const alumnosFiltrados = filtrarYOrdenarAlumnos(salonData.alumnos, salonId);
                  
                  return (
                    <div key={salonId} className="border rounded-lg p-4">
                      <h4 className="font-semibold mb-3">
                        Salón de {salonData.profesorNombres} {salonData.profesorApellidos}
                      </h4>
                      
                      {/* Controles de filtros */}
                      <div className="mb-3 flex gap-2 items-center">
                        {!buscadoresExpandidos.has(salonId) ? (
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => toggleBuscador(salonId)}
                            className="h-8 w-8"
                          >
                            <Search className="h-4 w-4" />
                          </Button>
                        ) : (
                          <div className="flex gap-2 items-center animate-in slide-in-from-left duration-300">
                            <Input
                              placeholder="Buscar por código o nombre..."
                              value={filtros.busqueda}
                              onChange={(e) => actualizarFiltrosSalon(salonId, { busqueda: e.target.value })}
                              className="max-w-xs h-8 text-sm"
                              autoFocus
                            />
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => toggleBuscador(salonId)}
                              className="h-8 w-8"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                        <span className="text-xs text-muted-foreground">
                          {alumnosFiltrados.length} de {salonData.alumnos.length} alumnos
                        </span>
                      </div>
                      
                      <Table className="border-2 border-blue-300 rounded-lg overflow-hidden">
                        <TableHeader>
                          <TableRow className="border-b-2 border-blue-200 bg-blue-100">
                            <TableHead 
                              className="w-28 border-r border-blue-200 bg-blue-200 py-2 text-xs font-bold cursor-pointer hover:bg-blue-300 transition-colors"
                              onClick={() => toggleOrden(salonId, 'codigo')}
                            >
                              <div className="flex items-center justify-between">
                                <span>Código</span>
                                {filtros.ordenCampo === 'codigo' && (
                                  <ArrowUpDown className={`h-3 w-3 transition-transform ${filtros.ordenDireccion === 'desc' ? 'rotate-180' : ''}`} />
                                )}
                              </div>
                            </TableHead>
                            <TableHead 
                              className="bg-blue-100 py-2 text-xs font-bold cursor-pointer hover:bg-blue-200 transition-colors"
                              onClick={() => toggleOrden(salonId, 'nombre')}
                            >
                              <div className="flex items-center justify-between">
                                <span>Nombre</span>
                                {filtros.ordenCampo === 'nombre' && (
                                  <ArrowUpDown className={`h-3 w-3 transition-transform ${filtros.ordenDireccion === 'desc' ? 'rotate-180' : ''}`} />
                                )}
                              </div>
                            </TableHead>
                            <TableHead className="w-20 bg-blue-100 py-2">
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {alumnosFiltrados.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={3} className="text-center text-sm text-muted-foreground py-4">
                                {filtros.busqueda.trim() 
                                  ? 'No se encontraron alumnos con ese criterio de búsqueda.'
                                  : 'No hay alumnos asignados a este salón.'}
                              </TableCell>
                            </TableRow>
                          ) : (
                            alumnosFiltrados.map((alumno) => (
                              <TableRow key={alumno.id} className="group border-b border-blue-100 hover:bg-blue-50/50 transition-colors">
                                <TableCell className="font-mono text-xs border-r border-blue-100 bg-blue-50/30 py-1.5">
                                  {alumno.codigoPucp}
                                </TableCell>
                                <TableCell className="text-xs py-1.5">
                                  {alumno.apellidos}, {alumno.nombres}
                                </TableCell>
                                <TableCell className="text-center py-1.5">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                                    onClick={() => abrirModalEdicion(alumno, salonId)}
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  );
                })}
              </div>
            )}
          </div>


      {/* Modal de Edición */}
      <Dialog open={modalEdicionAbierto} onOpenChange={() => {}}>
        <DialogContent 
          className="sm:max-w-[500px]" 
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
          hideCloseButton
        >
          <DialogHeader>
            <DialogTitle>Editar Alumno</DialogTitle>
            <DialogDescription>
              {alumnoSeleccionado && (
                <span className="font-medium">
                  {alumnoSeleccionado.codigoPucp} - {alumnoSeleccionado.apellidos}, {alumnoSeleccionado.nombres}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Selecciona una acción:</Label>
              <Select value={accionSeleccionada || ""} onValueChange={(value) => setAccionSeleccionada(value as 'cambiar' | 'eliminar')}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona una opción..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cambiar">Cambiar de salón</SelectItem>
                  <SelectItem value="eliminar">Eliminar del curso</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {accionSeleccionada === 'cambiar' && (
              <div className="space-y-2">
                <Label>Nuevo salón:</Label>
                <Select value={nuevoSalonId} onValueChange={setNuevoSalonId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un salón..." />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from(salones.entries())
                      .filter(([id]) => id !== salonActualId)
                      .map(([id, salon]) => (
                        <SelectItem key={id} value={id.toString()}>
                          Salón de {salon.profesorNombres} {salon.profesorApellidos}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {accionSeleccionada === 'eliminar' && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                <p className="text-sm text-yellow-800">
                  ⚠️ Esta acción eliminará al alumno del curso completamente.
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={cerrarModalEdicion}>
              Cancelar
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleGuardar}
              disabled={!accionSeleccionada}
            >
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de Confirmación */}
      <Dialog open={modalConfirmacionAbierto} onOpenChange={() => {}}>
        <DialogContent 
          className="sm:max-w-[400px]" 
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
          hideCloseButton
        >
          <DialogHeader>
            <DialogTitle>Confirmar Cambio</DialogTitle>
            <DialogDescription>
              {accionSeleccionada === 'eliminar' 
                ? '¿Estás seguro de que deseas eliminar a este alumno del curso?'
                : '¿Estás seguro de que deseas cambiar a este alumno de salón?'}
            </DialogDescription>
          </DialogHeader>
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setModalConfirmacionAbierto(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={confirmarCambio}>
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VisualizacionSalonesPage;
