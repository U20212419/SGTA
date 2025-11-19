"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CessationRequestPagination from "@/features/asesores/components/cessation-request/pagination-cessation-request";
import { Loader2, Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SolicitudesTableGeneral } from "../../temas/components/coordinador/table-solicitudes-general";
import { CicloVigencia, SolicitudGeneral } from "../../temas/types/solicitudes/entities";
import { StatusSolicitudCambioTema } from "@/features/temas/types/solicitudes/enums";
import { pageSolicitudesCambioTemaTexts } from "@/features/temas/types/solicitudes/constants";
import { RolSolicitudTemaEnum } from "../dtos/RolSolicitudTemaDto";
import { listarSolicitudesCambioTemasPorEstadoCriterioBusqueda, listarTodosLosCiclosIndicaVigentes, TipoSolicitudCambioTema, tiposSolicitudCambioTema } from "@/features/temas/types/solicitudes/data";
import { PageResponse } from "@/features/configuracion/services/etapa-formativa-ciclo";
import { useDebounce } from "@/hooks/use-debounce";
import { getAreasConocimientoAsociadosRol, getSubAreasConocimientoAsociadosRol } from "@/features/asesores/services/cese-tema-services";
import { AreaTematica, SubAreaTematica } from "@/features/asesores/types/perfil/entidades";
import { CicloVigenciaDropdown } from "./CicloVigenciaDropdown";
import { InfoTooltip } from "@/components/custom/info-tooltip";

interface SolicitudesCambioTemasProps {
  readonly rolename: RolSolicitudTemaEnum;
}

const SEARCH_DEBOUNCE_MS = 1500;

export default function SolicitudesCambioTemas({
  rolename
}: SolicitudesCambioTemasProps) {
  const [estadoSolicitud, setEstadoSolicitud] = useState<string>("");
  const [tipoSolicitud, setTipoSolicitud] = useState<TipoSolicitudCambioTema>(TipoSolicitudCambioTema.TODOS);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(false);
  
  const [areaId, setAreaId] = useState(0);
  const [subAreaId, setSubAreaId] = useState(0);
  const [cicloId, setCicloId] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  const [solicitudes, setSolicitudes] = useState<SolicitudGeneral[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [todasLasAreas, setTodasLasAreas] = useState<AreaTematica[]>([]);
  const [todasLasSubAreas, setTodasLasSubAreas] = useState<SubAreaTematica[]>([]);
  const [todosLosCiclos, setTodosLosCiclos] = useState<CicloVigencia[]>([]);
  const [hayCicloVigente, setHayCicloVigente] = useState<boolean>(false);
  const [filtersLoading, setFiltersLoading] = useState(true);
  const [ciclosLoading, setCiclosLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const debouncedSearchQuery = useDebounce(searchQuery, SEARCH_DEBOUNCE_MS);

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const loadCiclos = async () => {
      setCiclosLoading(true);
      try {
        const ciclos = await listarTodosLosCiclosIndicaVigentes();
        setTodosLosCiclos(ciclos);
        
        const primerCicloVigente = ciclos.find((c) => c.esVigente);
        const existeCicloVigente = ciclos.some((c) => c.esVigente);
        setHayCicloVigente(existeCicloVigente);
        
        if (primerCicloVigente) {
          setCicloId(primerCicloVigente.id);
        } else {
          setCicloId(0);
        }
      } catch (error) {
        console.error("Error al cargar ciclos:", error);
        setTodosLosCiclos([]);
        setCicloId(0);
        setError("No se pudieron cargar los ciclos.");
      } finally {
        setCiclosLoading(false);
      }
    };
    loadCiclos();
  }, []);

  useEffect(() => {
    const loadAllFilters = async () => {
      setFiltersLoading(true);
      try {
        const rol = rolename === RolSolicitudTemaEnum.COORDINADOR ? "coordinador" : 
                    rolename === RolSolicitudTemaEnum.COMITE ? "comite" : "asesor";

        const areasTematicas = await getAreasConocimientoAsociadosRol(rol);
        const areasConTodas: AreaTematica[] = [
          { idArea: 0, nombre: "Todas las áreas" },
          ...areasTematicas
        ];
        setTodasLasAreas(areasConTodas);

        const todasSubAreas = await getSubAreasConocimientoAsociadosRol(0);
        const subareasConTodas: SubAreaTematica[] = [
          { id: 0, nombre: "Todas las subáreas", areaTematicaId: 0 },
          ...todasSubAreas
        ];
        setTodasLasSubAreas(subareasConTodas);
      } catch (error) {
        console.error("Error al cargar filtros:", error);
        setTodasLasAreas([{ idArea: 0, nombre: "Todas las áreas" }]);
        setTodasLasSubAreas([{ id: 0, nombre: "Todas las subáreas", areaTematicaId: 0 }]);
        setError("No se pudieron cargar los filtros.");
      } finally {
        setFiltersLoading(false);
      }
    };
    loadAllFilters();
  }, [rolename]);

  const subAreasFiltradas = useMemo(() => {
    if (areaId === 0) {
      return todasLasSubAreas;
    }
    
    const subareasFiltradas = todasLasSubAreas.filter(
      (subarea) => subarea.areaTematicaId === areaId || subarea.id === 0
    );
    
    return subareasFiltradas;
  }, [areaId, todasLasSubAreas]);

  useEffect(() => {
    if (subAreaId !== 0) {
      const subAreaExists = subAreasFiltradas.some((sa) => sa.id === subAreaId);
      if (!subAreaExists) {
        setSubAreaId(0);
      }
    }
  }, [subAreasFiltradas, subAreaId]);

  const fetchSolicitudes = useCallback(async (
    page: number,
    estado: string,
    tipo: TipoSolicitudCambioTema,
    criterioBusqueda: string,
    ciclo: number,
    area: number,
    subArea: number,
    size: number,
    signal?: AbortSignal
  ) => {
    setLoading(true);
    setError(null);

    try {
      const response: PageResponse<SolicitudGeneral> = 
        await listarSolicitudesCambioTemasPorEstadoCriterioBusqueda(
          {
            criterioBusqueda: criterioBusqueda,
            estadoSolicitud: estado as StatusSolicitudCambioTema,
            tipoSolicitud: tipo,
            cicloId: ciclo,
            areaConocimientoId: area,
            subAreaConocimientoId: subArea,
          },
          {
            page: page,
            size: size
          }
        );

      if (!signal?.aborted) {
        setSolicitudes(response.content);
        setTotalPages(response.totalPages);
        setTotalElements(response.totalElements);
      }
    } catch (err) {
      if (!signal?.aborted) {
        console.error("Error cargando solicitudes:", err);
        setError("No se pudieron cargar las solicitudes. Por favor, intente nuevamente.");
        setSolicitudes([]);
        setTotalPages(0);
        setTotalElements(0);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    setCurrentPage(0);
  }, [estadoSolicitud, tipoSolicitud, debouncedSearchQuery, areaId, subAreaId, cicloId, itemsPerPage]);

  useEffect(() => {
    if (filtersLoading || ciclosLoading) {
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    fetchSolicitudes(
      currentPage,
      estadoSolicitud,
      tipoSolicitud,
      debouncedSearchQuery,
      cicloId,
      areaId,
      subAreaId,
      itemsPerPage,
      abortController.signal
    );

    return () => {
      abortController.abort();
    };
  }, [
    currentPage,
    estadoSolicitud,
    tipoSolicitud,
    debouncedSearchQuery,
    cicloId,
    areaId,
    subAreaId,
    itemsPerPage,
    filtersLoading,
    ciclosLoading,
    fetchSolicitudes,
  ]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page - 1);
  };

  const handleEstadoChange = (newEstado: string) => {
    setEstadoSolicitud(newEstado);
  };

  const handleTipoChange = (newTipo: TipoSolicitudCambioTema) => {
    setTipoSolicitud(newTipo);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
  };

  const handleAreaChange = (value: number) => {
    setAreaId(value);
  };

  const handleSubAreaChange = (value: number) => {
    setSubAreaId(value);
  };

  const handleCicloChange = (value: number) => {
    setCicloId(value);
  };

  const getEstadoConfig = () => {
    if (estadoSolicitud === "") {
      return {
        title: "Todas las Solicitudes de Cambio",
        description: "Revise y gestione todas las solicitudes de cambio de tema.",
        label: "Todas"
      };
    }
    
    const estadoKey = estadoSolicitud as StatusSolicitudCambioTema;
    const config = pageSolicitudesCambioTemaTexts.states[estadoKey as keyof typeof pageSolicitudesCambioTemaTexts.states];
    
    return config || {
      title: "Solicitudes de Cambio de Tema",
      description: "Revise y gestione las solicitudes de cambio de tema.",
      label: "Solicitudes"
    };
  };

  const estadoConfig = getEstadoConfig();
  const { title, description } = estadoConfig;

  const isInitialLoading = filtersLoading || ciclosLoading;

  return (
    <div className="container mx-auto py-8 px-4 max-w-9xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">
          Solicitudes de Cambio de Tema
        </h1>
        <p className="text-muted-foreground max-w-3xl">
          {description}
          {!isInitialLoading && !loading && (
            <span className="ml-2 text-primary font-medium">
              ({totalElements} {totalElements === 1 ? "resultado" : "resultados"})
            </span>
          )}
        </p>
      </div>

      <Card className="p-4 shadow-sm">
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4 flex-1">
              <Tabs value={estadoSolicitud} onValueChange={handleEstadoChange}>
                <TabsList className="flex-wrap">
                  <TabsTrigger value="">Todas</TabsTrigger>
                  <TabsTrigger value={StatusSolicitudCambioTema.PENDIENTE}>
                    {pageSolicitudesCambioTemaTexts.states[StatusSolicitudCambioTema.PENDIENTE].label}
                  </TabsTrigger>
                  <TabsTrigger value={StatusSolicitudCambioTema.ACEPTADA}>
                    {pageSolicitudesCambioTemaTexts.states[StatusSolicitudCambioTema.ACEPTADA].label}
                  </TabsTrigger>
                  <TabsTrigger value={StatusSolicitudCambioTema.RECHAZADA}>
                    {pageSolicitudesCambioTemaTexts.states[StatusSolicitudCambioTema.RECHAZADA].label}
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="flex items-center gap-4">
              {
                !ciclosLoading && !hayCicloVigente &&
                <InfoTooltip content="No hay un ciclo actualmente vigente"/>
              }

              <CicloVigenciaDropdown
                ciclos={todosLosCiclos}
                selectedCicloId={cicloId}
                onCicloChange={handleCicloChange}
                isLoading={ciclosLoading}
              />

              <div className="flex items-center space-x-2">
                <Label htmlFor="items-per-page" className="text-sm font-medium whitespace-nowrap">
                  Mostrar:
                </Label>
                <Select
                  value={itemsPerPage.toString()}
                  onValueChange={(value) => setItemsPerPage(Number(value))}
                >
                  <SelectTrigger id="items-per-page" className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 basis-4">
              <Label htmlFor="area-tematica" className="text-sm font-medium mb-2 block">
                Área Temática
              </Label>
              <Select
                value={areaId.toString()}
                onValueChange={(value) => handleAreaChange(Number(value))}
                disabled={isInitialLoading}
              >
                <SelectTrigger id="area-tematica" className="w-full">
                  <SelectValue>
                    <div className="break-words whitespace-normal overflow-hidden" style={{ lineHeight: "1rem", maxHeight: "4rem" }}>
                      {isInitialLoading ? (
                        <span className="flex items-center">
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          Cargando filtros...
                        </span>
                      ) : todasLasAreas.length === 0 ? (
                        "No hay áreas disponibles"
                      ) : (
                        todasLasAreas.find((a) => a.idArea === areaId)?.nombre || "Seleccionar área"
                      )}
                    </div>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {todasLasAreas.length === 0 ? (
                    <SelectItem value="0" disabled>
                      No hay áreas disponibles
                    </SelectItem>
                  ) : (
                    todasLasAreas.map((area) => (
                      <SelectItem key={area.idArea} value={area.idArea.toString()}>
                        {area.nombre}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1 basis-4">
              <Label htmlFor="subarea-tematica" className="text-sm font-medium mb-2 block">
                Subárea temática
              </Label>
              <Select
                value={subAreaId.toString()}
                onValueChange={(value) => handleSubAreaChange(Number(value))}
                disabled={isInitialLoading}
              >
                <SelectTrigger id="subarea-tematica" className="w-full">
                  <SelectValue>
                    <div className="break-words whitespace-normal overflow-hidden" style={{ lineHeight: "1rem", maxHeight: "4rem" }}>
                      {isInitialLoading ? (
                        <span className="flex items-center">
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          Cargando filtros...
                        </span>
                      ) : subAreasFiltradas.length === 0 ? (
                        "No hay subáreas disponibles"
                      ) : (
                        subAreasFiltradas.find((sa) => sa.id === subAreaId)?.nombre || "Seleccionar subárea"
                      )}
                    </div>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {subAreasFiltradas.length === 0 ? (
                    <SelectItem value="0" disabled>
                      No hay subáreas disponibles
                    </SelectItem>
                  ) : (
                    subAreasFiltradas.map((subArea) => (
                      <SelectItem key={subArea.id} value={subArea.id.toString()}>
                        {subArea.nombre}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1 basis-1">
              <Label htmlFor="tipo-solicitud" className="text-sm font-medium mb-2 block">
                Tipo de Solicitud
              </Label>
              <Select
                value={tipoSolicitud}
                onValueChange={(value) => handleTipoChange(value as TipoSolicitudCambioTema)}
              >
                <SelectTrigger id="tipo-solicitud" className="w-full">
                  <SelectValue placeholder="Tipo de solicitud" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(tiposSolicitudCambioTema).map(([key, tipo]) => (
                    <SelectItem key={key} value={tipo.value}>
                      {tipo.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-3 max-w-[450px]">
              <Label htmlFor="search" className="text-sm font-medium mb-2 block">
                Búsqueda
              </Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  className="pl-10 w-full"
                  placeholder={pageSolicitudesCambioTemaTexts.searchbar.placeholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <X
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 hover:text-gray-600 cursor-pointer"
                    onClick={handleClearSearch}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <SolicitudesTableGeneral
            solicitudes={solicitudes}
            loading={loading || isInitialLoading}
            roleName={rolename}
            error={error}
          />
        </CardContent>

        {!loading && !isInitialLoading && totalPages > 1 && (
          <div className="px-6 pb-6">
            <CessationRequestPagination
              currentPage={currentPage + 1}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </Card>
    </div>
  );
}