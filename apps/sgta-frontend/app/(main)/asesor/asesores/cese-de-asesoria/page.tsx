// src/app/asesor/asesores/cese-de-asesoria/page.tsx
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { PlusCircle, Loader2, AlertTriangle, Search, X } from "lucide-react";
import SolicitarCeseModal from "@/features/asesores/components/cessation-request/modals/SolicitarCeseModal";
import { useAsesorActiveSupervisingTopics } from "@/features/asesores/queries/asesorQueries";
import MisSolicitudesDeCeseTable from "@/features/asesores/components/cessation-request/MisSolicitudesDeCeseTable";
import { useMisSolicitudesDeCese } from "@/features/asesores/queries/asesorQueries";
import CessationRequestPagination from "@/features/asesores/components/cessation-request/pagination-cessation-request";
import { InfoTooltip } from "@/components/custom/info-tooltip";
import { AreaTematica, SubAreaTematica } from "@/features/asesores/types/perfil/entidades";
import { CicloVigencia } from "@/features/temas/types/solicitudes/entities";
import { listarTodosLosCiclosIndicaVigentes } from "@/features/temas/types/solicitudes/data";
import { CicloVigenciaDropdown } from "@/features/comite/components/CicloVigenciaDropdown";
import { getAreasConocimientoAsociadosRol, getSubAreasConocimientoAsociadosRol } from "@/features/asesores/services/cese-tema-services";

const SEARCH_DEBOUNCE_MS = 1500;

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

interface RequestSearchFiltersProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  statusValue: string;
  onStatusValueChange: (value: string) => void;
  areaId: number;
  onAreaChange: (value: number) => void;
  subAreaId: number;
  onSubAreaChange: (value: number) => void;
  cicloId: number;
  onCicloChange: (value: number) => void;
  itemsPerPage: number;
  onItemsPerPageChange: (value: number) => void;
  filtersLoading: boolean;
  ciclosLoading: boolean;
  hayCicloVigente: boolean;
  areas: AreaTematica[];
  subAreas: SubAreaTematica[];
  ciclos: CicloVigencia[];
}

function RequestSearchFilters({
  searchTerm,
  onSearchChange,
  statusValue,
  onStatusValueChange,
  areaId,
  onAreaChange,
  subAreaId,
  onSubAreaChange,
  cicloId,
  onCicloChange,
  itemsPerPage,
  onItemsPerPageChange,
  filtersLoading,
  ciclosLoading,
  hayCicloVigente,
  areas,
  subAreas,
  ciclos,
}: Readonly<RequestSearchFiltersProps>) {
  const isInitialLoading = filtersLoading || ciclosLoading;

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <Tabs value={statusValue} onValueChange={onStatusValueChange}>
          <TabsList className="flex-wrap">
            <TabsTrigger value="">Todas</TabsTrigger>
            <TabsTrigger value="PENDIENTE">Pendientes</TabsTrigger>
            <TabsTrigger value="ACEPTADA">Aceptadas</TabsTrigger>
            <TabsTrigger value="RECHAZADA">Rechazadas</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-4">
          {!ciclosLoading && !hayCicloVigente && (
            <InfoTooltip content="No hay un ciclo actualmente vigente" />
          )}

          <CicloVigenciaDropdown
            ciclos={ciclos}
            selectedCicloId={cicloId}
            onCicloChange={onCicloChange}
            isLoading={ciclosLoading}
          />

          <div className="flex items-center space-x-2">
            <Label htmlFor="items-per-page" className="text-sm font-medium whitespace-nowrap">
              Mostrar:
            </Label>
            <Select
              value={itemsPerPage.toString()}
              onValueChange={(value) => onItemsPerPageChange(Number(value))}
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
        <div className="flex-1">
          <Label htmlFor="area-tematica" className="text-sm font-medium mb-2 block">
            Área Temática
          </Label>
          <Select
            value={areaId.toString()}
            onValueChange={(value) => onAreaChange(Number(value))}
            disabled={isInitialLoading}
          >
            <SelectTrigger id="area-tematica" className="w-full">
              <SelectValue>
                <div
                  className="break-words whitespace-normal overflow-hidden"
                  title={areas.find((a) => a.idArea === areaId)?.nombre || "Seleccionar área"}
                  style={{ lineHeight: "1rem", maxHeight: "4rem" }}
                >
                  {isInitialLoading ? (
                    <span className="flex items-center">
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Cargando filtros...
                    </span>
                  ) : areas.length === 0 ? (
                    "No hay áreas disponibles"
                  ) : (
                    areas.find((a) => a.idArea === areaId)?.nombre || "Seleccionar área"
                  )}
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {areas.length === 0 ? (
                <SelectItem value="0" disabled>
                  No hay áreas disponibles
                </SelectItem>
              ) : (
                areas.map((area) => (
                  <SelectItem key={area.idArea} value={area.idArea.toString()}>
                    {area.nombre}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1">
          <Label htmlFor="subarea-tematica" className="text-sm font-medium mb-2 block">
            Subárea temática
          </Label>
          <Select
            value={subAreaId.toString()}
            onValueChange={(value) => onSubAreaChange(Number(value))}
            disabled={isInitialLoading}
          >
            <SelectTrigger id="subarea-tematica" className="w-full">
              <SelectValue>
                <div
                  className="break-words whitespace-normal overflow-hidden"
                  title={subAreas.find((sa) => sa.id === subAreaId)?.nombre || "Seleccionar subárea"}
                  style={{ lineHeight: "1rem", maxHeight: "4rem" }}
                >
                  {isInitialLoading ? (
                    <span className="flex items-center">
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Cargando filtros...
                    </span>
                  ) : subAreas.length === 0 ? (
                    "No hay subáreas disponibles"
                  ) : (
                    subAreas.find((sa) => sa.id === subAreaId)?.nombre || "Seleccionar subárea"
                  )}
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {subAreas.length === 0 ? (
                <SelectItem value="0" disabled>
                  No hay subáreas disponibles
                </SelectItem>
              ) : (
                subAreas.map((subArea) => (
                  <SelectItem key={subArea.id} value={subArea.id.toString()}>
                    {subArea.nombre}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1">
          <Label htmlFor="search" className="text-sm font-medium mb-2 block">
            Búsqueda
          </Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              id="search"
              className="pl-10 w-full"
              placeholder="Buscar por tema o código"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {searchTerm && (
              <X
                className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 hover:text-gray-600 cursor-pointer"
                onClick={() => onSearchChange("")}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const AsesorCeseDeAsesoriaPage = () => {
  const [isSolicitarCeseModalOpen, setIsSolicitarCeseModalOpen] = useState(false);
  
  // Estados de filtrado
  const [busqueda, setBusqueda] = useState("");
  const [status, setStatus] = useState("");
  const [areaId, setAreaId] = useState(0);
  const [subAreaId, setSubAreaId] = useState(0);
  const [cicloId, setCicloId] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(0);

  // Estados para filtros
  const [todasLasAreas, setTodasLasAreas] = useState<AreaTematica[]>([]);
  const [todasLasSubAreas, setTodasLasSubAreas] = useState<SubAreaTematica[]>([]);
  const [todosLosCiclos, setTodosLosCiclos] = useState<CicloVigencia[]>([]);
  const [hayCicloVigente, setHayCicloVigente] = useState<boolean>(false);
  const [filtersLoading, setFiltersLoading] = useState(true);
  const [ciclosLoading, setCiclosLoading] = useState(true);

  const debouncedSearchQuery = useDebounce(busqueda, SEARCH_DEBOUNCE_MS);

  // Hook para obtener los temas que el asesor supervisa (para el modal de nueva solicitud)
  const { 
    data: temasAsesorados, 
    isLoading: isLoadingTemasAsesorados, 
    isError: isErrorTemasAsesorados,
    error: errorTemasAsesorados,
    refetch: refetchTemasAsesorados 
  } = useAsesorActiveSupervisingTopics();

  // Hook para obtener las solicitudes de cese con filtros
  const { 
    data: misSolicitudesData,
    isLoading: isLoadingMisSolicitudes, 
    isFetching: isFetchingMisSolicitudes,
    isError: isErrorMisSolicitudes,
    error: errorMisSolicitudes,
    refetch: refetchMisSolicitudes 
  } = useMisSolicitudesDeCese(
    currentPage, 
    itemsPerPage,
    {
      criterioBusqueda: debouncedSearchQuery,
      areaConocimientoId: areaId,
      subareaConocimientoId: subAreaId,
      cicloId: cicloId,
      status: status
    }
  );

  // Cargar ciclos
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
      } finally {
        setCiclosLoading(false);
      }
    };
    loadCiclos();
  }, []);

  // Cargar áreas y subáreas
  useEffect(() => {
    const loadAllFilters = async () => {
      setFiltersLoading(true);
      try {
        const areasTematicas = await getAreasConocimientoAsociadosRol();
        const areasConTodas: AreaTematica[] = [
          { idArea: 0, nombre: "Todas las áreas" },
          ...areasTematicas,
        ];
        setTodasLasAreas(areasConTodas);

        const todasSubAreas = await getSubAreasConocimientoAsociadosRol(0);
        const subareasConTodas: SubAreaTematica[] = [
          { id: 0, nombre: "Todas las subáreas", areaTematicaId: 0 },
          ...todasSubAreas,
        ];
        setTodasLasSubAreas(subareasConTodas);
      } catch (error) {
        console.error("Error al cargar filtros:", error);
        setTodasLasAreas([{ idArea: 0, nombre: "Todas las áreas" }]);
        setTodasLasSubAreas([{ id: 0, nombre: "Todas las subáreas", areaTematicaId: 0 }]);
      } finally {
        setFiltersLoading(false);
      }
    };
    loadAllFilters();
  }, []);

  // Filtrar subáreas según área seleccionada
  const subAreasFiltradas = useMemo(() => {
    if (areaId === 0) {
      return todasLasSubAreas;
    }

    const subareasFiltradas = todasLasSubAreas.filter(
      (subarea) => subarea.areaTematicaId === areaId || subarea.id === 0
    );

    return subareasFiltradas;
  }, [areaId, todasLasSubAreas]);

  // Resetear subárea si no existe en las filtradas
  useEffect(() => {
    if (subAreaId !== 0) {
      const subAreaExists = subAreasFiltradas.some((sa) => sa.id === subAreaId);
      if (!subAreaExists) {
        setSubAreaId(0);
      }
    }
  }, [subAreasFiltradas, subAreaId]);

  // Resetear página cuando cambian los filtros
  useEffect(() => {
    setCurrentPage(0);
  }, [status, debouncedSearchQuery, areaId, subAreaId, cicloId, itemsPerPage]);

  const handleOpenModal = () => setIsSolicitarCeseModalOpen(true);
  const handleCloseModal = () => setIsSolicitarCeseModalOpen(false);

  const handleSolicitudCeseSuccess = () => {
    refetchTemasAsesorados?.(); 
    refetchMisSolicitudes?.();
  };

  const handleMyRequestsPageChange = (newPage: number) => {
    setCurrentPage(newPage - 1); // Convertir de 1-indexed a 0-indexed
  };

  const isInitialLoading = filtersLoading || ciclosLoading;
  const totalElements = misSolicitudesData?.totalElements || 0;

  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div className="mb-4 sm:mb-0">
          <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">
            Solicitudes de Cese de Asesoría
          </h1>
          <p className="text-muted-foreground max-w-3xl">
            Inicie una nueva solicitud de cese o revise el estado de sus solicitudes enviadas.
            {!isInitialLoading && !isLoadingMisSolicitudes && (
              <span className="ml-2 text-primary font-medium">
                ({totalElements} {totalElements === 1 ? "resultado" : "resultados"})
              </span>
            )}
          </p>
        </div>
        <Button 
          onClick={handleOpenModal} 
          disabled={isLoadingTemasAsesorados}
        >
          {isLoadingTemasAsesorados ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <PlusCircle className="mr-2 h-4 w-4" />
          )}
          Nueva Solicitud de Cese
        </Button>
      </div>

      <Card className="p-4 shadow-sm">
        <RequestSearchFilters
          searchTerm={busqueda}
          onSearchChange={setBusqueda}
          statusValue={status}
          onStatusValueChange={setStatus}
          areaId={areaId}
          onAreaChange={setAreaId}
          subAreaId={subAreaId}
          onSubAreaChange={setSubAreaId}
          cicloId={cicloId}
          onCicloChange={setCicloId}
          itemsPerPage={itemsPerPage}
          onItemsPerPageChange={setItemsPerPage}
          filtersLoading={filtersLoading}
          ciclosLoading={ciclosLoading}
          hayCicloVigente={hayCicloVigente}
          areas={todasLasAreas}
          subAreas={subAreasFiltradas}
          ciclos={todosLosCiclos}
        />
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Historial de Mis Solicitudes Enviadas</CardTitle>
          <CardDescription>
            Estado de las solicitudes de cese que ha iniciado.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Mostrar error si hay error y no está cargando */}
          {isErrorMisSolicitudes && !isFetchingMisSolicitudes && (
            <div className="p-4 text-center text-red-500">
              <p>Error al cargar sus solicitudes: {errorMisSolicitudes?.message || "Error desconocido"}</p>
              <Button variant="outline" size="sm" onClick={() => refetchMisSolicitudes()} className="mt-2">
                Reintentar
              </Button>
            </div>
          )}
          
          {/* SPINNER: Mostrar cuando está fetching (cargando o recargando) */}
          {isFetchingMisSolicitudes && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground mr-2" />
              <p className="text-muted-foreground">Cargando solicitudes...</p>
            </div>
          )}
          
          {/* Mostrar contenido SOLO cuando NO está fetching y NO hay error */}
          {!isFetchingMisSolicitudes && !isErrorMisSolicitudes && misSolicitudesData && (
            misSolicitudesData.requests.length > 0 ? (
              <>
                <MisSolicitudesDeCeseTable requests={misSolicitudesData.requests} />
                {misSolicitudesData.totalPages > 1 && (
                  <div className="mt-6 flex justify-center">
                    <CessationRequestPagination
                      currentPage={misSolicitudesData.currentPage + 1}
                      totalPages={misSolicitudesData.totalPages}
                      onPageChange={handleMyRequestsPageChange}
                    />
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground py-12 text-center">
                {debouncedSearchQuery || status || areaId !== 0 || subAreaId !== 0
                  ? "No se encontraron solicitudes que coincidan con los filtros seleccionados."
                  : "No ha enviado ninguna solicitud de cese todavía."}
              </p>
            )
          )}
        </CardContent>
      </Card>

      <SolicitarCeseModal
        isOpen={isSolicitarCeseModalOpen}
        onClose={handleCloseModal}
        temasDisponibles={temasAsesorados || []}
        isLoadingTemas={isLoadingTemasAsesorados}
        onSuccess={handleSolicitudCeseSuccess}
      />

      {isErrorTemasAsesorados && !isLoadingTemasAsesorados && !isSolicitarCeseModalOpen && (
        <Card className="mt-6 border-red-500 bg-red-50">
          <CardHeader className="flex flex-row items-center space-x-2 !pb-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <CardTitle className="text-red-700 text-lg">Error al Cargar Temas para Nueva Solicitud</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-red-600">
              No se pudieron cargar sus temas de asesoría. No podrá crear una nueva solicitud de cese en este momento.
            </p>
            {errorTemasAsesorados?.message && <p className="text-xs mt-1">Detalle: {errorTemasAsesorados.message}</p>}
            <Button variant="outline" size="sm" onClick={() => refetchTemasAsesorados()} className="mt-2">
              Reintentar Carga de Temas
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AsesorCeseDeAsesoriaPage;