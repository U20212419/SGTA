// components/SolicitudesTable.tsx
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { titleCase } from "@/lib/utils";
import { AlertCircle, Eye, FileText, Loader2, SquarePen } from "lucide-react";
import Link from "next/link";

import { EstadoTemaNombre } from "../../temas/types/temas/enums";
import { SolicitudInscripcionTema } from "../../temas/types/solicitudes/entities";
import { joinUsersSolicitudesInscripcionTemas } from "../lib/lib";
import { mapNameEstadoTemaEstadoSolicitudToEstadoSolicitudInscripcionTema, mapStyleEstadoTemaEstadoSolicitudToEstadoSolicitudInscripcionTema } from "@/features/temas/types/solicitudes/lib";
import { RolSolicitudTemaEnum } from "../dtos/RolSolicitudTemaDto";
import { InfoTooltip } from "@/components/custom/info-tooltip";
import { EstadoSolicitud } from "@/features/temas/types/solicitudes/enums";

export interface SolicitudesInscripcionTemaTableProps {
  readonly solicitudes: readonly SolicitudInscripcionTema[];
  readonly isLoading: boolean;
  readonly error: string | null;
  readonly rolename: RolSolicitudTemaEnum;
}

export function SolicitudesInscripcionTemaTable({
  solicitudes,
  isLoading,
  error,
  rolename
}: SolicitudesInscripcionTemaTableProps) {

  let tableBodyContent;
  if (isLoading) {
    tableBodyContent = (
      <TableRow>
        <TableCell colSpan={8} className="h-32">
          <div className="flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400 mr-2" />
            <span className="text-gray-500">Cargando solicitudes...</span>
          </div>
        </TableCell>
      </TableRow>
    );
  } else if (error) {
    tableBodyContent = (
      <TableRow>
        <TableCell colSpan={8} className="h-32">
          <div className="text-center py-12">
            <AlertCircle className="mx-auto h-12 w-12 text-red-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Error al cargar solicitudes
            </h3>
            <p className="text-gray-500">{error}</p>
          </div>
        </TableCell>
      </TableRow>
    );
  } else if (solicitudes.length === 0) {
    tableBodyContent = (
      <TableRow>
        <TableCell colSpan={8} className="h-32">
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No hay solicitudes registradas
            </h3>
            <p className="text-gray-500">
              No hay solicitudes en este estado actualmente.
            </p>
          </div>
        </TableCell>
      </TableRow>
    );
  } else {
    tableBodyContent = solicitudes.map((sol) => (
      <TableRow key={sol.id} className="hover:bg-gray-50">
        {/* Codigo de Tema */}
        <TableCell className="w-[12%]">
          <div
            className="font-medium text-gray-900 break-words whitespace-normal overflow-hidden"
            title={sol.temaCodigo}
            style={{
              lineHeight: "1rem",
              maxHeight: "1rem",
            }}
          >
            {sol.temaCodigo}
          </div>
        </TableCell>

        {/* Titulo de Tema */}
        <TableCell className="w-[17%] align-top">
          <div
            className="font-medium text-gray-900 line-clamp-4 break-words whitespace-normal overflow-hidden"
            title={sol.titulo}
            style={{
              lineHeight: "1rem",
              maxHeight: "4rem",
            }}
          >
            {sol.titulo}
          </div>
        </TableCell>

        {/* Subáreas del Tema */}
        <TableCell className="w-[15%] align-top">
          <div
            className="text-sm text-gray-900 line-clamp-4 break-words whitespace-normal overflow-hidden"
            title={sol.subareasConocimiento.join(", ")}
            style={{
              lineHeight: "1rem",
              maxHeight: "4rem",
            }}
          >
            {sol.subareasConocimiento.join(", ")}
          </div>
        </TableCell>

        {/* Asesores */}
        <TableCell className="w-[13%]">
          <div
            className="break-words whitespace-normal line-clamp-4 overflow-hidden"
            title={joinUsersSolicitudesInscripcionTemas(sol.asesores??[])}
            style={{
              lineHeight: "1rem",
              maxHeight: "4rem",
            }}
          >
            {joinUsersSolicitudesInscripcionTemas(sol.asesores??[])}
          </div>
        </TableCell>

        {/* Tesistas */}
        <TableCell className="w-[13%]">
          <div
            className="break-words whitespace-normal line-clamp-4 overflow-hidden"
            title={joinUsersSolicitudesInscripcionTemas(sol.tesistas ?? [])}
            style={{
              lineHeight: "1rem",
              maxHeight: "4rem",
            }}
          >
            {joinUsersSolicitudesInscripcionTemas(sol.tesistas ?? [])}
          </div>
        </TableCell>

        {/* Fecha */}
        <TableCell className="w-[10%]">
          <div
            className="font-medium text-gray-900 truncate whitespace-nowrap"
            title={new Date(sol.fechaCreacion).toLocaleDateString()}
          >
            {new Date(sol.fechaCreacion).toLocaleDateString()}
          </div>
        </TableCell>

        {/* Estado */}
        <TableCell className="w-[12%]">
          <div className="flex justify-center items-center">
            <Badge
              variant="outline"
              className={mapStyleEstadoTemaEstadoSolicitudToEstadoSolicitudInscripcionTema(sol.estadoSolicitudNombre, sol.observacionSolicitud.trim() !== "")}
            >
              {titleCase(mapNameEstadoTemaEstadoSolicitudToEstadoSolicitudInscripcionTema(sol.estadoSolicitudNombre, sol.observacionSolicitud.trim() !== ""))}
            </Badge>
          </div>
        </TableCell>

        {/* Acciones */}
        <TableCell className="w-[10%] text-center">
          <TooltipProvider>
            {[EstadoSolicitud.PENDIENTE as string].includes(
              sol.estadoSolicitudNombre.toLowerCase()
            ) ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link
                    href={`/${rolename}/aprobaciones/${sol.id}`}
                    passHref
                  >
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 cursor-pointer mx-auto"
                      title="Editar solicitud"
                    >
                      <SquarePen className="h-4 w-4" />
                    </Button>
                  </Link>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Editar solicitud</p>
                </TooltipContent>
              </Tooltip>
            ) : (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link
                    href={`/${rolename}/aprobaciones/${sol.id}`}
                    passHref
                  >
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 cursor-pointer mx-auto"
                      title="Ver detalles"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Ver detalles</p>
                </TooltipContent>
              </Tooltip>
            )}
          </TooltipProvider>
        </TableCell>
      </TableRow>
    ));
  }

  return (
    <div className="rounded-lg border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <Table className="w-full table-fixed min-w-[900px]">
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="font-semibold text-gray-900 w-[12%]">Código de Tema</TableHead>
              <TableHead className="font-semibold text-gray-900 w-[17%]">Título de Tema</TableHead>
              <TableHead className="font-semibold text-gray-900 w-[15%]">Subáreas<InfoTooltip content="Lista de subáreas de conocimiento del tema y áreas de conocimiento asociadas a cada subárea" /></TableHead>
              <TableHead className="font-semibold text-gray-900 w-[13%]">Asesores</TableHead>
              <TableHead className="font-semibold text-gray-900 w-[13%]">Tesistas</TableHead>
              <TableHead className="font-semibold text-gray-900 w-[10%]">Fecha de Envío</TableHead>
              <TableHead className="font-semibold text-gray-900 w-[10%] text-center">Estado</TableHead>
              <TableHead className="font-semibold text-gray-900 w-[10%] text-center">Acción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>{tableBodyContent}</TableBody>
        </Table>
      </div>
    </div>
  );
}