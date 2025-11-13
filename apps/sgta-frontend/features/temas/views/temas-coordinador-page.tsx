"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { ciclosService } from "@/features/configuracion/services/etapa-formativa-ciclo";
import { getExposicionesTema } from "@/features/jurado/services/jurado-service";
import { getBadgeClass, getTooltipText } from "@/features/temas/components/temas-utils";
import { EstadoTemaNombre } from "@/features/temas/types/temas/enums";
import axiosInstance from "@/lib/axios/axios-instance";
import { titleCase } from "@/lib/utils";
import { AlertCircle, CheckCircle, Info, Loader2, Search, UserPlus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { TemasTableCoordinador } from "../components/coordinador/temas-table-coordinador";
import ThesisTopicManagement from "./thesis-topic-management";

enum TabValues {
  TODOS = "todos",
  INSCRITOS = "inscrito",
  LIBRES = "libre",
  INTERESADOS = "interesado",
}

const TemasCoordinadorPage = () => {
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  const [searchQuery, setSearchQuery] = useState("");
  const [ciclos, setCiclos] = useState<{id: number, semestre: string, anio: number, activo: boolean}[]>([]);
  const [selectedCiclo, setSelectedCiclo] = useState<string>("todos");
  const [loadingCiclos, setLoadingCiclos] = useState(true);
  const [areas, setAreas] = useState<{ id: number; nombre: string }[]>([]);
  const [selectedArea, setSelectedArea] = useState<string>("todas");
  const [loadingAreas, setLoadingAreas] = useState(true);
  const [subareasForSelectedArea, setSubareasForSelectedArea] = useState<number[]>([]);
  const subareaFilter = useMemo(
  () => (selectedArea === "todas" ? [] : subareasForSelectedArea),
    [selectedArea, subareasForSelectedArea]
  );
  // Lista para mostrar en el modal: tema + jurados
  const [detallesJurados, setDetallesJurados] = useState<
    { id: number; titulo: string; jurados: string[] }[]
  >([]);

  // loading del modal mientras arma la lista
  const [loadingDetalles, setLoadingDetalles] = useState(false);

  // Estados para asignación automática
  type TemaConJurados = any & { juradosCount?: number };
  const [temasActuales, setTemasActuales] = useState<TemaConJurados[]>([]);

  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [assignmentStats, setAssignmentStats] = useState<{
    total: number;
    sinAsignar: number;
    conAreaCoincidente: number;
  } | null>(null);
  useEffect(() => {
    // 1) toma lo que realmente envías en el fetch
    const { idToken, accessToken } = useAuthStore.getState();

    // 2) decodifica (usa el que envías al backend; en tu fetch usas idToken)
    const dump = (label: string, token?: string) => {
      try {
        if (!token) return console.log(label, "NO TOKEN");
        const [, payloadB64] = token.split(".");
        const json = JSON.parse(atob(payloadB64));
        console.log(label, json);
        console.log("groups:",
          json["cognito:groups"] || json["groups"] || json["custom:role"]);
      } catch (e) {
        console.error(label, "decode error", e);
      }
    };
    dump("ID TOKEN", idToken ?? undefined);
    dump("ACCESS TOKEN", accessToken ?? undefined);
  }, []);
  useEffect(() => {
    const fetchCiclos = async () => {
      try {
        const data = await ciclosService.getAllYears();
        // Ordenar por año desc (más reciente primero) y tomar los últimos 5
        const sortedCiclos = data
          .sort((a: {id: number, semestre: string, anio: number, activo: boolean}, b: {id: number, semestre: string, anio: number, activo: boolean}) => {
            if (b.anio !== a.anio) return b.anio - a.anio;
            return b.semestre.localeCompare(a.semestre);
          })
          .slice(0, 5);
        setCiclos(sortedCiclos);
      } catch (error) {
        console.error("Error al cargar ciclos:", error);
        setCiclos([]);
      } finally {
        setLoadingCiclos(false);
      }
    };

    const fetchAreas = async () => {
      try {
        const { idToken } = useAuthStore.getState();
        if (!idToken) {
          console.error("No authentication token available");
          return;
        }
        const res = await axiosInstance.get(
          "/areaConocimiento/listarPorUsuarioSub"
        );
        if (!res.data) throw new Error("Error loading áreas");
        const data: Array<{ id: number; nombre: string }> = res.data;
        setAreas(data);
      } catch (error) {
        console.error("Error al cargar áreas:", error);
      } finally {
        setLoadingAreas(false);
      }
    };

    fetchCiclos();
    fetchAreas();
  }, []);

  // Fetch subareas when area selection changes
  useEffect(() => {
    const fetchSubareasForArea = async () => {
      if (selectedArea === "todas") {
        setSubareasForSelectedArea([]);
        return;
      }

      try {
        const res = await axiosInstance.get(
          `/subAreaConocimiento/list/${selectedArea}`
        );
        if (!res.data) throw new Error("Error loading subareas");
        const subareas: Array<{ id: number; nombre: string }> = res.data;
        const subareaIds = subareas.map(s => s.id);
        setSubareasForSelectedArea(subareaIds);
      } catch (error) {
        console.error("Error al cargar subareas para el área seleccionada:", error);
        setSubareasForSelectedArea([]);
      }
    };

    fetchSubareasForArea();
  }, [selectedArea]);
  
  useEffect(() => {
  const toFetch = temasActuales.filter(t => t.juradosCount === undefined);
  if (toFetch.length === 0) return;

    (async () => {
      const results = await Promise.all(
        toFetch.map(t =>
          getExposicionesTema(t.id)
            .then(d => ({ id: t.id, count: d?.miembrosJurado?.length ?? 0 }))
            .catch(() => ({ id: t.id, count: 0 }))
        )
      );

      setTemasActuales(prev =>
        prev.map(t => {
          const r = results.find(x => x.id === t.id);
          return r ? { ...t, juradosCount: r.count } : t;
        })
      );
    })();
  }, [temasActuales]);

  // Función para verificar si un tema tiene jurados asignados
  const hasJurados = (t: any) =>
  (t.jurados && t.jurados.length > 0) ||
  (t.miembrosJurado && t.miembrosJurado.length > 0) ||
  (typeof t.juradosCount === "number" && t.juradosCount > 0);
  const cargarDetallesJurados = async (temaIds: number[]) => {
    setLoadingDetalles(true);
    try {
      const detalles = await Promise.all(
        temaIds.map(async (id) => {
          try {
            const det = await getExposicionesTema(id);
            const jurados = (det.miembrosJurado || []).map((m) => m.nombre);
            // título desde la lista local para evitar otra llamada
            const titulo = temasActuales.find((t:any)=>t.id===id)?.titulo ?? `Tema ${id}`;
            return { id, titulo, jurados };
          } catch {
            const titulo = temasActuales.find((t:any)=>t.id===id)?.titulo ?? `Tema ${id}`;
            return { id, titulo, jurados: [] };
          }
        })
      );
      setDetallesJurados(detalles);
      return detalles;
    } finally {
      setLoadingDetalles(false);
    }
  };

  // Función para preparar estadísticas desde los datos locales
  const prepareAssignmentStats = async () => {
    console.log("temasActuales length:", temasActuales.length);
    console.table(
      temasActuales.slice(0, 10).map(t => ({
        id: t.id,
        titulo: t.titulo,
        jurados_len: t.jurados?.length,
        miembrosJurado_len: t.miembrosJurado?.length,
        juradosCount: t.juradosCount,
        subareas: t.subareas?.map((s:any) => s.nombre).join(", "),
      }))
    );
      // 1) filtra elegibles como en el back
    const elegibles = temasActuales.filter(
      (t:any) => t.estadoTemaNombre === "EN_PROGRESO"
    );

    const ids = elegibles.map((t:any) => t.id);

    setLoadingDetalles(true);
    try {
      // 2) pide al back los jurados reales por tema
      const detalles = await cargarDetallesJurados(ids); // ← recibe IDs
      setDetallesJurados(detalles);

      // 3) estadísticas consistentes con el back
      const total = detalles.length;
      const sinAsignar = detalles.filter(d => d.jurados.length === 0).length;

      // si quieres mantener el “conAreaCoincidente” usa los elegibles sin jurados:
      const sinJuradosSet = new Set(detalles.filter(d => d.jurados.length === 0).map(d => d.id));
      const conAreaCoincidente = elegibles
        .filter((t:any) => sinJuradosSet.has(t.id))
        .filter((t:any) => t.subareas && t.subareas.length > 0) // o t.areaConocimiento?.id
        .length;

      setAssignmentStats({ total, sinAsignar, conAreaCoincidente });
      setShowAssignDialog(true);
    } finally {
      setLoadingDetalles(false);
    }

  };

  // Función para ejecutar la asignación automática
  const executeAutoAssignment = async () => {
    setIsAssigning(true);
    try {
      const { idToken } = useAuthStore.getState();
      if (!idToken) return;

      // usa la tabla del modal (estado real del back)
      const idsElegiblesSinJurados = detallesJurados
        .filter(d => d.jurados.length === 0)
        .map(d => d.id);

      if (idsElegiblesSinJurados.length === 0) {
        toast({ title: "Nada que asignar", description: "No hay temas elegibles sin jurados." });
        return;
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/temas/asignar-jurados-automatico`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${idToken}`, // usa el mismo token que te da ROLE_COORDINADOR
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ temaIds: idsElegiblesSinJurados })
      });
      
      if (!res.ok) throw new Error("Error al asignar jurados");
      const result = await res.json();
      console.log("asignados:", result.asignados);
      console.log("noAsignados:", result.noAsignados); // { [temaId]: "motivo" }

      toast({
        title: "Asignación completada",
        description: `Se asignaron jurados a ${result.asignados} tema(s).`,
      });
      toast({
        title: "Asignación completada",
        description: `Se asignaron jurados a ${result.asignados} temas exitosamente`,
      });

      // vuelve a preparar el modal (lee estado “después” del back)
      await prepareAssignmentStats();
    } catch (error) {
      console.error("Error al asignar jurados:", error);
      toast({
        title: "Error",
        description: "Hubo un problema al asignar los jurados automáticamente",
        variant: "destructive"
      });
    } finally {
      setIsAssigning(false);
    }
  };

  enum TypeView {
    TemasInscritos = "temas-inscritos",
    TemasEliminados = "temas-eliminados",
  }

  const texts = {
    [TypeView.TemasInscritos]: {
      label: "Temas Inscritos",
      title: "Temas Inscritos",
      description: "Gestión de temas de tesis inscritos en el sistema",
    },
    [TypeView.TemasEliminados]: {
      label: "Temas eliminados",
      title: "Temas eliminados",
      description: "Visualiza y restaura temas de tesis eliminados",
    },
  };

  const [selectedTab, setSelectedTab] = useState<TypeView>(TypeView.TemasInscritos);
  
  const onTabChange = (tab: TypeView) => {
    setSelectedTab(tab);
  };

  return (
    <div>
      <Tabs
      value={selectedTab}
      onValueChange={(tab) => onTabChange(tab as TypeView)}
      className="w-full"
    >
      {/* Tabs List */}
      <TabsList className="w-full mb-2">
        {Object.entries(texts).map(([tab, { label }]) => (
          <TabsTrigger key={tab} value={tab}>
            <span className="flex items-center gap-2">
              <span>{label}</span>
            </span>
          </TabsTrigger>
        ))}
      </TabsList>

      {/* Título general */}
      <div className="mb-4">
        <h1 className="text-3xl font-bold text-[#042354]">
          {texts[selectedTab].title}
        </h1>
        <p className="text-muted-foreground">
          {texts[selectedTab].description}
        </p>
      </div>
      
      {/* Content */}
      <TabsContent value={TypeView.TemasInscritos}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {/* <Input placeholder="Buscar por título, estudiante o asesor..." /> */}

            {/* Searchbar */}
            <div className="relative w-full md:flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={"Buscar por título, estudiante o asesor..."}
                className="pl-8 w-full"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" title="Información sobre los estados de los temas">
                  <Info/>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogTitle>Estados del tema</DialogTitle>
                {
                  [
                    EstadoTemaNombre.PREINSCRITO,
                    EstadoTemaNombre.INSCRITO,
                    EstadoTemaNombre.REGISTRADO,
                    EstadoTemaNombre.EN_PROGRESO,
                    EstadoTemaNombre.OBSERVADO,
                    EstadoTemaNombre.RECHAZADO,
                    EstadoTemaNombre.FINALIZADO,
                  ].map((estado) => (
                    <div key={estado} className="flex gap-2 flex-col">
                      <Badge 
                        variant="outline" 
                        className={getBadgeClass(estado)}
                        title={getTooltipText(estado)}
                      >
                        {titleCase((estado ?? "").replace(/_/g, " "))}
                      </Badge>
                      <p className="text-sm text-gray-600" >
                        {getTooltipText(estado)}
                      </p>
                    </div>
                  ))
                }
              </DialogContent>
            </Dialog>
			<div className="flex items-center gap-2">
				<DropdownMenu>
				  <DropdownMenuTrigger asChild>
					<Button variant="outline">
					  {selectedCiclo === "todos" 
						? "Todos los ciclos" 
						: ciclos.find(c => c.id.toString() === selectedCiclo)
						  ? `${ciclos.find(c => c.id.toString() === selectedCiclo)?.anio}-${ciclos.find(c => c.id.toString() === selectedCiclo)?.semestre}`
						  : "Seleccionar ciclo"
					  }
					</Button>
				  </DropdownMenuTrigger>
				  <DropdownMenuContent className="w-56">
					<DropdownMenuLabel>Filtrar por Ciclo</DropdownMenuLabel>
					<DropdownMenuSeparator />
					<DropdownMenuRadioGroup
					  value={selectedCiclo}
					  onValueChange={setSelectedCiclo}
					>
					  <DropdownMenuRadioItem value="todos">
						Todos los ciclos
					  </DropdownMenuRadioItem>
					  {loadingCiclos ? (
						<DropdownMenuRadioItem value="loading" disabled>
						  Cargando...
						</DropdownMenuRadioItem>
					  ) : (
						ciclos.map((ciclo) => (
						  <DropdownMenuRadioItem 
							key={ciclo.id} 
							value={ciclo.id.toString()}
						  >
							{ciclo.anio}-{ciclo.semestre}
							{ciclo.activo && " (Activo)"}
						  </DropdownMenuRadioItem>
						))
					  )}
					</DropdownMenuRadioGroup>
				  </DropdownMenuContent>
				</DropdownMenu>

				<DropdownMenu>
				  <DropdownMenuTrigger asChild>
					<Button variant="outline">
					  {selectedArea === "todas" 
						? "Todas las áreas" 
						: areas.find(a => a.id.toString() === selectedArea)?.nombre || "Seleccionar área"
					  }
					</Button>
				  </DropdownMenuTrigger>
				  <DropdownMenuContent className="w-56">
					<DropdownMenuLabel>Filtrar por Área</DropdownMenuLabel>
					<DropdownMenuSeparator />
					<DropdownMenuRadioGroup
					  value={selectedArea}
					  onValueChange={setSelectedArea}
					>
					  <DropdownMenuRadioItem value="todas">
						Todas las áreas
					  </DropdownMenuRadioItem>
					  {loadingAreas ? (
						<DropdownMenuRadioItem value="loading" disabled>
						  Cargando...
						</DropdownMenuRadioItem>
					  ) : (
						areas.map((area) => (
						  <DropdownMenuRadioItem 
							key={area.id} 
							value={area.id.toString()}
						  >
							{area.nombre}
						  </DropdownMenuRadioItem>
						))
					  )}
					</DropdownMenuRadioGroup>
				  </DropdownMenuContent>
				</DropdownMenu>
				
			<Button 
              onClick={prepareAssignmentStats}
              className="bg-[#042354] hover:bg-[#042354]/90"
              disabled={temasActuales.length === 0}
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Asignar Jurados
            </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <TemasTableCoordinador
            filter={TabValues.TODOS}
            showPostulaciones={false}
            showTipo={false}
            searchQuery={searchQuery}
            cicloId={selectedCiclo === "todos" ? undefined : parseInt(selectedCiclo)}
			      subareaIds={subareaFilter}
            onDataLoaded={setTemasActuales}
          />
        </CardContent>
      </Card>
	        {/* Modal de confirmación de asignación */}
      {mounted && (
      <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Asignación Automática de Jurados</DialogTitle>
            <DialogDescription>
              Se asignarán jurados automáticamente a los temas que no tienen jurados asignados, 
              priorizando docentes con especialización en las áreas correspondientes.
            </DialogDescription>
          </DialogHeader>

          {assignmentStats && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 text-blue-700 mb-1">
                    <AlertCircle className="h-4 w-4" />
                    <span className="text-sm font-medium">Total de temas</span>
                  </div>
                  <p className="text-2xl font-bold text-blue-900">{assignmentStats.total}</p>
                </div>

                <div className="bg-amber-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 text-amber-700 mb-1">
                    <AlertCircle className="h-4 w-4" />
                    <span className="text-sm font-medium">Sin asignar</span>
                  </div>
                  <p className="text-2xl font-bold text-amber-900">{assignmentStats.sinAsignar}</p>
                </div>

                <div className="bg-green-50 p-4 rounded-lg col-span-2">
                  <div className="flex items-center gap-2 text-green-700 mb-1">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-sm font-medium">Con docentes especializados disponibles</span>
                  </div>
                  <p className="text-2xl font-bold text-green-900">{assignmentStats.conAreaCoincidente}</p>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-600">
                <p className="font-medium mb-2">Criterios de asignación:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Especialización del docente en el área del tema</li>
                  <li>Carga actual de trabajo del docente</li>
                  <li>Evitar conflictos de interés (asesor ≠ jurado)</li>
                  <li>Disponibilidad del docente</li>
                </ul>
              </div>
            </div>
          )}
          <div className="mt-4 border rounded-lg overflow-hidden">
            <div className="p-3 border-b font-medium">Temas y jurados asignados</div>

            {loadingDetalles ? (
              <div className="p-4 text-sm text-muted-foreground">Cargando detalles…</div>
            ) : (
              <div className="max-h-72 overflow-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-2 w-[60%]">Título</th>
                      <th className="text-left p-2">Jurados</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detallesJurados.map((d) => (
                      <tr key={d.id} className="border-t">
                        <td className="p-2 align-top">{d.titulo}</td>
                        <td className="p-2 align-top">
                          {d.jurados.length > 0 ? (
                            <ul className="list-disc list-inside space-y-1">
                              {d.jurados.map((n, idx) => (
                                <li key={idx}>{n}</li>
                              ))}
                            </ul>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowAssignDialog(false)}
              disabled={isAssigning}
            >
              Cancelar
            </Button>
            <Button 
              onClick={executeAutoAssignment}
              disabled={isAssigning || (assignmentStats?.sinAsignar === 0)}
              className="bg-[#042354] hover:bg-[#042354]/90"
            >
              {isAssigning ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Asignando...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Confirmar Asignación
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      )}
      </TabsContent>
      <TabsContent value={TypeView.TemasEliminados}>
        <ThesisTopicManagement /> 
      </TabsContent>
      </Tabs>
    </div>
  );
};

export default TemasCoordinadorPage;

