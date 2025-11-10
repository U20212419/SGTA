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
import { Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { SolicitudesTableGeneral } from "../../temas/components/coordinador/table-solicitudes-general";
import {
  SolicitudCambioTemasPagesList,
  SolicitudGeneral,
} from "../../temas/types/solicitudes/entities";
import { RolSolicitudTemaEnum } from "../dtos/RolSolicitudTemaDto";
import { StatusSolicitudCambioTema } from "@/features/temas/types/solicitudes/enums";
import { pageSolicitudesCambioTemaTexts } from "@/features/temas/types/solicitudes/constants";
import CessationRequestPagination from "@/features/asesores/components/cessation-request/pagination-cessation-request";
import { usuarioCoincideConBusqueda, usuarioSolicitudCambioTemaCoincideConBusqueda } from "@/lib/temas/lib";

interface SolicitudesPendientesProps {
  readonly fetchAllPagesState: (
      state: StatusSolicitudCambioTema,
      current?: number
    ) => Promise<void>;
    readonly estadoSolicitud: StatusSolicitudCambioTema;
    readonly handleTabChange: (state: StatusSolicitudCambioTema) => void;
    readonly loading: boolean;
    readonly getPage: (pagesList: SolicitudCambioTemasPagesList, state: StatusSolicitudCambioTema) => SolicitudGeneral[];
    readonly solicitudesCambioTema: SolicitudCambioTemasPagesList;
    readonly getTotalPages: (
      pagesList: SolicitudCambioTemasPagesList,
      state: StatusSolicitudCambioTema,
    ) => number;
    readonly handlePageChange: (page: number) => void;
    readonly rolename: RolSolicitudTemaEnum;
}

const ITEMS_PER_PAGE = 8;

export default function SolicitudesCambioTemas({
  fetchAllPagesState,
  estadoSolicitud,
  handleTabChange,
  loading,
  getPage,
  solicitudesCambioTema,
  getTotalPages,
  handlePageChange,
  rolename
}: SolicitudesPendientesProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [loadedStates, setLoadedStates] = useState<Set<StatusSolicitudCambioTema>>(new Set());
  const [currentFilteredPage, setCurrentFilteredPage] = useState(1);

  useEffect(() => {
    if (loadedStates.has(estadoSolicitud)) {
      return;
    }
    setLoadedStates(prev => new Set(prev).add(estadoSolicitud));
    fetchAllPagesState(estadoSolicitud);
    handlePageChange(1);
  }, [estadoSolicitud]);

  // Resetear a página 1 cuando cambia la búsqueda
  useEffect(() => {
    setCurrentFilteredPage(1);
  }, [searchQuery]);

  // Filtrar solicitudes a través de TODAS las páginas
  const solicitudesFiltradas = useMemo(() => {
    const solicitudesDelEstado = solicitudesCambioTema[estadoSolicitud];
    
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
        sol?.tipo_solicitud?.toLowerCase().includes(query) ||
        sol?.usuarios?.some((usuario) => 
          usuarioSolicitudCambioTemaCoincideConBusqueda(usuario, query)
        )
    );
  }, [searchQuery, solicitudesCambioTema, estadoSolicitud]);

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
  const effectiveCurrentPage = searchQuery ? currentFilteredPage : (solicitudesCambioTema[estadoSolicitud]?.current || 1);
  const effectiveTotalPages = searchQuery ? totalPagesFiltered : getTotalPages(solicitudesCambioTema, estadoSolicitud);
  const effectiveData = searchQuery ? currentPageData : getPage(solicitudesCambioTema, estadoSolicitud);

  // Get Texts
  const { title, description } =
      pageSolicitudesCambioTemaTexts.states[estadoSolicitud as keyof typeof pageSolicitudesCambioTemaTexts.states];

  return (
    <div className="space-y-8 mt-4 flex flex-col overflow-auto">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
        {/* State Selector */}
        <Select
          value={estadoSolicitud}
          onValueChange={(value) => handleTabChange(value as StatusSolicitudCambioTema)}
        >
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder="Selecciona estado" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(pageSolicitudesCambioTemaTexts.states).map(([key, estado]) => (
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
            placeholder={pageSolicitudesCambioTemaTexts.searchbar.placeholder}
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
            {!loading && solicitudesCambioTema[estadoSolicitud] && effectiveTotalPages > 0 && (
              <CessationRequestPagination
                currentPage={effectiveCurrentPage}
                totalPages={effectiveTotalPages}
                onPageChange={effectivePageChange}
              />
            )}
          </div>
        </CardHeader>

        {/* Body */}
        <CardContent>
          <SolicitudesTableGeneral
            solicitudes={effectiveData}
            loading={loading}
            roleName={rolename}
          />
        </CardContent>
      </Card>
    </div>
  );
}