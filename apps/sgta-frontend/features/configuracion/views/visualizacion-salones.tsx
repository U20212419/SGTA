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
import { ArrowLeft, ArrowUpDown, Search, X, Pencil, UserX, ArrowLeftRight } from "lucide-react";
import { AlumnoXSalon } from "../dtos/alumno-x-salon";
import { toast } from "sonner";
import AppLoading from "@/components/loading/app-loading";
import { Badge } from "@/components/ui/badge";

interface VisualizacionSalonesPageProps {
  cursoId: number;
}

interface SalonData {
  profesorNombres: string;
  profesorApellidos: string;
  profesorCorreo: string;
  alumnos: AlumnoXSalon[];
}

interface SalonDisponible {
  salonId: number;
  profesorUsuarioId: number;
  profesorNombres: string;
  profesorApellidos: string;
  profesorCorreoElectronico: string;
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
  const [todosSalones, setTodosSalones] = useState<Map<number, SalonDisponible>>(new Map());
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
  
  // Estados para modal de desasignar revisor
  const [modalDesasignarRevisorAbierto, setModalDesasignarRevisorAbierto] = useState(false);
  const [modalConfirmacionRevisorAbierto, setModalConfirmacionRevisorAbierto] = useState(false);
  const [revisorSeleccionado, setRevisorSeleccionado] = useState<{ salonId: number; nombreCompleto: string } | null>(null);
  
  // Estados para modal de cambiar revisor
  const [modalCambiarRevisorAbierto, setModalCambiarRevisorAbierto] = useState(false);
  const [revisorACambiar, setRevisorACambiar] = useState<{ salonId: number; nombreCompleto: string; usuarioId: number } | null>(null);
  const [revisoresDisponibles, setRevisoresDisponibles] = useState<any[]>([]);
  const [loadingRevisores, setLoadingRevisores] = useState(false);
  const [nuevoRevisorId, setNuevoRevisorId] = useState<string>("");
  const [filtroRevisores, setFiltroRevisores] = useState("");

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

        // Obtener todos los salones del curso (incluye vacíos)
        const salonesDisponiblesResponse = await axiosInstance.get(
          `/etapaFormativaXCicloXUsuarioRol/salones/curso/${cursoId}`
        );

        const todosSalonesMap = new Map<number, SalonDisponible>();
        salonesDisponiblesResponse.data.forEach((salon: SalonDisponible) => {
          todosSalonesMap.set(salon.salonId, salon);
        });

        // Inicializar el mapa de salones con TODOS los salones disponibles (con o sin alumnos)
        const salonesMap = new Map<number, SalonData>();
        todosSalonesMap.forEach((salon, salonId) => {
          salonesMap.set(salonId, {
            profesorNombres: salon.profesorNombres,
            profesorApellidos: salon.profesorApellidos,
            profesorCorreo: salon.profesorCorreoElectronico,
            alumnos: []
          });
        });

        // Obtener alumnos por salón
        const alumnosResponse = await axiosInstance.get(
          `/etapaFormativaXCicloXUsuarioRol/alumnos-por-salon/curso/${cursoId}`
        );
        
        // Asignar alumnos a los salones correspondientes
        alumnosResponse.data.forEach((alumno: AlumnoXSalon) => {
          const salon = salonesMap.get(alumno.salonAsignado);
          if (salon) {
            salon.alumnos.push(alumno);
          }
        });
        
        setTodosSalones(todosSalonesMap);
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
          `/etapaFormativaXCicloXUsuarioRol/eliminar-alumno-curso/${alumnoSeleccionado.id}`
        );
        toast.success("Alumno eliminado del curso exitosamente");
      } else if (accionSeleccionada === 'cambiar' && nuevoSalonId) {
        // Llamar al endpoint para cambiar de salón
        await axiosInstance.post(
          `/etapaFormativaXCicloXUsuarioRol/cambiar-alumno-salon`,
          {
            alumnoSalonId: alumnoSeleccionado.id,
            nuevoSalonId: parseInt(nuevoSalonId)
          }
        );
        toast.success("Alumno cambiado de salón exitosamente");
      }

      // Recargar los datos
      const [salonesDisponiblesResp, alumnosResp] = await Promise.all([
        axiosInstance.get(`/etapaFormativaXCicloXUsuarioRol/salones/curso/${cursoId}`),
        axiosInstance.get(`/etapaFormativaXCicloXUsuarioRol/alumnos-por-salon/curso/${cursoId}`)
      ]);

      const salonesDisponiblesMap = new Map<number, SalonDisponible>();
      salonesDisponiblesResp.data.forEach((salon: SalonDisponible) => {
        salonesDisponiblesMap.set(salon.salonId, salon);
      });

      // Inicializar el mapa de salones con TODOS los salones disponibles
      const salonesMap = new Map<number, SalonData>();
      salonesDisponiblesMap.forEach((salon, salonId) => {
        salonesMap.set(salonId, {
          profesorNombres: salon.profesorNombres,
          profesorApellidos: salon.profesorApellidos,
          profesorCorreo: salon.profesorCorreoElectronico,
          alumnos: []
        });
      });

      // Asignar alumnos a los salones correspondientes
      const alumnosData: AlumnoXSalon[] = alumnosResp.data;
      alumnosData.forEach((alumno) => {
        const salon = salonesMap.get(alumno.salonAsignado);
        if (salon) {
          salon.alumnos.push(alumno);
        }
      });

      setTodosSalones(salonesDisponiblesMap);
      setSalones(salonesMap);
      cerrarModalEdicion();
    } catch (error) {
      console.error("Error al realizar el cambio:", error);
      toast.error("Error al realizar el cambio");
    }
  };

  // Abrir modal para desasignar revisor
  const abrirModalDesasignarRevisor = (salonId: number, nombreCompleto: string) => {
    setRevisorSeleccionado({ salonId, nombreCompleto });
    setModalDesasignarRevisorAbierto(true);
  };

  // Cerrar modales de desasignar revisor
  const cerrarModalesRevisor = () => {
    setModalDesasignarRevisorAbierto(false);
    setModalConfirmacionRevisorAbierto(false);
    setRevisorSeleccionado(null);
  };

  // Continuar con confirmación final
  const continuarDesasignacion = () => {
    setModalDesasignarRevisorAbierto(false);
    setModalConfirmacionRevisorAbierto(true);
  };

  // Confirmar desasignación del revisor
  const confirmarDesasignacionRevisor = async () => {
    if (!revisorSeleccionado) return;

    try {
      const response = await axiosInstance.post(
        `/etapaFormativaXCicloXUsuarioRol/eliminar-revisor-curso`,
        { 
          p_salon_id: revisorSeleccionado.salonId 
        }
      );

      // Verificar el resultado de la función
      if (response.data === true) {
        toast.success("Revisor desasignado correctamente");
        
        // Recargar la página después de un breve delay
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        toast.error("No se puede desasignar un revisor con alumnos asignados");
        cerrarModalesRevisor();
      }
    } catch (error: any) {
      console.error("Error al desasignar revisor:", error);
      
      // Intentar extraer mensaje de error del backend
      const errorMessage = error.response?.data?.message || 
                          error.response?.data || 
                          "Error al desasignar el revisor";
      
      if (errorMessage.toLowerCase().includes("alumnos")) {
        toast.error("No se puede desasignar un revisor con alumnos asignados");
      } else {
        toast.error(errorMessage);
      }
      
      cerrarModalesRevisor();
    }
  };

  // Abrir modal para cambiar revisor
  const abrirModalCambiarRevisor = async (salonId: number, nombreCompleto: string, usuarioId: number) => {
    setRevisorACambiar({ salonId, nombreCompleto, usuarioId });
    setModalCambiarRevisorAbierto(true);
    setNuevoRevisorId("");
    setFiltroRevisores("");
    
    // Cargar revisores disponibles
    setLoadingRevisores(true);
    try {
      // Obtener todos los revisores de la carrera
      const response = await axiosInstance.get('/usuario/listarRevisoresPorCarrera');
      
      // Obtener los IDs (usuario_id) de los revisores ya asignados a salones en este curso
      const revisoresAsignadosIds = Array.from(todosSalones.values()).map(
        salon => salon.profesorUsuarioId
      );
      
      // Filtrar para mostrar solo revisores NO asignados a ningún salón en este curso
      // IMPORTANTE: profesorUsuarioId es el usuario_id (de la tabla usuario)
      // revisor.usuarioId también es el usuario_id
      // revisor.id es el usuario_rol_id (campo diferente - NO usar para comparar)
      const revisoresNoAsignados = response.data.filter((revisor: any) => {
        return !revisoresAsignadosIds.includes(revisor.usuarioId);
      });
      
      setRevisoresDisponibles(revisoresNoAsignados);
    } catch (error) {
      console.error("Error al cargar revisores:", error);
      toast.error("Error al cargar la lista de revisores");
      setRevisoresDisponibles([]);
    } finally {
      setLoadingRevisores(false);
    }
  };

  // Cerrar modal de cambiar revisor
  const cerrarModalCambiarRevisor = () => {
    setModalCambiarRevisorAbierto(false);
    setRevisorACambiar(null);
    setNuevoRevisorId("");
    setFiltroRevisores("");
    setRevisoresDisponibles([]);
  };

  // Confirmar cambio de revisor
  const confirmarCambioRevisor = async () => {
    if (!revisorACambiar || !nuevoRevisorId) {
      toast.error("Por favor, selecciona un nuevo revisor");
      return;
    }

    try {
      // Llamar al endpoint para cambiar revisor
      await axiosInstance.post(
        `/etapaFormativaXCicloXUsuarioRol/cambiar-revisor-salon`,
        {
          salonId: revisorACambiar.salonId,
          nuevoRevisorId: parseInt(nuevoRevisorId)
        }
      );

      toast.success("Revisor cambiado correctamente");
      
      // Recargar la página después de un breve delay
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error: any) {
      console.error("Error al cambiar revisor:", error);
      const errorMessage = error.response?.data?.message || 
                          error.response?.data || 
                          "Error al cambiar el revisor";
      toast.error(errorMessage);
      cerrarModalCambiarRevisor();
    }
  };

  // Filtrar revisores disponibles
  const revisoresFiltrados = revisoresDisponibles.filter((revisor) => {
    if (!filtroRevisores.trim()) return true;
    
    const filtroLower = filtroRevisores.toLowerCase();
    const nombreCompleto = `${revisor.nombres} ${revisor.primerApellido} ${revisor.segundoApellido}`.toLowerCase();
    
    return (
      nombreCompleto.includes(filtroLower) ||
      revisor.codigoPucp.toLowerCase().includes(filtroLower) ||
      revisor.correoElectronico.toLowerCase().includes(filtroLower)
    );
  });

  if (loading) {
    return <AppLoading />;
  }

  const salonesParaSeleccion: Array<[number, SalonDisponible]> =
    todosSalones.size > 0
      ? Array.from(todosSalones.entries())
      : Array.from(salones.entries()).map(([id, salon]) => [
          id,
          {
            salonId: id,
            profesorUsuarioId: 0,
            profesorNombres: salon.profesorNombres,
            profesorApellidos: salon.profesorApellidos,
            profesorCorreoElectronico: salon.profesorCorreo,
          } as SalonDisponible,
        ]);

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
                  
                  // Obtener el usuarioId del revisor actual
                  const revisorActual = todosSalones.get(salonId);
                  
                  return (
                    <div key={salonId} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold">
                          Salón de {salonData.profesorNombres} {salonData.profesorApellidos}
                        </h4>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            onClick={() => abrirModalCambiarRevisor(
                              salonId, 
                              `${salonData.profesorNombres} ${salonData.profesorApellidos}`,
                              revisorActual?.profesorUsuarioId || 0
                            )}
                            title="Cambiar revisor"
                          >
                            <ArrowLeftRight className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => abrirModalDesasignarRevisor(
                              salonId, 
                              `${salonData.profesorNombres} ${salonData.profesorApellidos}`
                            )}
                            title="Desasignar revisor del curso"
                          >
                            <UserX className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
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
                    {salonesParaSeleccion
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
              <div className="p-4 bg-red-50 border-2 border-red-300 rounded-md">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <span className="text-2xl">⚠️</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-red-900 mb-1">
                      ¡ATENCIÓN!
                    </p>
                    <p className="text-sm text-red-800">
                      Esta acción eliminará al alumno del curso <strong>completamente</strong> y no se podrá deshacer.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-3">
            <Button variant="outline" onClick={cerrarModalEdicion}>
              Cancelar
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleGuardar}
              disabled={!accionSeleccionada}
              className={accionSeleccionada === 'eliminar' ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-500  hover:bg-blue-700'}
            >
              {accionSeleccionada === 'eliminar' ? 'Continuar con la eliminación' : 'Guardar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de Confirmación */}
      <Dialog open={modalConfirmacionAbierto} onOpenChange={() => {}}>
        <DialogContent 
          className={`sm:max-w-[450px] ${accionSeleccionada === 'eliminar' ? 'border-4 border-red-500' : ''}`}
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
          hideCloseButton
        >
          <DialogHeader>
            <DialogTitle className={accionSeleccionada === 'eliminar' ? 'text-red-600 text-lg font-bold' : ''}>
              {accionSeleccionada === 'eliminar' ? '⚠️ CONFIRMAR ELIMINACIÓN PERMANENTE' : 'Confirmar Cambio'}
            </DialogTitle>
            {accionSeleccionada === 'eliminar' ? (
              <div className="space-y-3 pt-2">
                <div className="p-3 bg-red-100 border border-red-400 rounded-md">
                  <div className="text-sm text-red-900 font-semibold mb-2">
                    Estás a punto de eliminar permanentemente a:
                  </div>
                  <div className="text-sm text-red-800 font-medium">
                    {alumnoSeleccionado?.codigoPucp} - {alumnoSeleccionado?.apellidos}, {alumnoSeleccionado?.nombres}
                  </div>
                </div>
                <div className="p-3 bg-yellow-50 border border-yellow-400 rounded-md">
                  <div className="text-sm text-yellow-900">
                    <strong>Esta acción NO se puede deshacer.</strong> El alumno será retirado del curso.
                  </div>
                </div>
                <div className="text-sm text-gray-700 font-medium">
                  ¿Estás completamente seguro de que deseas continuar?
                </div>
              </div>
            ) : (
              <DialogDescription>
                ¿Estás seguro de que deseas cambiar a este alumno de salón?
              </DialogDescription>
            )}
          </DialogHeader>
          
          <DialogFooter className="gap-3">
            <Button 
              variant="outline" 
              onClick={() => setModalConfirmacionAbierto(false)}
              className={accionSeleccionada === 'eliminar' ? 'border-2 border-gray-400' : ''}
            >
              {accionSeleccionada === 'eliminar' ? 'No, cancelar' : 'Cancelar'}
            </Button>
            <Button 
              variant="destructive" 
              onClick={confirmarCambio}
              className={accionSeleccionada === 'eliminar' ? 'bg-red-600 hover:bg-red-700 font-bold' : 'bg-blue-500 hover:bg-blue-700 font-bold'}
            >
              {accionSeleccionada === 'eliminar' ? 'Sí, eliminar definitivamente' : 'Confirmar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de Advertencia - Desasignar Revisor */}
      <Dialog open={modalDesasignarRevisorAbierto} onOpenChange={() => {}}>
        <DialogContent 
          className="sm:max-w-[500px] border-2 border-yellow-500"
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
          hideCloseButton
        >
          <DialogHeader>
            <DialogTitle className="text-yellow-700 text-lg font-bold flex items-center gap-2">
              <span className="text-2xl">⚠️</span>
              Advertencia - Desasignar Revisor
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="p-4 bg-yellow-50 border border-yellow-300 rounded-md">
              <p className="text-sm text-yellow-900 mb-2">
                Estás a punto de desasignar a:
              </p>
              <p className="text-sm font-bold text-yellow-900">
                {revisorSeleccionado?.nombreCompleto}
              </p>
            </div>

            <div className="p-4 bg-red-50 border border-red-300 rounded-md">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <span className="text-xl">🚫</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-red-900 mb-2">
                    IMPORTANTE:
                  </p>
                  <ul className="text-sm text-red-800 space-y-1 list-disc list-inside">
                    <li>Esta acción es <strong>irreversible</strong></li>
                    <li>El revisor <strong>NO debe tener alumnos asignados</strong> para poder ser retirado</li>
                    <li>Si tiene alumnos asignados, la operación será rechazada</li>
                  </ul>
                </div>
              </div>
            </div>

            <p className="text-sm text-gray-700">
              ¿Deseas continuar con la desasignación del revisor?
            </p>
          </div>

          <DialogFooter className="gap-3">
            <Button 
              variant="outline" 
              onClick={cerrarModalesRevisor}
              className="border-2"
            >
              Cancelar
            </Button>
            <Button 
              onClick={continuarDesasignacion}
              className="bg-yellow-600 hover:bg-yellow-700 text-white font-semibold"
            >
              Continuar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de Confirmación Final - Desasignar Revisor */}
      <Dialog open={modalConfirmacionRevisorAbierto} onOpenChange={() => {}}>
        <DialogContent 
          className="sm:max-w-[450px] border-4 border-red-600"
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
          hideCloseButton
        >
          <DialogHeader>
            <DialogTitle className="text-red-700 text-xl font-bold flex items-center gap-2">
              <span className="text-3xl">🛑</span>
              CONFIRMACIÓN FINAL
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="p-4 bg-red-100 border-2 border-red-500 rounded-md">
              <p className="text-sm text-red-900 font-bold mb-2">
                Última oportunidad para cancelar
              </p>
              <p className="text-sm text-red-800">
                Vas a desasignar permanentemente a:
              </p>
              <p className="text-base font-bold text-red-900 mt-2">
                {revisorSeleccionado?.nombreCompleto}
              </p>
            </div>

            <div className="p-3 bg-gray-100 border border-gray-300 rounded-md">
              <p className="text-sm text-gray-800 font-medium">
                Esta acción NO se puede deshacer. El revisor será removido del curso inmediatamente.
              </p>
            </div>

            <p className="text-sm text-gray-900 font-bold text-center">
              ¿Confirmas que deseas proceder?
            </p>
          </div>

          <DialogFooter className="gap-3">
            <Button 
              variant="outline" 
              onClick={cerrarModalesRevisor}
              className="border-2 border-gray-400 font-semibold"
            >
              No, cancelar
            </Button>
            <Button 
              onClick={confirmarDesasignacionRevisor}
              className="bg-red-700 hover:bg-red-800 text-white font-bold"
            >
              Sí, desasignar definitivamente
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de Cambiar Revisor */}
      <Dialog open={modalCambiarRevisorAbierto} onOpenChange={() => {}}>
        <DialogContent 
          className="max-w-4xl"
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
          hideCloseButton
        >
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">
              Cambiar Revisor
            </DialogTitle>
            <DialogDescription>
              Revisor actual: <span className="font-semibold">{revisorACambiar?.nombreCompleto}</span>
              <br />
              <span className="text-xs text-muted-foreground">
                Solo se muestran revisores sin salón asignado en este curso
              </span>
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Buscador de revisores */}
            <div className="space-y-2">
              <Label>Buscar nuevo revisor:</Label>
              <Input
                placeholder="Buscar por nombre, código PUCP o correo..."
                value={filtroRevisores}
                onChange={(e) => setFiltroRevisores(e.target.value)}
                className="w-full"
              />
            </div>

            {/* Tabla de revisores disponibles */}
            <div className="border rounded-lg overflow-hidden">
              {loadingRevisores ? (
                <div className="flex justify-center py-8">
                  <span className="text-sm text-muted-foreground">Cargando revisores...</span>
                </div>
              ) : (
                <>
                  <div className="max-h-96 overflow-y-auto">
                    <Table>
                      <TableHeader className="sticky top-0 bg-white z-10">
                        <TableRow>
                          <TableHead className="w-12"></TableHead>
                          <TableHead className="w-32">Código PUCP</TableHead>
                          <TableHead>Nombre Completo</TableHead>
                          <TableHead>Correo</TableHead>
                          <TableHead className="w-24">Rol</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {revisoresFiltrados.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                              {filtroRevisores.trim() 
                                ? 'No se encontraron revisores con ese criterio de búsqueda.'
                                : 'No hay revisores disponibles sin salón asignado en este curso.'}
                            </TableCell>
                          </TableRow>
                        ) : (
                          revisoresFiltrados.map((revisor) => (
                            <TableRow 
                              key={revisor.id}
                              className="cursor-pointer hover:bg-blue-50"
                              onClick={() => setNuevoRevisorId(revisor.id.toString())}
                            >
                              <TableCell>
                                <input
                                  type="radio"
                                  name="revisor"
                                  value={revisor.id}
                                  checked={nuevoRevisorId === revisor.id.toString()}
                                  onChange={() => setNuevoRevisorId(revisor.id.toString())}
                                  className="h-4 w-4"
                                />
                              </TableCell>
                              <TableCell className="font-mono text-sm">
                                {revisor.codigoPucp}
                              </TableCell>
                              <TableCell>
                                {revisor.nombres} {revisor.primerApellido} {revisor.segundoApellido}
                              </TableCell>
                              <TableCell className="text-sm">
                                {revisor.correoElectronico}
                              </TableCell>
                              <TableCell className="text-sm">
                                {revisor.rolNombre}
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                  
                  {revisoresFiltrados.length > 0 && (
                    <div className="px-4 py-2 bg-gray-50 border-t text-xs text-muted-foreground">
                      Mostrando {revisoresFiltrados.length} revisor(es)
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Advertencia */}
            <div className="p-3 bg-yellow-50 border border-yellow-300 rounded-md">
              <p className="text-sm text-yellow-900">
                <strong>Nota:</strong> Al cambiar el revisor, todos los alumnos permanecerán asignados al salón. El nuevo revisor asumirá la responsabilidad del grupo.
              </p>
            </div>
          </div>

          <DialogFooter className="gap-3">
            <Button 
              variant="outline" 
              onClick={cerrarModalCambiarRevisor}
            >
              Cancelar
            </Button>
            <Button 
              onClick={confirmarCambioRevisor}
              disabled={!nuevoRevisorId}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Confirmar Cambio
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VisualizacionSalonesPage;
