"use client";

import type React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
  Calendar,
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
import { getResumenesSolicitudCeseTema } from "../services/cese-tema-services";
import CessationRequestPagination from "../components/cessation-request/pagination-cessation-request";
import { PageResponse } from "@/features/configuracion/services/etapa-formativa-ciclo";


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
}

const ITEMS_PER_PAGE = 10;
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

// Componente de filtros inline
function RequestSearchFilters({
  searchTerm,
  onSearchChange,
  statusValue,
  onStatusValueChange,
}: Readonly<{
  searchTerm: string;
  onSearchChange: (term: string) => void;
  statusValue: string;
  onStatusValueChange: (value: string) => void;
}>) {
  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <Tabs value={statusValue} onValueChange={onStatusValueChange}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="">Todas</TabsTrigger>
          <TabsTrigger value="PENDIENTE">Pendientes</TabsTrigger>
          <TabsTrigger value="ACEPTADA">Aprobadas</TabsTrigger>
          <TabsTrigger value="RECHAZADA">Rechazadas</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="relative w-full md:w-72">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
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
  );
}

// Componente de tabla inline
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
      <Table className="w-full table-fixed">
        <TableHeader>
          <TableRow className="bg-gray-50">
            <TableHead className="font-semibold text-gray-900">
              Código de Tema
            </TableHead>
            <TableHead className="font-semibold text-gray-900 w-1/3">
              Título del Tema
            </TableHead>
            <TableHead className="font-semibold text-gray-900">
              Alumno
            </TableHead>
            <TableHead className="font-semibold text-gray-900">
              Asesor Actual
            </TableHead>
            <TableHead className="font-semibold text-gray-900">
              Fecha de Envío
            </TableHead>
            <TableHead className="font-semibold text-gray-900">
              Estado
            </TableHead>
            <TableHead className="font-semibold text-gray-900">
              Acciones
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={7} className="h-32">
                <div className="flex items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-gray-400 mr-2" />
                  <span className="text-gray-500">Cargando solicitudes...</span>
                </div>
              </TableCell>
            </TableRow>
          ) : solicitudes.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="h-32">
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
                <TableCell>
                    <div className="font-medium text-gray-900">
                      {solicitud.temaCodigo}
                    </div>
                </TableCell>
                <TableCell>
                  <div className="font-medium text-gray-900 break-words whitespace-normal max-w-[20rem]">
                    {solicitud.temaTitulo}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="font-medium text-gray-900">
                    {solicitud.nombreSolicitante}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="font-medium text-gray-900">
                    {solicitud.nombreAsesorActual}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="font-medium text-gray-900">
                    {solicitud.fechaEnvio}
                  </div>
                </TableCell>
                <TableCell>{getEstadoBadge(solicitud.estadoGlobal)}</TableCell>
                <TableCell>
                  <Link href={`${rutaDetalle}${solicitud.solicitudId}`} passHref>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 cursor-pointer"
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
  );
}

interface ListadoSolicitudesCeseTemasProps {
  rol: "asesor" | "coordinador" | "alumno" | "comite";
}

export default function ListadoSolicitudesCeseTema({
  rol,
}: ListadoSolicitudesCeseTemasProps) {
  const [busqueda, setBusqueda] = useState("");
  const [status, setStatus] = useState("");
  const [solicitudes, setSolicitudes] = useState<SolicitudCeseTemaResumen[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0); // Base 0 para Spring
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // Debounce del search query
  const debouncedSearchQuery = useDebounce(busqueda, SEARCH_DEBOUNCE_MS);

  // Función para cargar solicitudes
  const fetchSolicitudes = useCallback(
    async (page: number, estado: string, criterio: string) => {
      setLoading(true);
      setError(null);

      try {
        const response: PageResponse<SolicitudCeseTemaResumen> =
          await getResumenesSolicitudCeseTema(
            rol,
            estado,
            criterio,
            true,
            page,
            ITEMS_PER_PAGE
          );

        setSolicitudes(response.content);
        setTotalPages(response.totalPages);
        setTotalElements(response.totalElements);
      } catch (err) {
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

  // Efecto: Resetear a página 0 cuando cambia el estado o la búsqueda
  useEffect(() => {
    setCurrentPage(0);
  }, [status, debouncedSearchQuery]);

  // Efecto: Cargar solicitudes cuando cambia página, estado o búsqueda (debounced)
  useEffect(() => {
    fetchSolicitudes(currentPage, status, debouncedSearchQuery);
  }, [currentPage, status, debouncedSearchQuery, fetchSolicitudes]);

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
    setCurrentPage(page - 1); // Convertir de base 1 (UI) a base 0 (Spring)
  };

  const handleSearchChange = (value: string) => {
    setBusqueda(value);
  };

  const handleStatusChange = (value: string) => {
    setStatus(value);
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

      {/* Filters Tab */}
      <Card className="p-4 shadow-sm">
        <RequestSearchFilters
          searchTerm={busqueda}
          onSearchChange={handleSearchChange}
          statusValue={status}
          onStatusValueChange={handleStatusChange}
        />
      </Card>

      {/* Error Message */}
      {error && (
        <Card className="p-4 border-red-200 bg-red-50">
          <p className="text-red-600">{error}</p>
        </Card>
      )}

      {/* Solicitudes Table */}
      <div className="overflow-x-auto">
        <TablaSolicitudesCeseTema
          solicitudes={solicitudes}
          getEstadoBadge={getEstadoBadge}
          rutaDetalle={rutaDetalle}
          loading={loading}
          busqueda={debouncedSearchQuery}
        />
      </div>

      {/* Paginación ABAJO */}
      {!loading && totalPages > 1 && (
        <CessationRequestPagination
          currentPage={currentPage + 1} // Convertir de base 0 a base 1 para UI
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}