"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import axiosInstance from "@/lib/axios/axios-instance";
import { Checkbox } from "@/components/ui/checkbox";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronDown, Edit, Eye, X } from "lucide-react";
import { Curso } from "../dtos/curso";
import { RevisorPorAsignar } from "../dtos/revisor-por-asignar"; // Renombra si lo deseas
import { AlumnoLibre } from "../dtos/alumno-libre";
import { toast } from "sonner";
import AppLoading from "@/components/loading/app-loading";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { TooltipWrapper } from "@/components/ui/tooltip-wrapper";
import { Copy } from "lucide-react";
import { ArrowRightCircle } from "lucide-react";



const AsignacionRevisorCursoPage: React.FC = () => {
  const [loadingEtapas, setLoadingEtapas] = useState(true);
  const [loadingRevisores, setLoadingRevisores] = useState(true);
  const [loadingRevisoresAsignados, setLoadingRevisoresAsignados] =
    useState(true);
  const router = useRouter();
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [cursoSeleccionado, setCursoSeleccionado] = useState<Curso | null>();
  const [revisores, setRevisores] = useState<RevisorPorAsignar[]>([]);
  const [revisoresAsignados, setRevisoresAsignados] = useState<
    RevisorPorAsignar[]
  >([]);
  const [revisoresSeleccionados, setRevisoresSeleccionados] = useState<
    RevisorPorAsignar[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [filtro, setFiltro] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showGestionSalonesModal, setShowGestionSalonesModal] = useState(false);
  const [cursoParaGestionSalones, setCursoParaGestionSalones] = useState<Curso | null>(null);
  const [alumnosLibres, setAlumnosLibres] = useState<AlumnoLibre[]>([]);
  const [loadingAlumnos, setLoadingAlumnos] = useState(false);
  const [asignacionesAlumnos, setAsignacionesAlumnos] = useState<Record<number, number | null>>({});
  const [paginaActual, setPaginaActual] = useState(1);
  const alumnosPorPagina = 30;
  const [showConfirmacionGuardar, setShowConfirmacionGuardar] = useState(false);
  const [modoVisualizacion, setModoVisualizacion] = useState(false);

  useEffect(() => {
    const fetchCursos = async () => {
      try {
        const response = await axiosInstance.get(
          "/etapa-formativa-x-ciclo/listarEtapasFormativasXCicloXCarrera",
        );
        setCursos(response.data);
      } catch (error) {
        console.error("Error al cargar los cursos:", error);
        toast.error("Error al cargar los cursos.");
      } finally {
        setLoadingEtapas(false);
      }
    };
    fetchCursos();
  }, []);

  useEffect(() => {
    const fetchRevisores = async () => {
      try {
        const response = await axiosInstance.get(
          "/usuario/listarRevisoresPorCarrera",
        );
        setRevisores(response.data);
      } catch (error) {
        console.error("Error al cargar los revisores:", error);
        toast.error("Error al cargar los revisores.");
      } finally {
        setLoadingRevisores(false);
      }
    };
    fetchRevisores();
  }, []);

  useEffect(() => {
    const fetchRevisoresAsignados = async () => {
      try {
        const response = await axiosInstance.get(
          "/etapaFormativaXCicloXUsuarioRol/revisores",
        );
        setRevisoresAsignados(response.data);
      } catch (error) {
        console.error("Error al cargar los revisores asignados:", error);
        toast.error("Error al cargar los revisores asignados.");
      } finally {
        setLoadingRevisoresAsignados(false);
      }
    };
    fetchRevisoresAsignados();
  }, []);

  // Recalcular modoVisualizacion cuando cambien los revisores asignados o el curso
  // Por defecto es FALSE (modo edición), solo cambia a TRUE si TODOS tienen salonActivo=true
  useEffect(() => {
    if (cursoParaGestionSalones && showGestionSalonesModal) {
      const revisoresCurso = revisoresAsignados.filter(
        (rev) => rev.etapaFormativaXCicloId === cursoParaGestionSalones.id
      );
      // Solo modo visualización si hay revisores Y todos tienen salonActivo explícitamente en true
      const todosSalonesActivos = 
        revisoresCurso.length > 0 && 
        revisoresCurso.every((rev) => rev.salonActivo === true);
      setModoVisualizacion(todosSalonesActivos);
    } else {
      // Si no hay curso seleccionado o modal cerrado, volver a modo edición
      setModoVisualizacion(false);
    }
  }, [revisoresAsignados, cursoParaGestionSalones, showGestionSalonesModal]);

  // Selección de curso (solo uno)
  const handleSelectCurso = (curso: Curso) => {
    setCursoSeleccionado(
      cursoSeleccionado && cursoSeleccionado.id === curso.id ? null : curso,
    );
  };

  // Selección múltiple de revisores (para el checkbox del header)
  const handleSelectAllRevisores = (checked: boolean) => {
    if (checked) {
      setRevisoresSeleccionados(revisoresFiltrados);
    } else {
      setRevisoresSeleccionados([]);
    }
  };

  // Selección individual de revisores (para el checkbox de cada fila)
  const handleRevisorCheckbox = (
    revisor: RevisorPorAsignar,
    checked: boolean,
  ) => {
    setRevisoresSeleccionados((prev) =>
      checked ? [...prev, revisor] : prev.filter((t) => t.id !== revisor.id),
    );
  };

  const handleAsociar = async () => {
    if (
      !cursoSeleccionado ||
      revisoresSeleccionados?.length === 0 ||
      revisoresSeleccionados === null
    )
      return;
    setLoading(true);

    let exitos = 0;
    const countRevisoresSeleccionados = revisoresSeleccionados.length;
    for (const revisor of revisoresSeleccionados) {
      try {
        await axiosInstance.post(
          `/etapaFormativaXCicloXUsuarioRol/asignarRevisor/curso/${cursoSeleccionado.id}/revisor/${revisor.id}`,
        );
        console.log("Revisores seleccionados:", revisoresSeleccionados);
        exitos++;
        revisor.etapaFormativaXCicloId = cursoSeleccionado.id;
        setRevisoresAsignados((prev) => [...prev, revisor]);
      } catch (error) {
        console.error(
          `No se pudo asignar a ${revisor.nombres} ${revisor.primerApellido}: ${error}`,
        );
        toast.error(
          `No se pudo asignar a ${revisor.nombres} ${revisor.primerApellido}: Ya existe este revisor asignado al curso ${cursoSeleccionado.etapaFormativaNombre} (${cursoSeleccionado.cicloNombre})`,
        );
      }
    }

    if (exitos > 0 && exitos == countRevisoresSeleccionados) {
      toast.success("Todos los revisores fueron asignados correctamente.");
    } else {
      toast.warning(
        `${exitos} de ${countRevisoresSeleccionados} revisores fueron asignados correctamente.`,
      );
    }
    
    // Recargar revisores asignados desde el backend para obtener datos actualizados
    if (exitos > 0) {
      try {
        const response = await axiosInstance.get(
          "/etapaFormativaXCicloXUsuarioRol/revisores",
        );
        setRevisoresAsignados(response.data);
      } catch (error) {
        console.error("Error al recargar revisores asignados:", error);
      }
    }
    
    setCursoSeleccionado(null);
    setRevisoresSeleccionados([]);
    setLoading(false);
  };

  // Filtrado por input
  const revisoresFiltrados = revisores.filter((r) => {
    const filtroLower = filtro.toLowerCase();
    const nombreCompleto =
      `${r.nombres} ${r.primerApellido} ${r.segundoApellido}`.toLowerCase();
    return (
      nombreCompleto.includes(filtroLower) ||
      r.nombres.toLowerCase().includes(filtroLower) ||
      r.primerApellido.toLowerCase().includes(filtroLower) ||
      r.segundoApellido.toLowerCase().includes(filtroLower) ||
      r.correoElectronico.toLowerCase().includes(filtroLower) ||
      r.codigoPucp.toLowerCase().includes(filtroLower)
    );
  });

  if (loadingEtapas || loadingRevisores || loadingRevisoresAsignados) {
    return <AppLoading />;
  }

  const handleAsignarClick = () => {
    setShowConfirmModal(true);
  };

  const handleConfirmAsignar = async () => {
    setShowConfirmModal(false);
    await handleAsociar();
  };

  const handleOpenGestionSalones = async (curso: Curso) => {
    setCursoParaGestionSalones(curso);
    setShowGestionSalonesModal(true);
    
    // Verificar si todos los salones del curso están activos
    // Por defecto FALSE (edición), solo TRUE si TODOS tienen salonActivo=true explícitamente
    const revisoresCurso = revisoresAsignados.filter(
      (rev) => rev.etapaFormativaXCicloId === curso.id
    );
    const todosSalonesActivos = 
      revisoresCurso.length > 0 && 
      revisoresCurso.every((rev) => rev.salonActivo === true);
    setModoVisualizacion(todosSalonesActivos);
    
    // Cargar alumnos libres del curso
    setLoadingAlumnos(true);
    try {
      const response = await axiosInstance.get(
        `/etapaFormativaXCicloXUsuarioRol/alumnos-libres/curso/${curso.id}`
      );
      // Ordenar alumnos por código ascendente
      const alumnosOrdenados = response.data.sort((a: AlumnoLibre, b: AlumnoLibre) => 
        a.codigoPucp.localeCompare(b.codigoPucp)
      );
      setAlumnosLibres(alumnosOrdenados);
    } catch (error) {
      console.error("Error al cargar alumnos libres:", error);
      toast.error("Error al cargar los alumnos libres.");
      setAlumnosLibres([]);
    } finally {
      setLoadingAlumnos(false);
    }
  };

  const handleCloseGestionSalones = () => {
    setShowGestionSalonesModal(false);
    setCursoParaGestionSalones(null);
    setAlumnosLibres([]);
    setAsignacionesAlumnos({});
    setPaginaActual(1);
  };

  const handleVerSalones = (curso: Curso) => {
    // Navegar a la vista de visualización de salones
    router.push(`/coordinador/configuracion/asignar-revisor-curso/${curso.id}`);
  };

  const handleAsignarAlumnoARevisor = (alumnoId: number, revisorId: number) => {
    setAsignacionesAlumnos((prev) => {
      const currentRevisorId = prev[alumnoId];
      
      // Si ya está asignado a este revisor, desmarcarlo
      if (currentRevisorId === revisorId) {
        const { [alumnoId]: _, ...rest } = prev;
        return rest;
      }
      
      // Asignar al nuevo revisor (reemplaza cualquier asignación previa)
      return { ...prev, [alumnoId]: revisorId };
    });
  };

  const handleGuardarAsignaciones = async () => {
    try {
      // Convertir el objeto de asignaciones a array de DTOs
      const asignaciones = Object.entries(asignacionesAlumnos).map(([alumnoId, usuarioId]) => ({
        alumnoId: parseInt(alumnoId),
        usuarioId: usuarioId as number
      }));

      // Llamar al endpoint del backend
      await axiosInstance.post(
        `/etapaFormativaXCicloXUsuarioRol/asignarAlumnosSalon/curso/${cursoParaGestionSalones?.id}`,
        asignaciones
      );

      setShowConfirmacionGuardar(false);
      toast.success("Distribución guardada correctamente.");
      
      // Cerrar el modal de gestión de salones
      handleCloseGestionSalones();
      
      // Recargar revisores asignados para actualizar salonActivo
      const revisoresResponse = await axiosInstance.get(
        "/etapaFormativaXCicloXUsuarioRol/revisores",
      );
      setRevisoresAsignados(revisoresResponse.data);
      
    } catch (error: any) {
      toast.error("Error al guardar la distribución.");
      setShowConfirmacionGuardar(false);
    }
  };

  // Verificar si todos los alumnos tienen un profesor asignado
  const todosAlumnosAsignados = () => {
    if (alumnosLibres.length === 0) return false;
    
    // Verificar que cada alumno en la lista tenga una asignación
    return alumnosLibres.every((alumno) => 
      asignacionesAlumnos[alumno.alumnoId] !== undefined && 
      asignacionesAlumnos[alumno.alumnoId] !== null
    );
  };

  const handleMarcarTodosRevisor = (revisorId: number) => {
    setAsignacionesAlumnos((prev) => {
      const nuevasAsignaciones = { ...prev };
      
      // Obtener alumnos de la página actual
      const alumnosPaginados = alumnosLibres.slice(
        (paginaActual - 1) * alumnosPorPagina, 
        paginaActual * alumnosPorPagina
      );
      
      // Marcar todos los alumnos que NO estén asignados a este revisor
      alumnosPaginados.forEach((alumno) => {
        if (nuevasAsignaciones[alumno.alumnoId] !== revisorId) {
          nuevasAsignaciones[alumno.alumnoId] = revisorId;
        }
      });
      
      return nuevasAsignaciones;
    });
  };

  const handleEliminarRevisor = async (revisorId: number, cursoId: number) => {
    try {
      await axiosInstance.delete(
        `/etapaFormativaXCicloXUsuarioRol/desasignarRevisor/curso/${cursoId}/revisor/${revisorId}`
      );
      
      // Recargar revisores asignados desde el backend para obtener datos actualizados
      const response = await axiosInstance.get(
        "/etapaFormativaXCicloXUsuarioRol/revisores",
      );
      setRevisoresAsignados(response.data);
      
      toast.success("Revisor desasignado correctamente.");
    } catch (error) {
      console.error("Error al desasignar revisor:", error);
      toast.error("No se pudo desasignar el revisor.");
    }
  };

  return (
    <div className="w-full px-6 py-6">
        <div className="mb-2">
          <Button
            id="btnBack"
            variant="ghost"
            size="sm"
            className="p-0 h-auto text-sm text-gray-500 hover:text-gray-700 transition-colors flex items-center gap-1"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-5 w-5" />
            Volver
          </Button>
        </div>
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            Asignación de revisores a cursos
          </h1>
          <p className="text-muted-foreground">
            Asigna revisores a los cursos activos y organiza su distribución en salones.
          </p>
        </div>


      <Card className="mb-6 bg-blue-50 border border-blue-200">
        <CardContent className="py-3">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 md:gap-8">
            <div className="flex items-center gap-2 w-full md:w-auto">
              <span className="font-medium text-blue-900">Curso:</span>
              <span className="text-sm text-muted-foreground">
                {cursoSeleccionado
                  ? `${cursoSeleccionado.etapaFormativaNombre} (${cursoSeleccionado.cicloNombre})`
                  : "Ninguno seleccionado"}
              </span>
            </div>

            <ArrowRightCircle className="text-blue-400 hidden md:block" />

            <div className="flex items-center gap-2 w-full md:w-auto">
              <span className="font-medium text-blue-900">Revisores:</span>
              <span className="text-sm text-muted-foreground">
                {revisoresSeleccionados.length > 0
                  ? `${revisoresSeleccionados.length} seleccionado(s)`
                  : "Ninguno seleccionado"}
              </span>
            </div>

            <ArrowRightCircle className="text-blue-400 hidden md:block" />

            <div className="w-full md:w-auto">
                <TooltipWrapper
                  content={
                    !cursoSeleccionado
                      ? "Selecciona un curso para activar"
                      : revisoresSeleccionados.length === 0
                      ? "Selecciona al menos un revisor"
                      : "Asignar revisores"
                  }
                >
                  <Button
                    className="bg-[#042354] text-white"
                    disabled={!cursoSeleccionado || revisoresSeleccionados.length === 0 || loading}
                    onClick={handleAsignarClick}
                  >
                    {loading ? "Asignando..." : "Asignar revisores"}
                  </Button>
                </TooltipWrapper>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Label Selecciona un curso */}
      <div className="mb-2">
        <span className="font-medium">Selecciona un curso:</span>
      </div>

      {/* Card con tabla de cursos y checkbox para seleccionar uno */}
      <Card className="mb-6">
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table className="min-w-[900px] w-full">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12 min-w-12"></TableHead>
                  <TableHead className="min-w-[300px] text-left">
                    Nombre del curso
                  </TableHead>
                  <TableHead className="w-32 min-w-32 text-left">Ciclo</TableHead>
                  <TableHead className="w-44 min-w-44 text-left">
                    Revisores asignados
                  </TableHead>
                  <TableHead className="w-32 min-w-32 text-center">
                    Gestión de Salones
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cursos.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="text-center text-muted-foreground py-4"
                    >
                      No hay cursos para mostrar.
                    </TableCell>
                  </TableRow>
                ) : (
                  cursos.map((curso) => {
                    // Filtra los revisores asignados a este curso
                    const revisoresCurso = revisoresAsignados.filter(
                      (rev) => rev.etapaFormativaXCicloId === curso.id,
                    );
                    
                    // Por defecto mostramos el ícono de edición (lápiz)
                    // Solo mostramos el ícono de ojo si TODOS los revisores tienen salonActivo === true explícitamente
                    const todosSalonesActivos = 
                      revisoresCurso.length > 0 && 
                      revisoresCurso.every((rev) => rev.salonActivo === true);
                    
                    return (
                      <TableRow 
                        key={curso.id}
                        className={todosSalonesActivos ? "bg-gray-50 opacity-60" : ""}
                      >
                        <TableCell className="w-12">
                          <TooltipWrapper content="Selecciona este curso para asignar revisores">
                            <Checkbox
                              checked={cursoSeleccionado?.id === curso.id}
                              onCheckedChange={() => handleSelectCurso(curso)}
                              disabled={todosSalonesActivos}
                              aria-label={`Seleccionar curso ${curso.etapaFormativaNombre} (${curso.cicloNombre})`}
                            />
                          </TooltipWrapper>
                        </TableCell>
                        <TableCell className="text-left">
                          {curso.etapaFormativaNombre}
                        </TableCell>
                        <TableCell className="text-left w-32">
                          {curso.cicloNombre}
                        </TableCell>
                        <TableCell className="text-left w-44">
                          {revisoresCurso.length > 0 ? (
                            <div className="flex items-center gap-2">
                              <span className="truncate">
                                {revisoresCurso[0].nombres}{" "}
                                {revisoresCurso[0].primerApellido}
                                {revisoresCurso.length > 1 && (
                                  <> + {revisoresCurso.length - 1}</>
                                )}
                              </span>
                              {revisoresCurso.length > 1 && (
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-6 w-6 p-0"
                                      aria-label="Ver todos los revisores"
                                    >
                                      <ChevronDown className="h-4 w-4" />
                                    </Button>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-56">
                                    <div>
                                      <span className="font-semibold text-sm mb-2 block">
                                        Revisores:
                                      </span>
                                      <ul className="list-disc pl-4">
                                        {revisoresCurso.map((rev) => (
                                          <li key={rev.id}>
                                            {rev.nombres} {rev.primerApellido}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  </PopoverContent>
                                </Popover>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-xs">
                              Sin revisores
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          {todosSalonesActivos ? (
                            <TooltipWrapper content="Visualizar distribución de salones">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleVerSalones(curso)}
                                aria-label={`Ver salones de ${curso.etapaFormativaNombre}`}
                              >
                                <Eye className="h-4 w-4 text-blue-600" />
                              </Button>
                            </TooltipWrapper>
                          ) : revisoresCurso.length > 0 ? (
                            <TooltipWrapper content="Asignar salones a los alumnos de este curso">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleOpenGestionSalones(curso)}
                                aria-label={`Gestionar salón para ${curso.etapaFormativaNombre}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </TooltipWrapper>
                          ) : (
                            <span className="text-muted-foreground text-xs">-</span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>


      {/* Input para filtrar revisores */}
      <div className="mb-2 flex items-center gap-2">
        <span className="font-medium">Filtrar revisores:</span>
        <Input
          placeholder="Buscar por nombres, apellidos, correo o código PUCP"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          className="max-w-92"
        />
      </div>

      {/* Card con tabla de revisores y checkbox para seleccionar todos */}
      <Card>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table className="min-w-[1100px] w-full">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12 min-w-12">
                    <Checkbox
                      checked={
                        revisoresSeleccionados !== null &&
                        revisoresSeleccionados.length ===
                          revisoresFiltrados.length &&
                        revisoresFiltrados.length > 0
                      }
                      onCheckedChange={handleSelectAllRevisores}
                      aria-label="Seleccionar todos los revisores"
                      id="select-all-checkbox"
                    />
                  </TableHead>
                  <TableHead className="w-28 min-w-28">Código PUCP</TableHead>
                  <TableHead className="min-w-[120px]">Nombres</TableHead>
                  <TableHead className="min-w-[120px]">Primer Apellido</TableHead>
                  <TableHead className="min-w-[120px]">Segundo Apellido</TableHead>
                  <TableHead className="min-w-[200px]">Correo</TableHead>
                  <TableHead className="w-24 min-w-24">Rol</TableHead>
                  <TableHead className="min-w-[150px]">Carrera</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {revisoresFiltrados.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="text-center text-muted-foreground py-8"
                    >
                      No hay revisores para mostrar.
                    </TableCell>
                  </TableRow>
                ) : (
                  revisoresFiltrados.map((revisor) => (
                    <TableRow key={revisor.id}>
                      <TableCell className="w-12">
                        <TooltipWrapper content={`Seleccionar revisor: ${revisor.nombres} ${revisor.primerApellido}`}>
                          <Checkbox
                            checked={revisoresSeleccionados?.some(
                              (t) => t.id === revisor.id,
                            )}
                            onCheckedChange={(checked) =>
                              handleRevisorCheckbox(revisor, !!checked)
                            }
                            aria-label={`Seleccionar revisor ${revisor.nombres} ${revisor.primerApellido}`}
                          />
                        </TooltipWrapper>
                      </TableCell>
                      <TableCell className="w-28">{revisor.codigoPucp}</TableCell>
                      <TableCell className="truncate max-w-[120px]">{revisor.nombres}</TableCell>
                      <TableCell className="truncate max-w-[120px]">{revisor.primerApellido}</TableCell>
                      <TableCell className="truncate max-w-[120px]">{revisor.segundoApellido}</TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        <div className="flex items-center gap-2">
                          <span className="truncate">{revisor.correoElectronico}</span>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(revisor.correoElectronico);
                              toast.success("Correo copiado");
                            }}
                            className="text-muted-foreground hover:text-primary transition-colors"
                            title="Copiar correo"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                        </div>
                      </TableCell>
                      <TableCell className="w-24">{revisor.rolNombre}</TableCell>
                      <TableCell className="truncate max-w-[150px]">{revisor.carreraNombre}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar asignación de revisores</DialogTitle>
          </DialogHeader>
          <div className="py-2 text-sm text-muted-foreground">
            ¿Estás seguro de que deseas asignar los revisores seleccionados al
            curso{" "}
            <b>
              {cursoSeleccionado?.etapaFormativaNombre} (
              {cursoSeleccionado?.cicloNombre})
            </b>
            ?<br />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowConfirmModal(false)}
            >
              Cancelar
            </Button>
            <Button
              className="bg-[#042354] text-white"
              onClick={handleConfirmAsignar}
              disabled={loading}
            >
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de Gestión de Salones */}
      <Dialog open={showGestionSalonesModal} onOpenChange={(open) => !open && handleCloseGestionSalones()}>
        <DialogContent className="!max-w-[98vw] !w-[98vw] min-w-[98vw]" onInteractOutside={(e) => e.preventDefault()} hideCloseButton>
          {/* Botón X fijo arriba del título */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-2 top-2 h-7 w-7 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none z-50"
            onClick={handleCloseGestionSalones}
            aria-label="Cerrar modal"
          >
            <X className="h-4 w-4 font-bold stroke-[2.5]" />
          </Button>
          <DialogHeader className="pl-10 pt-1">
            <DialogTitle>
              {modoVisualizacion ? 'Visualización' : 'Gestión'} de Salones - {cursoParaGestionSalones?.etapaFormativaNombre} ({cursoParaGestionSalones?.cicloNombre})
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            {/* Lista de revisores asignados */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-3">Revisores asignados:</h3>
              <div className="flex flex-wrap gap-2">
                {cursoParaGestionSalones && 
                  revisoresAsignados
                    .filter((rev) => rev.etapaFormativaXCicloId === cursoParaGestionSalones.id)
                    .map((revisor) => (
                      <Badge
                        key={revisor.id}
                        variant="secondary"
                        className="px-3 py-1.5 text-sm flex items-center gap-2"
                      >
                        <span>
                          {revisor.nombres} {revisor.primerApellido} {revisor.segundoApellido}
                        </span>
                        {!modoVisualizacion && (
                          <button
                            onClick={() => handleEliminarRevisor(revisor.id, cursoParaGestionSalones.id)}
                            className="ml-1 hover:bg-destructive/20 rounded-full p-0.5 transition-colors"
                            aria-label={`Eliminar ${revisor.nombres} ${revisor.primerApellido}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </Badge>
                    ))}
              </div>
              {cursoParaGestionSalones &&
                revisoresAsignados.filter(
                  (rev) => rev.etapaFormativaXCicloId === cursoParaGestionSalones.id
                ).length === 0 && (
                  <p className="text-sm text-muted-foreground italic">
                    No hay revisores asignados a este curso.
                  </p>
                )}
            </div>

            {/* Tabla de alumnos libres */}
            <div className="border-t pt-4">
              {loadingAlumnos ? (
                <div className="flex justify-center py-4">
                  <span className="text-sm text-muted-foreground">Cargando alumnos...</span>
                </div>
              ) : alumnosLibres.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">
                  {modoVisualizacion 
                    ? 'Todos los alumnos han sido asignados a un salón.'
                    : 'No hay alumnos sin profesor asignado en este curso.'}
                </p>
              ) : (
                <>
                  {/* Información de paginación */}
                  <div className="flex justify-between items-center mb-2 text-xs text-muted-foreground">
                    <span>
                      Mostrando {((paginaActual - 1) * alumnosPorPagina) + 1} - {Math.min(paginaActual * alumnosPorPagina, alumnosLibres.length)} de {alumnosLibres.length} alumnos
                    </span>
                  </div>

                  <div className="w-full overflow-x-auto">
                    <Table className="min-w-[400px] border-2 border-blue-300 rounded-lg overflow-hidden">
                      <TableHeader>
                        <TableRow className="border-b-2 border-blue-200 bg-blue-100">
                          <TableHead className="w-28 border-r border-blue-200 bg-blue-200 py-2 text-xs font-bold">Código</TableHead>
                          <TableHead className="border-r border-blue-200 bg-blue-100 py-2 text-xs font-bold">Nombre</TableHead>
                          {cursoParaGestionSalones &&
                            revisoresAsignados
                              .filter((rev) => rev.etapaFormativaXCicloId === cursoParaGestionSalones.id)
                              .map((revisor) => (
                                <TableHead 
                                  key={revisor.id} 
                                  className={`text-center border-r border-blue-200 w-20 min-w-20 py-2 bg-blue-100 ${!modoVisualizacion ? 'cursor-pointer hover:bg-blue-200 transition-colors' : ''}`}
                                  onClick={!modoVisualizacion ? () => handleMarcarTodosRevisor(revisor.id) : undefined}
                                  title={!modoVisualizacion ? `Click para marcar todos los alumnos a ${revisor.nombres} ${revisor.primerApellido}` : undefined}
                                >
                                  <div className="flex flex-col items-center">
                                    <span className="text-[10px] font-bold leading-tight">
                                      {revisor.nombres.split(' ')[0]}
                                    </span>
                                    <span className="text-[10px] font-bold leading-tight">
                                      {revisor.primerApellido}
                                    </span>
                                  </div>
                                </TableHead>
                              ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {alumnosLibres
                          .slice((paginaActual - 1) * alumnosPorPagina, paginaActual * alumnosPorPagina)
                          .map((alumno) => (
                            <TableRow key={alumno.id} className="border-b border-blue-100">
                              <TableCell className="font-mono text-xs border-r border-blue-100 bg-blue-50/30 py-1.5">
                                {alumno.codigoPucp}
                              </TableCell>
                              <TableCell className="border-r border-blue-100 text-xs py-1.5 max-w-[180px] truncate whitespace-nowrap cursor-default">
                                <TooltipWrapper content={`${alumno.apellidos}, ${alumno.nombres}`}>
                                  <span>{alumno.apellidos}, {alumno.nombres}</span>
                                </TooltipWrapper>
                              </TableCell>
                              {cursoParaGestionSalones &&
                                revisoresAsignados
                                  .filter((rev) => rev.etapaFormativaXCicloId === cursoParaGestionSalones.id)
                                  .map((revisor) => (
                                    <TableCell 
                                      key={revisor.id} 
                                      className="text-center border-r border-blue-100 py-1.5"
                                    >
                                      <div className="flex justify-center">
                                        <Checkbox
                                          checked={asignacionesAlumnos[alumno.alumnoId] === revisor.id}
                                          onCheckedChange={() => handleAsignarAlumnoARevisor(alumno.alumnoId, revisor.id)}
                                          disabled={modoVisualizacion}
                                          aria-label={`Asignar ${alumno.nombres} a ${revisor.nombres} ${revisor.primerApellido}`}
                                          className="h-4 w-4"
                                        />
                                      </div>
                                    </TableCell>
                                  ))}
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Controles de paginación */}
                  {alumnosLibres.length > alumnosPorPagina && (
                    <div className="flex justify-center items-center gap-2 mt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPaginaActual((prev) => Math.max(1, prev - 1))}
                        disabled={paginaActual === 1}
                        className="text-xs"
                      >
                        Anterior
                      </Button>
                      <span className="text-xs text-muted-foreground">
                        Página {paginaActual} de {Math.ceil(alumnosLibres.length / alumnosPorPagina)}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPaginaActual((prev) => Math.min(Math.ceil(alumnosLibres.length / alumnosPorPagina), prev + 1))}
                        disabled={paginaActual === Math.ceil(alumnosLibres.length / alumnosPorPagina)}
                        className="text-xs"
                      >
                        Siguiente
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Botón Guardar */}
            {!modoVisualizacion && (
              <div className="flex justify-end mt-6 pt-4 border-t">
                <Button
                  onClick={() => setShowConfirmacionGuardar(true)}
                  disabled={!todosAlumnosAsignados()}
                  className="bg-green-600 hover:bg-green-700 text-white disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  Guardar
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de confirmación para guardar */}
      <Dialog open={showConfirmacionGuardar} onOpenChange={setShowConfirmacionGuardar}>
        <DialogContent className="sm:max-w-md" hideCloseButton>
          <DialogHeader>
            <DialogTitle>Confirmar guardado</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground">
              ¿Está seguro de querer guardar la distribución del horario?
            </p>
          </div>
          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowConfirmacionGuardar(false)}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleGuardarAsignaciones}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AsignacionRevisorCursoPage;
