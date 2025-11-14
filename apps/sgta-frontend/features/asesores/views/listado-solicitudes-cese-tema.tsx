"use client";

import type React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
  Check,
  Clock,
  Eye,
  FileText,
  Loader2,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getAreasConocimientoAsociadosRol, getResumenesSolicitudCeseTema, getSubAreasConocimientoAsociadosRol } from "../services/cese-tema-services";
import CessationRequestPagination from "../components/cessation-request/pagination-cessation-request";
import { PageResponse } from "@/features/configuracion/services/etapa-formativa-ciclo";
import { InfoTooltip } from "@/components/custom/info-tooltip";
import { AreaTematica, SubAreaTematica } from "../types/perfil/entidades";

interface SolicitudCeseTemaResumen {
  solicitudId: number;
  fechaEnvio: string;
  estadoGlobal: string;
  estadoAccion: string;
  temaId: number;
  temaTitulo: string;
  temaCodigo: string;
  nombreSolicitante: string;
  correoSolicitante: string;
  nombreAsesorActual: string;
  subareasTematicas: string[];
}

const SEARCH_DEBOUNCE_MS = 1500;

// Hook para debounce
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

// COMPONENTE DE FILTROS ACTUALIZADO
function RequestSearchFilters({
  searchTerm,
  onSearchChange,
  statusValue,
  onStatusValueChange,
  areaId,
  onAreaChange,
  subAreaId,
  onSubAreaChange,
  esCicloVigente,
  onCicloVigenteChange,
  itemsPerPage,
  onItemsPerPageChange,
  areasLoading,
  subAreasLoading,
  areas,
  subAreas,
}: Readonly<{
  searchTerm: string;
  onSearchChange: (term: string) => void;
  statusValue: string;
  onStatusValueChange: (value: string) => void;
  areaId: number;
  onAreaChange: (value: number) => void;
  subAreaId: number;
  onSubAreaChange: (value: number) => void;
  esCicloVigente: boolean;
  onCicloVigenteChange: (value: boolean) => void;
  itemsPerPage: number;
  onItemsPerPageChange: (value: number) => void;
  areasLoading: boolean;
  subAreasLoading: boolean;
  areas: AreaTematica[];
  subAreas: SubAreaTematica[];
}>) {
  return (
    <div className="space-y-4">
      {/* Primera fila: Tabs de estado + Switch + Items por página */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <Tabs value={statusValue} onValueChange={onStatusValueChange}>
          <TabsList className="flex-wrap">
            <TabsTrigger value="">Todas</TabsTrigger>
            <TabsTrigger value="PENDIENTE">Pendientes</TabsTrigger>
            <TabsTrigger value="ACEPTADA">Aprobadas</TabsTrigger>
            <TabsTrigger value="RECHAZADA">Rechazadas</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-4">
          {/* Switch de ciclo vigente */}
          <div className="flex items-center space-x-2">
            <Switch
              id="ciclo-vigente"
              checked={esCicloVigente}
              onCheckedChange={onCicloVigenteChange}
            />
            <Label htmlFor="ciclo-vigente" className="text-sm font-medium cursor-pointer">
              Ciclo vigente
            </Label>
          </div>

          {/* Selector de items por página */}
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

      {/* Segunda fila: Selectores de área y subárea + búsqueda */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Selector de Área Temática */}
        <div className="flex-1">
          <Label htmlFor="area-tematica" className="text-sm font-medium mb-2 block">
            Área Temática asociada
          </Label>
          <Select
            value={areaId.toString()}
            onValueChange={(value) => onAreaChange(Number(value))}
            disabled={areasLoading}
          >
            <SelectTrigger id="area-tematica" className="w-full">
              <SelectValue>
                <div className="break-words whitespace-normal overflow-hidden" title={areas.find((a) => a.idArea === areaId)?.nombre || "Seleccionar área"} style={{ lineHeight: "1rem", maxHeight: "4rem" }}>
                  {areasLoading ? (
                    <span className="flex items-center">
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Cargando...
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

        {/* Selector de Subárea Temática */}
        <div className="flex-1">
          <Label htmlFor="subarea-tematica" className="text-sm font-medium mb-2 block">
            Subárea temática asociadas
          </Label>
          <Select
            value={subAreaId.toString()}
            onValueChange={(value) => onSubAreaChange(Number(value))}
            disabled={subAreasLoading}
          >
            <SelectTrigger id="subarea-tematica" className="w-full">
              <SelectValue>
                <div className="break-words whitespace-normal overflow-hidden" title={subAreas.find((sa) => sa.id === subAreaId)?.nombre || "Seleccionar subárea"} style={{ lineHeight: "1rem", maxHeight: "4rem" }}>
                  {subAreasLoading ? (
                    <span className="flex items-center">
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Cargando...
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

        {/* Barra de búsqueda */}
        <div className="flex-1">
          <Label htmlFor="search" className="text-sm font-medium mb-2 block">
            Búsqueda
          </Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              id="search"
              className="pl-10 w-full"
              placeholder="Buscar por nombre, tema o asesor"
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

// Componente de tabla
function TablaSolicitudesCeseTema({
  solicitudes = [],
  getEstadoBadge,
  rutaDetalle,
  loading,
  busqueda,
}: Readonly<{
  solicitudes: SolicitudCeseTemaResumen[];
  getEstadoBadge: (estado: string) => React.ReactNode;
  rutaDetalle: string;
  loading: boolean;
  busqueda: string;
}>) {
  if (!solicitudes || !Array.isArray(solicitudes)) {
    return null;
  }

  return (
    <div className="rounded-lg border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <Table className="w-full table-fixed min-w-[900px]">
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="font-semibold text-gray-900 w-[12%]">
                Código de Tema
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[17%]">
                Título de Tema
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[17%]">
                Subáreas
                <InfoTooltip content="Lista de subáreas de conocimiento del tema y áreas de conocimiento asociadas a cada subárea" />
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[12%]">
                Alumno
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[12%]">
                Asesor Actual
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[12%]">
                Fecha de Envío
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[8%]">
                Estado
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[10%] text-center">
                Acción
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} className="h-32">
                  <div className="flex items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-gray-400 mr-2" />
                    <span className="text-gray-500">Cargando solicitudes...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : solicitudes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-32">
                  <div className="text-center py-12">
                    <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No hay solicitudes registradas
                    </h3>
                    <p className="text-gray-500">
                      {busqueda
                        ? "No se encontraron solicitudes que coincidan con tu búsqueda."
                        : "No hay solicitudes en este estado actualmente."}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              solicitudes.map((solicitud) => (
                <TableRow key={solicitud.solicitudId} className="hover:bg-gray-50">
                  <TableCell className="w-[12%] align-top">
                    <div
                      className="font-medium text-gray-900 break-words whitespace-normal overflow-hidden"
                      title={solicitud.temaCodigo}
                      style={{
                        lineHeight: "1rem",
                        maxHeight: "1rem",
                      }}
                    >
                      {solicitud.temaCodigo}
                    </div>
                  </TableCell>

                  <TableCell className="w-[17%] align-top">
                    <div
                      className="font-medium text-gray-900 line-clamp-4 break-words whitespace-normal overflow-hidden"
                      title={solicitud.temaTitulo}
                      style={{
                        lineHeight: "1rem",
                        maxHeight: "4rem",
                      }}
                    >
                      {solicitud.temaTitulo}
                    </div>
                  </TableCell>

                  <TableCell className="w-[17%] align-top">
                    <div
                      className="text-sm text-gray-900 line-clamp-4 break-words whitespace-normal overflow-hidden"
                      title={solicitud.subareasTematicas.join(", ")}
                      style={{
                        lineHeight: "1rem",
                        maxHeight: "4rem",
                      }}
                    >
                      {solicitud.subareasTematicas.join(", ")}
                    </div>
                  </TableCell>

                  <TableCell className="w-[12%] align-top">
                    <div
                      className="break-words whitespace-normal line-clamp-4 overflow-hidden"
                      title={solicitud.nombreSolicitante}
                      style={{
                        lineHeight: "1rem",
                        maxHeight: "4rem",
                      }}
                    >
                      {solicitud.nombreSolicitante}
                    </div>
                  </TableCell>

                  <TableCell className="w-[12%] align-top">
                    <div
                      className="break-words whitespace-normal line-clamp-4 overflow-hidden"
                      title={solicitud.nombreAsesorActual}
                      style={{
                        lineHeight: "1rem",
                        maxHeight: "4rem",
                      }}
                    >
                      {solicitud.nombreAsesorActual}
                    </div>
                  </TableCell>

                  <TableCell className="w-[12%] align-top">
                    <div
                      className="font-medium text-gray-900 line-clamp-4 truncate whitespace-nowrap"
                      title={solicitud.fechaEnvio}
                    >
                      {solicitud.fechaEnvio}
                    </div>
                  </TableCell>

                  <TableCell className="w-[8%] align-top">
                    <div className="break-words">{getEstadoBadge(solicitud.estadoGlobal)}</div>
                  </TableCell>

                  <TableCell className="w-[10%] text-center align-top">
                    <Link href={`${rutaDetalle}${solicitud.solicitudId}`} passHref>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 cursor-pointer mx-auto"
                        title="Ver detalle"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

interface ListadoSolicitudesCeseTemasProps {
  rol: "asesor" | "coordinador" | "alumno" | "comite";
}

export default function ListadoSolicitudesCeseTema({
  rol,
}: ListadoSolicitudesCeseTemasProps) {
  // Estados existentes
  const [busqueda, setBusqueda] = useState("");
  const [status, setStatus] = useState("");
  const [solicitudes, setSolicitudes] = useState<SolicitudCeseTemaResumen[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // NUEVOS ESTADOS
  const [areaId, setAreaId] = useState(0);
  const [subAreaId, setSubAreaId] = useState(0);
  const [esCicloVigente, setEsCicloVigente] = useState(true);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [areas, setAreas] = useState<AreaTematica[]>([]);
  const [subAreas, setSubAreas] = useState<SubAreaTematica[]>([]);
  const [areasLoading, setAreasLoading] = useState(true);
  const [subAreasLoading, setSubAreasLoading] = useState(false);

  const debouncedSearchQuery = useDebounce(busqueda, SEARCH_DEBOUNCE_MS);

  // EFECTO: Cargar áreas temáticas al montar
  useEffect(() => {
    const loadAreas = async () => {
      setAreasLoading(true);
      try {
        const areasTematicas = await getAreasConocimientoAsociadosRol(rol);
        
        // Agregar opción "Todas las áreas" al inicio
        const areasConTodas: AreaTematica[] = [
          { idArea: 0, nombre: "Todas las áreas" },
          ...areasTematicas
        ];
        
        setAreas(areasConTodas);
      } catch (error) {
        console.error("Error al cargar áreas temáticas:", error);
        setAreas([{ idArea: 0, nombre: "Todas las áreas" }]);
        setError("No se pudieron cargar las áreas temáticas.");
      } finally {
        setAreasLoading(false);
      }
    };
    loadAreas();
  }, [rol]);

  // EFECTO: Cargar subáreas cuando cambia el área
  useEffect(() => {
    const loadSubAreas = async () => {
      setSubAreasLoading(true);
      try {
        const subareasFetched = await getSubAreasConocimientoAsociadosRol(rol, areaId);
        
        // Agregar opción "Todas las subáreas" al inicio
        const subareasConTodas: SubAreaTematica[] = [
          { id: 0, nombre: "Todas las subáreas", areaTematicaId: 0 },
          ...subareasFetched
        ];
        
        setSubAreas(subareasConTodas);
        
        // Si el subAreaId actual no existe en las nuevas subáreas, resetear a 0
        if (subAreaId !== 0) {
          const subAreaExists = subareasConTodas.some((sa) => sa.id === subAreaId);
          if (!subAreaExists) {
            setSubAreaId(0);
          }
        }
      } catch (error) {
        console.error("Error al cargar subáreas temáticas:", error);
        setSubAreas([{ id: 0, nombre: "Todas las subáreas", areaTematicaId: 0 }]);
        setError("No se pudieron cargar las subáreas temáticas.");
      } finally {
        setSubAreasLoading(false);
      }
    };
    loadSubAreas();
  }, [areaId, rol]);

  // Función para cargar solicitudes - ACTUALIZADA con try-catch
  const fetchSolicitudes = useCallback(
    async (
      page: number,
      estado: string,
      criterio: string,
      cicloVigente: boolean,
      area: number,
      subArea: number,
      size: number
    ) => {
      setLoading(true);
      setError(null);

      try {
        const response: PageResponse<SolicitudCeseTemaResumen> =
          await getResumenesSolicitudCeseTema(
            rol,
            estado,
            criterio,
            cicloVigente,
            area,
            subArea,
            page,
            size
          );

        setSolicitudes(response.content);
        setTotalPages(response.totalPages);
        setTotalElements(response.totalElements);
      } catch (err) {
        console.error("Error al cargar solicitudes:", err);
        setError("No se pudieron cargar las solicitudes.");
        setSolicitudes([]);
        setTotalPages(0);
        setTotalElements(0);
      } finally {
        setLoading(false);
      }
    },
    [rol]
  );

  // EFECTO: Resetear a página 0 cuando cambia CUALQUIER filtro
  useEffect(() => {
    setCurrentPage(0);
  }, [status, debouncedSearchQuery, areaId, subAreaId, esCicloVigente, itemsPerPage]);

  // EFECTO: Cargar solicitudes cuando cambian los filtros
  useEffect(() => {
    fetchSolicitudes(
      currentPage,
      status,
      debouncedSearchQuery,
      esCicloVigente,
      areaId,
      subAreaId,
      itemsPerPage
    );
  }, [
    currentPage,
    status,
    debouncedSearchQuery,
    esCicloVigente,
    areaId,
    subAreaId,
    itemsPerPage,
    fetchSolicitudes,
  ]);

  const descripcion =
    rol === "alumno"
      ? "Revise el estado de sus solicitudes de cese de tema enviadas."
      : "Revise y gestione las solicitudes de cese de tema enviadas por los alumnos.";

  const getRutaDetalle = (rol: string): string => {
    switch (rol) {
      case "alumno":
        return "/alumno/solicitudes-academicas/cese-tema/mis-solicitudes/detalle/";
      case "coordinador":
        return "/coordinador/asesores/cese-tema/detalle/";
      case "comite":
        return "/comite/asesores/cese-tema/detalle/";
      case "asesor":
        return "/asesor/asesores/cese-tema/detalle/";
      default:
        return "/";
    }
  };

  const rutaDetalle = getRutaDetalle(rol);

  const handlePageChange = (page: number) => {
    setCurrentPage(page - 1);
  };

  const handleSearchChange = (value: string) => {
    setBusqueda(value);
  };

  const handleStatusChange = (value: string) => {
    setStatus(value);
  };

  // Handler para cambio de área
  const handleAreaChange = (value: number) => {
    setAreaId(value);
    // Si cambiamos a "Todas las áreas", resetear subárea a "Todas"
    if (value === 0) {
      setSubAreaId(0);
    }
  };

  // Handler para cambio de subárea - NO modifica el área
  const handleSubAreaChange = (value: number) => {
    setSubAreaId(value);
  };

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case "PENDIENTE":
        return (
          <Badge
            variant="secondary"
            className="bg-yellow-100 text-yellow-800 border-yellow-200"
          >
            <Clock className="w-3 h-3 mr-1" />
            Pendiente
          </Badge>
        );
      case "ACEPTADA":
      case "ACEPTACION_AUTOMATICA":
        return (
          <Badge
            variant="secondary"
            className="bg-green-100 text-green-800 border-green-200"
          >
            <Check className="w-3 h-3 mr-1" />
            Aprobada
          </Badge>
        );
      case "RECHAZADA":
        return (
          <Badge
            variant="secondary"
            className="bg-red-100 text-red-800 border-red-200"
          >
            <X className="w-3 h-3 mr-1" />
            Rechazada
          </Badge>
        );
      default:
        return <Badge variant="outline">{estado}</Badge>;
    }
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">
          Solicitudes de Cese de Tema
        </h1>
        <p className="text-muted-foreground max-w-3xl">
          {descripcion}
          {totalElements > 0 && (
            <span className="ml-2 text-primary font-medium">
              ({totalElements} {totalElements === 1 ? "resultado" : "resultados"})
            </span>
          )}
        </p>
      </div>

      {/* Filters Card */}
      <Card className="p-4 shadow-sm">
        <RequestSearchFilters
          searchTerm={busqueda}
          onSearchChange={handleSearchChange}
          statusValue={status}
          onStatusValueChange={handleStatusChange}
          areaId={areaId}
          onAreaChange={handleAreaChange}
          subAreaId={subAreaId}
          onSubAreaChange={handleSubAreaChange}
          esCicloVigente={esCicloVigente}
          onCicloVigenteChange={setEsCicloVigente}
          itemsPerPage={itemsPerPage}
          onItemsPerPageChange={setItemsPerPage}
          areasLoading={areasLoading}
          subAreasLoading={subAreasLoading}
          areas={areas}
          subAreas={subAreas}
        />
      </Card>

      {/* Error Message */}
      {error && (
        <Card className="p-4 border-red-200 bg-red-50">
          <p className="text-red-600">{error}</p>
        </Card>
      )}

      {/* Solicitudes Table */}
      <TablaSolicitudesCeseTema
        solicitudes={solicitudes}
        getEstadoBadge={getEstadoBadge}
        rutaDetalle={rutaDetalle}
        loading={loading}
        busqueda={debouncedSearchQuery}
      />

      {/* Paginación */}
      {!loading && totalPages > 1 && (
        <CessationRequestPagination
          currentPage={currentPage + 1}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}