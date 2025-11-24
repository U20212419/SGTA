"use client";

import type React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Check, Clock, Eye, FileText, Loader2, Search, UserX, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getResumenesSolicitudCambioAsesor,
  getResumenesSolicitudCambioAsesorCoordinador,
} from "../services/cambio-asesor-services";
import { getIdByCorreo } from "../services/perfil-services";
import CessationRequestPagination from "../components/cessation-request/pagination-cessation-request";
import { PageResponse } from "@/features/configuracion/services/etapa-formativa-ciclo";
import { InfoTooltip } from "@/components/custom/info-tooltip";
import { AreaTematica, SubAreaTematica } from "../types/perfil/entidades";
import { CicloVigencia } from "@/features/temas/types/solicitudes/entities";
import { listarTodosLosCiclosIndicaVigentes } from "@/features/temas/types/solicitudes/data";
import { CicloVigenciaDropdown } from "@/features/comite/components/CicloVigenciaDropdown";
import { formatFecha } from "../utils/date-functions";
import { useAuth } from "@/features/auth";
import { getAreasConocimientoAsociadosRol, getSubAreasConocimientoAsociadosRol } from "../services/cese-tema-services";

interface SolicitudCambioAsesorResumen {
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
  nombreAsesorNuevo: string;
  subareasTematicas: string[];
}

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
  rol
}: Readonly<{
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
  rol: string;
}>) {
  const isInitialLoading = filtersLoading || ciclosLoading;

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <Tabs value={statusValue} onValueChange={onStatusValueChange}>
          <TabsList className="flex-wrap">
            <TabsTrigger value="">Todas</TabsTrigger>
            <TabsTrigger value="PENDIENTE">Pendientes{(rol === "asesor" || rol === "alumno")?" (Coordinador)":""}</TabsTrigger>
            {(rol === "asesor" || rol === "alumno") &&
            <TabsTrigger value="PENDIENTE_ACEPTACION_ASESOR">Pendientes (Asesor)</TabsTrigger>
            }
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

function TablaSolicitudesCambioAsesor({
  solicitudes = [],
  getEstadoBadge,
  rutaDetalle,
  loading,
  busqueda,
}: Readonly<{
  solicitudes: SolicitudCambioAsesorResumen[];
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
        <Table className="w-full table-fixed min-w-[1000px]">
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="font-semibold text-gray-900 w-[10%]">
                Código de Tema
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[15%]">
                Título de Tema
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[15%]">
                Áreas
                <InfoTooltip content="Lista de subáreas de conocimiento del tema y áreas de conocimiento asociadas a cada subárea" />
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[12%]">
                Alumno
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[12%]">
                Asesor Actual
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[12%]">
                Asesor Nuevo
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[10%]">
                Fecha de Envío
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[8%]">
                Estado
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[6%] text-center">
                Acción
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={9} className="h-32">
                  <div className="flex items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-gray-400 mr-2" />
                    <span className="text-gray-500">Cargando solicitudes...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : solicitudes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="h-32">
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
                  <TableCell className="w-[10%]">
                    <div
                      className="font-medium text-gray-900 break-words whitespace-normal overflow-hidden"
                      title={solicitud.temaCodigo}
                      style={{ lineHeight: "1rem", maxHeight: "2rem" }}
                    >
                      {solicitud.temaCodigo}
                    </div>
                  </TableCell>

                  <TableCell className="w-[15%] align-top">
                    <div
                      className="font-medium text-gray-900 line-clamp-4 break-words whitespace-normal overflow-hidden"
                      title={solicitud.temaTitulo}
                      style={{ lineHeight: "1rem", maxHeight: "4rem" }}
                    >
                      {solicitud.temaTitulo}
                    </div>
                  </TableCell>

                  <TableCell className="w-[15%] align-top">
                    <div
                      className="text-sm text-gray-900 line-clamp-4 break-words whitespace-normal overflow-hidden"
                      title={solicitud.subareasTematicas?.join(", ") || ""}
                      style={{ lineHeight: "1rem", maxHeight: "4rem" }}
                    >
                      {solicitud.subareasTematicas?.join(", ") || "-"}
                    </div>
                  </TableCell>

                  <TableCell className="w-[12%]">
                    <div
                      className="break-words whitespace-normal line-clamp-4 overflow-hidden"
                      title={solicitud.nombreSolicitante}
                      style={{ lineHeight: "1rem", maxHeight: "4rem" }}
                    >
                      {solicitud.nombreSolicitante}
                    </div>
                  </TableCell>

                  <TableCell className="w-[12%]">
                    <div
                      className="break-words whitespace-normal line-clamp-4 overflow-hidden"
                      title={solicitud.nombreAsesorActual}
                      style={{ lineHeight: "1rem", maxHeight: "4rem" }}
                    >
                      {solicitud.nombreAsesorActual}
                    </div>
                  </TableCell>

                  <TableCell className="w-[12%]">
                    <div
                      className="break-words whitespace-normal line-clamp-4 overflow-hidden"
                      title={solicitud.nombreAsesorNuevo}
                      style={{ lineHeight: "1rem", maxHeight: "4rem" }}
                    >
                      {solicitud.nombreAsesorNuevo}
                    </div>
                  </TableCell>

                  <TableCell className="w-[10%]">
                    <div
                      className="font-medium text-gray-900 truncate whitespace-nowrap"
                      title={solicitud.fechaEnvio}
                    >
                      {formatFecha(solicitud.fechaEnvio)}
                    </div>
                  </TableCell>

                  <TableCell className="w-[8%]">
                    <div className="break-words">{getEstadoBadge(solicitud.estadoGlobal)}</div>
                  </TableCell>

                  <TableCell className="w-[6%] text-center">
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

interface ListadoSolicitudesCambioAsesorProps {
  rol: "asesor" | "coordinador" | "alumno" | "comite";
}

export default function ListadoSolicitudesCambioAsesor({
  rol,
}: ListadoSolicitudesCambioAsesorProps) {
  const { user } = useAuth();
  const hasFetchedId = useRef(false);

  const [idUsuario, setIdUsuario] = useState<number | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [status, setStatus] = useState("");
  const [solicitudes, setSolicitudes] = useState<SolicitudCambioAsesorResumen[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [areaId, setAreaId] = useState(0);
  const [subAreaId, setSubAreaId] = useState(0);
  const [cicloId, setCicloId] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [todasLasAreas, setTodasLasAreas] = useState<AreaTematica[]>([]);
  const [todasLasSubAreas, setTodasLasSubAreas] = useState<SubAreaTematica[]>([]);
  const [todosLosCiclos, setTodosLosCiclos] = useState<CicloVigencia[]>([]);
  const [hayCicloVigente, setHayCicloVigente] = useState<boolean>(false);
  const [filtersLoading, setFiltersLoading] = useState(true);
  const [ciclosLoading, setCiclosLoading] = useState(true);
  const [userLoading, setUserLoading] = useState(true);

  const debouncedSearchQuery = useDebounce(busqueda, SEARCH_DEBOUNCE_MS);

  const abortControllerRef = useRef<AbortController | null>(null);

  const getRolSolicitud = (rol: string): string => {
    switch (rol) {
      case "alumno":
        return "REMITENTE";
      case "coordinador":
        return "DESTINATARIO";
      case "comite":
        return "DESTINATARIO";
      case "asesor":
        return "ASESOR_ENTRADA";
      default:
        return "DESTINATARIO";
    }
  };

  const rolSolicitud = getRolSolicitud(rol);

  const loadUsuarioId = useCallback(async () => {
    if (!user) return;

    setUserLoading(true);

    try {
      const id = await getIdByCorreo(user.email);

      if (id !== null) {
        setIdUsuario(id);
      } else {
        console.warn("No se encontró un usuario con ese correo.");
        setError("No se encontró el usuario.");
      }
    } catch (error) {
      console.error("Error inesperado al obtener el ID del usuario:", error);
      setError("Error al obtener información del usuario.");
    } finally {
      setUserLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user && !hasFetchedId.current) {
      hasFetchedId.current = true;
      loadUsuarioId();
    }
  }, [user, loadUsuarioId]);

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
        setError("No se pudieron cargar los filtros.");
      } finally {
        setFiltersLoading(false);
      }
    };
    loadAllFilters();
  }, [rol]);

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

  const fetchSolicitudes = useCallback(
    async (
      userId: number,
      rolSol: string,
      page: number,
      estado: string,
      criterio: string,
      ciclo: number,
      area: number,
      subArea: number,
      size: number,
      signal?: AbortSignal
    ) => {
      setLoading(true);
      setError(null);

      try {
        let response: PageResponse<SolicitudCambioAsesorResumen>;
        if (rol === "asesor" || rol === "alumno") {
          response = await getResumenesSolicitudCambioAsesor(
            userId,
            rolSol,
            estado,
            criterio,
            ciclo,
            area,
            subArea,
            page,
            size
          );
        } else {
          response = await getResumenesSolicitudCambioAsesorCoordinador(
            estado,
            criterio,
            ciclo,
            area,
            subArea,
            page,
            size
          );
        }

        if (!signal?.aborted) {
          setSolicitudes(response.content);
          setTotalPages(response.totalPages);
          setTotalElements(response.totalElements);
        }
      } catch (err) {
        if (!signal?.aborted) {
          console.error("Error al cargar solicitudes:", err);
          setError("No se pudieron cargar las solicitudes.");
          setSolicitudes([]);
          setTotalPages(0);
          setTotalElements(0);
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [rol]
  );

  useEffect(() => {
    setCurrentPage(0);
  }, [status, debouncedSearchQuery, areaId, subAreaId, cicloId, itemsPerPage]);

  useEffect(() => {
    if (filtersLoading || ciclosLoading) {
      return;
    }

    if (rol === "asesor" || rol === "alumno") {
      if (userLoading || !idUsuario) {
        return;
      }
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    fetchSolicitudes(
      idUsuario || 0,
      rolSolicitud,
      currentPage,
      status,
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
    idUsuario,
    rolSolicitud,
    currentPage,
    status,
    debouncedSearchQuery,
    cicloId,
    areaId,
    subAreaId,
    itemsPerPage,
    filtersLoading,
    ciclosLoading,
    userLoading,
    rol,
    fetchSolicitudes,
  ]);

  const descripcion =
    rol === "alumno"
      ? "Revise el estado de sus solicitudes de cambio de asesor enviadas."
      : "Revise y gestione las solicitudes de cambio de asesor enviadas por los alumnos.";

  const getRutaDetalle = (rol: string): string => {
    switch (rol) {
      case "alumno":
        return "/alumno/solicitudes-academicas/cambio-asesor/mis-solicitudes/detalle/";
      case "coordinador":
        return "/coordinador/asesores/cambio-asesor/detalle/";
      case "comite":
        return "/comite/asesores/cambio-asesor/detalle/";
      case "asesor":
        return "/asesor/asesores/cambio-asesor/detalle/";
      default:
        return "/";
    }
  };

  const rutaDetalle = getRutaDetalle(rol);
  const isInitialLoading = filtersLoading || ciclosLoading || ((rol === "asesor" || rol === "alumno") && userLoading);

  const handlePageChange = (page: number) => {
    setCurrentPage(page - 1);
  };

  const getEstadoBadge = (estado: string) => {
    if ((rol === "coordinador" || rol === "comite") && estado === "PENDIENTE")
      return (
        <Badge
            variant="secondary"
            className="bg-yellow-100 text-yellow-800 border-yellow-200"
          >
            <Clock className="w-3 h-3 mr-1" />
            Pendiente
        </Badge>
    );

    switch (estado) {
      case "PENDIENTE":
        return (
          <Badge
            variant="secondary"
            className="bg-yellow-100 text-yellow-800 border-yellow-200"
          >
            <Clock className="w-3 h-3 mr-1" />
            Pendiente<br />
            (Coordinador)
          </Badge>
        );
      case "PENDIENTE_ACEPTACION_ASESOR":
        return (
          <Badge
            variant="secondary"
            className="bg-purple-100 text-purple-800 hover:bg-purple-100"
          >
            <Clock className="w-3 h-3 mr-1" />
            Pendiente<br />
            (Asesor)
          </Badge>
        );
      case "ACEPTADA":
        return (
          <Badge
            variant="secondary"
            className="bg-green-100 text-green-800 border-green-200"
          >
            <Check className="w-3 h-3 mr-1" />
            Aceptada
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

  if ((rol === "asesor" || rol === "alumno") && (!user || !idUsuario) && !userLoading && hasFetchedId.current) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-gray-500">
        <UserX className="w-16 h-16 mb-4" />
        <p className="text-base font-medium">Usuario no encontrado</p>
        <div className="mt-4">
          <Button
            onClick={loadUsuarioId}
            variant="outline"
            className="bg-white text-black border border-gray-300 hover:bg-gray-100"
          >
            Volver a intentar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">
          Solicitudes de Cambio de Asesor
        </h1>
        <p className="text-muted-foreground max-w-3xl">
          {descripcion}
          {!isInitialLoading && !loading && (
            <span className="ml-2 text-primary font-medium">
              ({totalElements} {totalElements === 1 ? "resultado" : "resultados"})
            </span>
          )}
        </p>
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
          rol={rol}
        />
      </Card>

      {error && (
        <Card className="p-4 border-red-200 bg-red-50">
          <p className="text-red-600">{error}</p>
        </Card>
      )}

      <TablaSolicitudesCambioAsesor
        solicitudes={solicitudes}
        getEstadoBadge={getEstadoBadge}
        rutaDetalle={rutaDetalle}
        loading={loading || isInitialLoading}
        busqueda={debouncedSearchQuery}
      />

      {!loading && !isInitialLoading && totalPages > 1 && (
        <CessationRequestPagination
          currentPage={currentPage + 1}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}