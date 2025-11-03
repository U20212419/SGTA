"use client";

import AppLoading from "@/components/loading/app-loading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import axiosInstance from "@/lib/axios/axios-instance";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Curso } from "../dtos/curso";
import { TemaPorAsociar } from "../dtos/tema-por-asociar";

const ESTADOS = [
  { value: "REGISTRADO", label: "Registrado" },
  { value: "PAUSADO", label: "Pausado" },
];

// --- INICIO DE LA MODIFICACIÓN ---
// Ahora los 'value' coinciden exactamente con los de la base de datos
const ETAPAS_FORMATIVAS = [
  { value: "TODAS", label: "Todas las etapas" }, 
  { value: "FORMULACION_DE_PROYECTO_DE_FIN_DE_CARRERA", label: "Formulación de PFC" },
  { value: "PROYECTO_DE_FIN_CARRERA_1", label: "Proyecto de Fin de Carrera 1" },
  { value: "PROYECTO_DE_FIN_CARRERA_2", label: "Proyecto de Fin de Carrera 2" },
];

// Actualizamos las etiquetas para mostrar nombres más cortos en la tabla si es necesario
const ETAPA_FORMATIVA_LABELS: Record<string, string> = {
  FORMULACION_DE_PROYECTO_DE_FIN_DE_CARRERA: "Formulación de PFC",
  PROYECTO_DE_FIN_CARRERA_1: "PFC 1",
  PROYECTO_DE_FIN_CARRERA_2: "PFC 2",
};
// --- FIN DE LA MODIFICACIÓN ---

const estadoColors: Record<string, string> = {
  REGISTRADO: "bg-blue-100 text-blue-800",
  PAUSADO: "bg-gray-100 text-gray-800",
  pendiente: "bg-yellow-100 text-yellow-800",
  aprobado: "bg-green-100 text-green-800",
  rechazado: "bg-red-100 text-red-800",
};

const AsociacionTemaCursoPage: React.FC = () => {
  const [loadingEtapas, setLoadingEtapas] = useState(true);
  const [loadingTemas, setLoadingTemas] = useState(true);
  const router = useRouter();
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [cursoSeleccionado, setCursoSeleccionado] = useState<Curso | null>();
  const [temas, setTemas] = useState<TemaPorAsociar[]>([]);
  const [tabEstado, setTabEstado] = useState<string>("REGISTRADO");
  const [temasSeleccionados, setTemasSeleccionados] = useState<
    TemaPorAsociar[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [filtroCodigo, setFiltroCodigo] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [filtroEtapa, setFiltroEtapa] = useState<string>("TODAS");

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
    const fetchTemas = async () => {
      try {
        const response = await axiosInstance.get(
          "/temas/listarTemasPorAsociarPorCarrera",
        );
        setTemas(response.data);
      } catch (error) {
        console.error("Error al cargar los temas:", error);
        toast.error("Error al cargar los temas.");
      } finally {
        setLoadingTemas(false);
      }
    };
    fetchTemas();
  }, []);

  const handleSelectCurso = (curso: Curso) => {
    setCursoSeleccionado(
      cursoSeleccionado && cursoSeleccionado.id === curso.id ? null : curso,
    );
  };

  const handleSelectAllTemas = (checked: boolean) => {
    if (checked) {
      setTemasSeleccionados(temasFiltrados);
    } else {
      setTemasSeleccionados([]);
    }
  };

  const handleTemaCheckbox = (tema: TemaPorAsociar, checked: boolean) => {
    setTemasSeleccionados((prev) =>
      checked ? [...prev, tema] : prev.filter((t) => t.id !== tema.id),
    );
  };

  const handleAsociar = async () => {
    if (
      !cursoSeleccionado ||
      temasSeleccionados?.length === 0 ||
      temasSeleccionados === null
    )
      return;
    setLoading(true);
    let exitos = 0;
    const countTemasSeleccionados = temasSeleccionados.length;
    for (const tema of temasSeleccionados) {
      try {
        await axiosInstance.post(
          `/temas/asociar-tema-curso/curso/${cursoSeleccionado.id}/tema/${tema.id}`,
        );
        exitos++;
        setTemas((prev) =>
          prev.map((t) =>
            t.id !== undefined && t.id === tema.id
              ? { ...t, estadoTemaNombre: "EN_PROGRESO" }
              : t,
          ),
        );
      } catch (error) {
        console.error("Error al asociar temas al curso:", error);
        toast.error(
          `Error al asociar el tema "${tema.titulo}" al curso ${cursoSeleccionado.etapaFormativaNombre}`,
        );
      }
    }

    if (exitos > 0 && exitos == countTemasSeleccionados) {
      toast.success("Todos los temas fueron asociados correctamente.");
    } else {
      toast.warning(
        `${exitos} de ${countTemasSeleccionados} temas fueron asociados correctamente.`,
      );
    }
    setCursoSeleccionado(null);
    setTemasSeleccionados([]);
    setLoading(false);
  };

  const temasFiltrados = temas.filter((tema) => {
    const estadoOk =
      tabEstado === "" ? true : tema.estadoTemaNombre === tabEstado;

    const etapaOk = filtroEtapa === "TODAS" ? true : tema.etapaProyecto === filtroEtapa;
    
    if (!estadoOk || !etapaOk) return false;

    if (filtroCodigo.trim() === "") {
        return true;
    }

    const codigos = filtroCodigo
      .split(",")
      .map((c) => c.trim().toLowerCase())
      .filter((c) => c.length > 0);

    if (codigos.length === 0) {
        return true;
    }

    return codigos.includes((tema.codigo ?? "").toLowerCase());
  });

  useEffect(() => {
    const checkboxButton = document.getElementById("select-all-checkbox");
    if (checkboxButton && temasSeleccionados !== null) {
      const input = checkboxButton.querySelector("input[type='checkbox']");
      if (input instanceof HTMLInputElement) {
        input.indeterminate =
          temasSeleccionados.length > 0 &&
          temasSeleccionados.length < temasFiltrados.length;
      }
    }
  }, [temasSeleccionados, temasFiltrados]);

  useEffect(() => {
    setTemasSeleccionados([]);
  }, [tabEstado, filtroEtapa]);

  if (loadingEtapas || loadingTemas) {
    return <AppLoading />;
  }

  return (
    <div className="w-full px-6 py-6">
      <div className="flex items-center mb-6 justify-between">
        <div className="flex items-center">
          <Button
            id="btnBack"
            variant="ghost"
            size="icon"
            className="mr-2"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-semibold">
            Asociación de temas a cursos
          </h1>
        </div>
        <Button
          className="bg-[#042354] text-white"
          disabled={
            !cursoSeleccionado || temasSeleccionados.length === 0 || loading
          }
          onClick={() => setShowConfirmModal(true)}
        >
          {loading ? "Asociando..." : "Asociar temas"}
        </Button>
      </div>

      <div className="mb-2">
        <span className="font-medium">Selecciona un curso:</span>
      </div>

      <Card className="mb-6">
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table className="min-w-[700px] w-full table-fixed">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-1/32"></TableHead>
                  <TableHead className="w-29/32 text-left">
                    Nombre del curso
                  </TableHead>
                  <TableHead className="w-1/16 text-left">Ciclo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cursos.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="text-center text-muted-foreground py-4"
                    >
                      No hay cursos para mostrar.
                    </TableCell>
                  </TableRow>
                ) : (
                  cursos.map((curso) => (
                    <TableRow key={curso.id}>
                      <TableCell className="w-12">
                        <input
                          type="radio"
                          name="curso"
                          checked={cursoSeleccionado?.id === curso.id}
                          onChange={() => handleSelectCurso(curso)}
                          aria-label={`Seleccionar curso ${curso.etapaFormativaNombre} (${curso.cicloNombre})`}
                          className="w-4 h-4 cursor-pointer accent-primary"
                        />
                      </TableCell>
                      <TableCell className="text-left">
                        {curso.etapaFormativaNombre}
                      </TableCell>
                      <TableCell className="text-left">
                        {curso.cicloNombre}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <div className="mb-2">
        <span className="font-medium">Selecciona los temas a asociar:</span>
      </div>

      <Tabs value={tabEstado} onValueChange={setTabEstado} className="mb-4">
        <TabsList>
          {ESTADOS.map((estado) => (
            <TabsTrigger key={estado.value} value={estado.value}>
              {estado.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
            <span className="font-medium">Buscar temas por código:</span>
            <Input
            placeholder="Ingrese el código de los temas separados por comas"
            value={filtroCodigo}
            onChange={(e) => setFiltroCodigo(e.target.value)}
            className="max-w-md"
            />
        </div>
        <div className="flex items-center gap-2">
            <span className="font-medium">Filtrar por Etapa Formativa:</span>
            <Select value={filtroEtapa} onValueChange={setFiltroEtapa}>
                <SelectTrigger className="w-[280px]">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {ETAPAS_FORMATIVAS.map((etapa) => (
                        <SelectItem key={etapa.value} value={etapa.value}>
                            {etapa.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
      </div>
      
      <Card>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table className="min-w-[800px] w-full table-fixed">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[5%]">
                    <Checkbox
                      checked={
                        temasSeleccionados.length === temasFiltrados.length &&
                        temasFiltrados.length > 0
                      }
                      onCheckedChange={handleSelectAllTemas}
                      aria-label="Seleccionar todos los temas"
                      id="select-all-checkbox"
                    />
                  </TableHead>
                  <TableHead className="w-[15%]">Código</TableHead>
                  <TableHead className="w-[35%]">Título</TableHead>
                  <TableHead className="w-[15%] text-left">Etapa Formativa</TableHead>
                  <TableHead className="w-[15%] text-left">Tesista</TableHead>
                  <TableHead className="w-[15%] text-left">Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {temasFiltrados.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center text-muted-foreground py-8"
                    >
                      No hay temas para mostrar con los filtros seleccionados.
                    </TableCell>
                  </TableRow>
                ) : (
                  temasFiltrados.map((tema) => (
                    <TableRow key={tema.id}>
                      <TableCell>
                        <Checkbox
                          checked={temasSeleccionados?.some(
                            (t) => t.id === tema.id,
                          )}
                          onCheckedChange={(checked) =>
                            handleTemaCheckbox(tema, !!checked)
                          }
                          aria-label={`Seleccionar tema ${tema.titulo}`}
                        />
                      </TableCell>
                      <TableCell>{tema.codigo}</TableCell>
                      <TableCell className="font-medium truncate max-w-[180px]">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="truncate block cursor-pointer">
                                {tema.titulo}
                              </span>
                            </TooltipTrigger>
                            <TooltipContent>{tema.titulo}</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableCell>
                      <TableCell className="text-left">{ETAPA_FORMATIVA_LABELS[tema.etapaProyecto] || tema.etapaProyecto}</TableCell>
                      <TableCell className="text-left">
                        {tema.tesistas && tema.tesistas.length > 0 ? (
                          <div className="flex items-center gap-2">
                            <span>
                              {tema.tesistas[0].nombres}{" "}
                              {tema.tesistas[0].primerApellido}
                              {tema.tesistas.length > 1 && (
                                <> + {tema.tesistas.length - 1}</>
                              )}
                            </span>
                            {tema.tesistas.length > 1 && (
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 p-0"
                                    aria-label="Ver todos los tesistas"
                                  >
                                    <ChevronDown className="h-4 w-4" />
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-56">
                                  <div>
                                    <span className="font-semibold text-sm mb-2 block">
                                      Tesistas:
                                    </span>
                                    <ul className="list-disc pl-4">
                                      {tema.tesistas.map(
                                        (tesista: {
                                          nombres: string;
                                          primerApellido: string;
                                          id: string;
                                        }) => (
                                          <li key={tesista.id}>
                                            {tesista.nombres}{" "}
                                            {tesista.primerApellido}
                                          </li>
                                        ),
                                      )}
                                    </ul>
                                  </div>
                                </PopoverContent>
                              </Popover>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-xs">
                            Sin tesistas
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-left">
                        <Badge
                          className={
                            estadoColors[tema.estadoTemaNombre] ||
                            "bg-gray-100 text-gray-800"
                          }
                        >
                          {ESTADOS.find(
                            (e) => e.value === tema.estadoTemaNombre,
                          )?.label ?? tema.estadoTemaNombre}
                        </Badge>
                      </TableCell>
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
            <DialogTitle>¿Confirmar asociación de temas?</DialogTitle>
          </DialogHeader>
          <div className="py-2 text-sm text-muted-foreground">
            ¿Estás seguro de que deseas asociar los temas seleccionados al curso{" "}
            <b>
              {cursoSeleccionado?.etapaFormativaNombre} (
              {cursoSeleccionado?.cicloNombre})
            </b>
            ?<br />
            <span className="text-red-600 font-semibold">
              Esta acción no se puede revertir.
            </span>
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
              onClick={async () => {
                setShowConfirmModal(false);
                await handleAsociar();
              }}
              disabled={loading}
            >
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AsociacionTemaCursoPage;