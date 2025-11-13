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
import { pageSolicitudesInscripcionTemaTexts } from "../../temas/types/solicitudes/constants";
import { SolicitudInscripcionTema } from "../../temas/types/solicitudes/entities";
import { EstadoTemaNombre } from "../../temas/types/temas/enums";
import { SolicitudesInscripcionTemaTable } from "./table-solicitudes-pagination";
import { RolSolicitudTemaEnum } from "../dtos/RolSolicitudTemaDto";
import { listarSolicitudesInscripcionTemasPorCarrera } from "@/features/temas/types/solicitudes/data";
import { PageResponse } from "@/features/configuracion/services/etapa-formativa-ciclo";
import { useDebounce } from "@/hooks/use-debounce";

interface SolicitudesInscripcionTemasProps {
  readonly rolename: RolSolicitudTemaEnum;
}

const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 1500;

// Hook personalizado para debounce (igual al tuyo)

export default function SolicitudesInscripcionTemas({
  rolename
}: SolicitudesInscripcionTemasProps) {
  // Estados principales
  const [estadoTema, setEstadoTema] = useState<EstadoTemaNombre>(EstadoTemaNombre.INSCRITO);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(false);
  
  // Datos de paginación
  const [solicitudes, setSolicitudes] = useState<SolicitudInscripcionTema[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // Debounce del search query
  const debouncedSearchQuery = useDebounce(searchQuery, SEARCH_DEBOUNCE_MS);

  // Request id para evitar race conditions (solo aplicamos la respuesta más reciente)
  const requestIdRef = useRef(0);

  // Flag para evitar que el debounced posterior repita una búsqueda cuando ya hicimos fetch manual (clear)
  const skipNextDebouncedFetchRef = useRef(false);

  // Ref para trackear los parámetros de la última búsqueda exitosa
  const lastFetchParams = useRef({ page: 0, estado: estadoTema, busqueda: "" });

  // Función para cargar solicitudes
  const fetchSolicitudes = useCallback(async (
    page: number,
    estado: EstadoTemaNombre,
    criterioBusqueda: string
  ) => {
    const thisRequestId = ++requestIdRef.current;
    setLoading(true);

    try {
      const response: PageResponse<SolicitudInscripcionTema> = 
        await listarSolicitudesInscripcionTemasPorCarrera(
          {
            criterioBusqueda: criterioBusqueda,
            estadoNombre: estado
          },
          {
            page: page,
            size: PAGE_SIZE
          }
        );

      // si durante la espera se inició otra petición, se ignora esta respuesta
      if (thisRequestId !== requestIdRef.current) return;

      // aplicamos resultado
      lastFetchParams.current = { page, estado, busqueda: criterioBusqueda };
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

  // Cuando cambia la búsqueda (debounced) o el estado, hacemos fetch en page 0 (una sola vez)
  useEffect(() => {
    // Si el clear ya hizo fetch manualmente, ignoramos esta ejecución y limpiamos el flag.
    if (skipNextDebouncedFetchRef.current) {
      skipNextDebouncedFetchRef.current = false;
      return;
    }

    // Forzamos la página visual a 0 (si ya era 0 no provoca fetch adicional)
    setCurrentPage(0);

    // Ejecutamos fetch para página 0 con la búsqueda debounced
    fetchSolicitudes(0, estadoTema, debouncedSearchQuery);
  }, [debouncedSearchQuery, estadoTema, fetchSolicitudes]);

  // Handler para cambiar de página (la paginación llama a esto)
  const handlePageChange = async (page: number) => {
    const newPageIndex = page - 1;
    setCurrentPage(newPageIndex);
    // hacemos fetch directo para esa página (no depende de efectos adicionales)
    await fetchSolicitudes(newPageIndex, estadoTema, debouncedSearchQuery);
  };

  const handleTabChange = (newEstado: EstadoTemaNombre) => {
    setEstadoTema(newEstado);

  };

  // Clear del search: limpiamos input, seteamos page 0 y hacemos fetch inmediato con cadena vacía.
  const handleClearSearch = async () => {
    // Limpiar el input visual
    setSearchQuery("");

    // Reiniciar paginación visual
    setCurrentPage(0);

    // Evitar que el debounced más tarde (por haber escrito antes) repita la misma búsqueda vacía
    skipNextDebouncedFetchRef.current = true;

    // Hacemos el fetch inmediato con cadena vacía
    await fetchSolicitudes(0, estadoTema, "");
    
  };

  // Get Texts
  const estadoConfig = pageSolicitudesInscripcionTemaTexts.states[estadoTema as keyof typeof pageSolicitudesInscripcionTemaTexts.states];
  const { title, description } = estadoConfig || { title: "", description: "" };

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
          <SolicitudesInscripcionTemaTable
            solicitudes={solicitudes}
            isLoading={loading}
            rolename={rolename}
          />
        </CardContent>

        {/* Pagination ABAJO */}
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
