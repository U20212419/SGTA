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
import { useCallback, useEffect, useRef, useState } from "react";
import { SolicitudesTableGeneral } from "../../temas/components/coordinador/table-solicitudes-general";
import { SolicitudGeneral } from "../../temas/types/solicitudes/entities";
import { StatusSolicitudCambioTema } from "@/features/temas/types/solicitudes/enums";
import { pageSolicitudesCambioTemaTexts,  } from "@/features/temas/types/solicitudes/constants";
import { RolSolicitudTemaEnum } from "../dtos/RolSolicitudTemaDto";
import { listarSolicitudesCambioTemasPorEstadoCriterioBusqueda, TipoSolicitudCambioTema, tiposSolicitudCambioTema } from "@/features/temas/types/solicitudes/data";
import { PageResponse } from "@/features/configuracion/services/etapa-formativa-ciclo";
import { useDebounce } from "@/hooks/use-debounce";


interface SolicitudesCambioTemasProps {
  readonly rolename: RolSolicitudTemaEnum;
}

const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 1500;

export default function SolicitudesCambioTemas({
  rolename
}: SolicitudesCambioTemasProps) {
  // Estados principales
  const [estadoSolicitud, setEstadoSolicitud] = useState<StatusSolicitudCambioTema>(StatusSolicitudCambioTema.PENDIENTE);
  const [tipoSolicitud, setTipoSolicitud] = useState<TipoSolicitudCambioTema>(TipoSolicitudCambioTema.TODOS);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(false);
  
  // Datos de paginación
  const [solicitudes, setSolicitudes] = useState<SolicitudGeneral[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // Debounce del search query
  const debouncedSearchQuery = useDebounce(searchQuery, SEARCH_DEBOUNCE_MS);

  // Request id para evitar race conditions
  const requestIdRef = useRef(0);

  // Flag para evitar que el debounced posterior repita una búsqueda cuando ya hicimos fetch manual (clear)
  const skipNextDebouncedFetchRef = useRef(false);

  // Ref para trackear los parámetros de la última búsqueda exitosa
  const lastFetchParams = useRef({ 
    page: 0, 
    estado: estadoSolicitud, 
    tipo: tipoSolicitud,
    busqueda: "" 
  });

  // Función para cargar solicitudes
  const fetchSolicitudes = useCallback(async (
    page: number,
    estado: StatusSolicitudCambioTema,
    tipo: TipoSolicitudCambioTema,
    criterioBusqueda: string
  ) => {
    const thisRequestId = ++requestIdRef.current;
    setLoading(true);

    try {
      const response: PageResponse<SolicitudGeneral> = 
        await listarSolicitudesCambioTemasPorEstadoCriterioBusqueda(
          {
            criterioBusqueda: criterioBusqueda,
            estadoSolicitud: estado,
            tipoSolicitud: tipo
          },
          {
            page: page,
            size: PAGE_SIZE
          }
        );

      // si durante la espera se inició otra petición, se ignora esta respuesta
      if (thisRequestId !== requestIdRef.current) return;

      // aplicamos resultado
      lastFetchParams.current = { page, estado, tipo, busqueda: criterioBusqueda };
      setSolicitudes(response.content);
      setTotalPages(response.totalPages);
      setTotalElements(response.totalElements);
    } catch (error) {
      // si falla y es la última petición, reseteamos datos
      if (thisRequestId !== requestIdRef.current) return;
      console.error("Error cargando solicitudes:", error);
      setSolicitudes([]);
      setTotalPages(0);
      setTotalElements(0);
    } finally {
      // solo apagamos el loading si esta respuesta sigue siendo la última
      if (thisRequestId === requestIdRef.current) setLoading(false);
    }
  }, []);

  // Cuando cambia la búsqueda (debounced), el estado o el tipo, hacemos fetch en page 0
  useEffect(() => {
    // Si el clear ya hizo fetch manualmente, ignoramos esta ejecución y limpiamos el flag.
    if (skipNextDebouncedFetchRef.current) {
      skipNextDebouncedFetchRef.current = false;
      return;
    }

    // Forzamos la página visual a 0
    setCurrentPage(0);

    // Ejecutamos fetch para página 0 con la búsqueda debounced
    fetchSolicitudes(0, estadoSolicitud, tipoSolicitud, debouncedSearchQuery);
  }, [debouncedSearchQuery, estadoSolicitud, tipoSolicitud, fetchSolicitudes]);

  // Handler para cambiar de página
  const handlePageChange = async (page: number) => {
    const newPageIndex = page - 1;
    setCurrentPage(newPageIndex);
    await fetchSolicitudes(newPageIndex, estadoSolicitud, tipoSolicitud, debouncedSearchQuery);
  };

  // Handler para cambiar estado
  const handleEstadoChange = (newEstado: StatusSolicitudCambioTema) => {
    setEstadoSolicitud(newEstado);
  };

  // Handler para cambiar tipo de solicitud
  const handleTipoChange = (newTipo: TipoSolicitudCambioTema) => {
    setTipoSolicitud(newTipo);
  };

  // Clear del search
  const handleClearSearch = async () => {
    setSearchQuery("");
    setCurrentPage(0);
    skipNextDebouncedFetchRef.current = true;
    await fetchSolicitudes(0, estadoSolicitud, tipoSolicitud, "");
  };

  // Get Texts
  const estadoConfig = pageSolicitudesCambioTemaTexts.states[estadoSolicitud as keyof typeof pageSolicitudesCambioTemaTexts.states];
  const { title, description } = estadoConfig || { title: "", description: "" };

  return (
    <div className="space-y-8 mt-4 flex flex-col overflow-auto">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
        {/* Selector de estado */}
        <Select
          value={estadoSolicitud}
          onValueChange={(value) => handleEstadoChange(value as StatusSolicitudCambioTema)}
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

        {/* Selector de tipo de solicitud */}
        <Select
          value={tipoSolicitud}
          onValueChange={(value) => handleTipoChange(value as TipoSolicitudCambioTema)}
        >
          <SelectTrigger className="w-[220px]">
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
              onClick={handleClearSearch}
            />
          )}
        </div>
      </div>

      {/* Table */}
      <Card className="flex flex-col flex-1">
        {/* Header */}
        <CardHeader>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {description}
              {!loading && totalElements >= 0 && (
                <span className="ml-2 text-primary font-medium">
                  ({totalElements} {totalElements === 1 ? "resultado" : "resultados"})
                </span>
              )}
            </p>
          </div>
        </CardHeader>
        
        {/* Solicitudes */}
        <CardContent className="flex-1">
          <SolicitudesTableGeneral
            solicitudes={solicitudes}
            loading={loading}
            roleName={rolename}
          />
        </CardContent>

        {/* Pagination */}
        {!loading && totalPages > 1 && (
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