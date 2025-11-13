"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import CessationRequestPagination from "@/features/asesores/components/cessation-request/pagination-cessation-request";
import { Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { pageSolicitudesInscripcionTemaTexts } from "../../temas/types/solicitudes/constants";
import { SolicitudInscripcionTema, SolicitudInscripcionTemasPagesList } from "../../temas/types/solicitudes/entities";
import { EstadoTemaNombre } from "../../temas/types/temas/enums";
import { SolicitudesInscripcionTemaTable } from "./table-solicitudes-pagination";
import { RolSolicitudTemaEnum } from "../dtos/RolSolicitudTemaDto";
import { usuarioCoincideConBusquedaSolicitudInscripcionTema } from "../lib/lib";


interface SolicitudesInscripcionTemasProps {
  readonly fetchAllPagesState: (
    state: EstadoTemaNombre,
    current?: number,
    carrerasIdsParam?: number[],
  ) => Promise<void>;
  readonly estadoTema: EstadoTemaNombre;
  readonly handleTabChange: (state: EstadoTemaNombre) => void;
  readonly loading: boolean;
  readonly getPage: (pagesList: SolicitudInscripcionTemasPagesList, state: EstadoTemaNombre) => SolicitudInscripcionTema[];
  readonly solicitudesInscripcionTema: SolicitudInscripcionTemasPagesList;
  readonly getTotalPages: (
    pagesList: SolicitudInscripcionTemasPagesList,
    state: EstadoTemaNombre,
  ) => number;
  readonly handlePageChange: (page: number) => void;
  readonly rolename: RolSolicitudTemaEnum;
}

const ITEMS_PER_PAGE = 8;

export default function SolicitudesInscripcionTemas({
  fetchAllPagesState,
  estadoTema,
  handleTabChange,
  loading,
  getPage,
  solicitudesInscripcionTema,
  getTotalPages,
  handlePageChange,
  rolename
}: SolicitudesInscripcionTemasProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [loadedStates, setLoadedStates] = useState<Set<EstadoTemaNombre>>(new Set());
  const [currentFilteredPage, setCurrentFilteredPage] = useState(1);

  useEffect(() => {
    if (loadedStates.has(estadoTema)) {
      return;
    }
    setLoadedStates(prev => new Set(prev).add(estadoTema));
    fetchAllPagesState(estadoTema);
    handlePageChange(1);
  }, [estadoTema]);

  // Resetear a página 1 cuando cambia la búsqueda
  useEffect(() => {
    setCurrentFilteredPage(1);
  }, [searchQuery]);

  // Filtrar solicitudes a través de TODAS las páginas
  const solicitudesFiltradas = useMemo(() => {
    const solicitudesDelEstado = solicitudesInscripcionTema[estadoTema];
    
    if (!solicitudesDelEstado) {
      return [];
    }

    // Consolidar todas las solicitudes de todas las páginas en un solo array
    const todasLasSolicitudes = Object.values(solicitudesDelEstado.pages).flat();

    // Si no hay búsqueda, retornar todas
    if (!searchQuery) {
      return todasLasSolicitudes;
    }

    const query = searchQuery.toLowerCase().trim();
    
    // Filtrar a través de todas las solicitudes
    return todasLasSolicitudes.filter(
      (sol) =>
        sol?.titulo?.toLowerCase().includes(query) ||
        sol?.tesistas?.some((t) => usuarioCoincideConBusquedaSolicitudInscripcionTema(t, query)) ||
        sol?.asesores?.some((a) => usuarioCoincideConBusquedaSolicitudInscripcionTema(a, query))
    );
  }, [searchQuery, solicitudesInscripcionTema, estadoTema]);

  // Calcular el total de páginas basado en solicitudes filtradas
  const totalPagesFiltered = useMemo(() => {
    return Math.ceil(solicitudesFiltradas.length / ITEMS_PER_PAGE);
  }, [solicitudesFiltradas]);

  // Obtener datos de la página actual (paginación cliente)
  const currentPageData = useMemo(() => {
    const startIndex = (currentFilteredPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return solicitudesFiltradas.slice(startIndex, endIndex);
  }, [solicitudesFiltradas, currentFilteredPage]);

  // Handler para cambio de página cuando hay filtro
  const handleFilteredPageChange = useCallback((page: number) => {
    setCurrentFilteredPage(page);
  }, []);

  // Determinar qué función de paginación usar
  const effectivePageChange = searchQuery ? handleFilteredPageChange : handlePageChange;
  const effectiveCurrentPage = searchQuery ? currentFilteredPage : (solicitudesInscripcionTema[estadoTema]?.current || 1);
  const effectiveTotalPages = searchQuery ? totalPagesFiltered : getTotalPages(solicitudesInscripcionTema, estadoTema);
  const effectiveData = searchQuery ? currentPageData : getPage(solicitudesInscripcionTema, estadoTema);

  // Get Texts
  const { title, description } =
    pageSolicitudesInscripcionTemaTexts.states[estadoTema as keyof typeof pageSolicitudesInscripcionTemaTexts.states];

  return (
    <div className="space-y-8 mt-4 flex flex-col overflow-auto">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
        {/* Selector de estado */}
        <Select
          value={estadoTema}
          onValueChange={(value) => handleTabChange(value as EstadoTemaNombre)}
        >
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder="Selecciona estado" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(pageSolicitudesInscripcionTemaTexts.states).map(([key, estado]) => (
              <SelectItem key={key} value={key}>
                {estado.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Searchbar */}
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={pageSolicitudesInscripcionTemaTexts.searchbar.placeholder}
            className="pl-8 w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
          <X
            className="absolute right-2.5 top-2.5 h-4 w-4 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
            onClick={() => setSearchQuery("")}
          />
          )}
        </div>
      </div>

      {/* Table */}
      <Card className="flex flex-col flex-1">
        {/* Header */}
        <CardHeader className="flex justify-between items-center">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          {/* Pagination */}
          <div>
            {!loading && solicitudesInscripcionTema[estadoTema] && effectiveTotalPages > 0 && (
              <CessationRequestPagination
                currentPage={effectiveCurrentPage}
                totalPages={effectiveTotalPages}
                onPageChange={effectivePageChange}
              />
            )}
          </div>
        </CardHeader>
        
        {/* Solicitudes */}
        <CardContent>
          <SolicitudesInscripcionTemaTable
            solicitudes={effectiveData}
            isLoading={loading}
            rolename={rolename}
          />
        </CardContent>
      </Card>
    </div>
  );
}