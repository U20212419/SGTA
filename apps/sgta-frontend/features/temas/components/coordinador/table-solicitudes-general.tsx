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
import { joinUsersSolicitud } from "@/lib/temas/lib";
import { titleCase } from "@/lib/utils";
import { AlertCircle, Eye, FileText, Loader2, PenBox } from "lucide-react";
import Link from "next/link";
import {
  SolicitudGeneral,
  SolicitudState,
} from "../../types/solicitudes/entities";
import { StatusSolicitudCambioTema } from "../../types/solicitudes/enums";
import { InfoTooltip } from "@/components/custom/info-tooltip";

export function mapEstadoSolToClassName(estado: SolicitudState): string {
  switch (estado) {
    case "PENDIENTE":
      return "bg-purple-100 text-purple-800 hover:bg-purple-100";
    case "ACEPTADA":
      return "bg-green-100 text-green-800 hover:bg-green-100";
    case "RECHAZADA":
      return "bg-red-100 text-red-800 hover:bg-red-100";
    default:
      return "bg-purple-100 text-purple-800 hover:bg-purple-100";
  }
}

const texts = {
  tooltips: {
    goDetails: "Visualizar solicitud",
    doAction: "Editar Solicitud",
  },
};

export interface SolicitudesTableProps {
  readonly solicitudes: readonly SolicitudGeneral[];
  readonly loading: boolean;
  readonly roleName: string;
  readonly error: string | null;
}

export function SolicitudesTableGeneral({
  solicitudes,
  loading,
  error,
  roleName
}: SolicitudesTableProps) {
  let tableBodyContent;

  if (loading) {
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
    tableBodyContent = solicitudes.map((sol) => {
      const estadoSolicitud = sol.estadoSolicitud?.toString() || "PENDIENTE";
      const isPendiente = estadoSolicitud === StatusSolicitudCambioTema.PENDIENTE || estadoSolicitud === "PENDIENTE";

      return (
        <TableRow key={sol.solicitudId} className="hover:bg-gray-50">
          {/* Codigo de tema */}
          <TableCell className="w-[10%]">
            <div
              className="font-medium text-gray-900 break-words whitespace-normal overflow-hidden"
              title={sol.temaCodigo || "Sin código"}
              style={{
                lineHeight: "1rem",
                maxHeight: "1rem",
              }}
            >
              {sol.temaCodigo || "Sin código"}
            </div>
          </TableCell>
          
          {/* Tema de tesis */}
          <TableCell className="w-[16%] align-top">
            <div
              className="font-medium text-gray-900 line-clamp-4 break-words whitespace-normal overflow-hidden"
              title={sol.titulo || "Sin título"}
              style={{
                lineHeight: "1rem",
                maxHeight: "4rem",
              }}
            >
              {sol.titulo || "Sin título"}
            </div>
          </TableCell>

          {/* Subáreas Temáticas */}
          <TableCell className="w-[14%] align-top">
            <div
              className="text-sm text-gray-900 line-clamp-4 break-words whitespace-normal overflow-hidden"
              title={sol.subareasTematicas?.join(", ") || "Sin subáreas"}
              style={{
                lineHeight: "1rem",
                maxHeight: "4rem",
              }}
            >
              {sol.subareasTematicas?.join(", ") || "Sin subáreas"}
            </div>
          </TableCell>
          
          {/* Tipo de solicitud */}
          <TableCell className="w-[14%]">
            <div
              className="break-words whitespace-normal line-clamp-4 overflow-hidden"
              title={sol.tipoSolicitud || "Sin tipo"}
              style={{
                lineHeight: "1rem",
                maxHeight: "4rem",
              }}
            >
              {sol.tipoSolicitud || "Sin tipo"}
            </div>
          </TableCell>

          {/* Remitente */}
          <TableCell className="w-[14%]">
            <div
              className="break-words whitespace-normal line-clamp-4 overflow-hidden"
              title={
                sol.usuarios && sol.usuarios.length > 0 
                  ? joinUsersSolicitud(
                      sol.usuarios.filter((user) => user.rolSolicitud === "REMITENTE")
                    )
                  : "Sin remitente"
              }
              style={{
                lineHeight: "1rem",
                maxHeight: "4rem",
              }}
            >
              {sol.usuarios && sol.usuarios.length > 0 
                ? joinUsersSolicitud(
                    sol.usuarios.filter((user) => user.rolSolicitud === "REMITENTE")
                  )
                : "Sin remitente"
              }
            </div>
          </TableCell>

          {/* Fecha */}
          <TableCell className="w-[10%]">
            <div
              className="font-medium text-gray-900 truncate whitespace-nowrap"
              title={
                sol.fechaCreacion 
                  ? new Date(sol.fechaCreacion).toLocaleDateString()
                  : "Sin fecha"
              }
            >
              {sol.fechaCreacion 
                ? new Date(sol.fechaCreacion).toLocaleDateString()
                : "Sin fecha"
              }
            </div>
          </TableCell>

          {/* Estado */}
          <TableCell className="w-[12%]">
            <div className="flex justify-center items-center">
              <Badge
                variant="outline"
                className={mapEstadoSolToClassName(estadoSolicitud as SolicitudState)}
              >
                {titleCase(estadoSolicitud)}
              </Badge>
            </div>
          </TableCell>

          {/* Acciones */}
          <TableCell className="w-[10%] text-center">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link
                    href={`/${roleName}/aprobaciones/${sol.solicitudId}`}
                    passHref
                  >
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 cursor-pointer mx-auto "
                      title={isPendiente ? texts.tooltips.doAction : texts.tooltips.goDetails}
                    >
                      {isPendiente ? (
                        <PenBox className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </Link>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{isPendiente ? texts.tooltips.doAction : texts.tooltips.goDetails}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </TableCell>
        </TableRow>
      );
    });
  }

  return (
    <div className="rounded-lg border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <Table className="w-full table-fixed min-w-[900px]">
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="font-semibold text-gray-900 w-[10%]">Código del Tema</TableHead>
              <TableHead className="font-semibold text-gray-900 w-[16%]">Título del Tema</TableHead>
              <TableHead className="font-semibold text-gray-900 w-[14%]">Subáreas<InfoTooltip content="Lista de subáreas de conocimiento del tema y áreas de conocimiento asociadas a cada subárea" /></TableHead>
              <TableHead className="font-semibold text-gray-900 w-[14%]">Tipo de solicitud</TableHead>
              <TableHead className="font-semibold text-gray-900 w-[14%]">Remitente</TableHead>
              <TableHead className="font-semibold text-gray-900 w-[10%]">Fecha de Registro</TableHead>
              <TableHead className="font-semibold text-gray-900 w-[12%] text-center">Estado</TableHead>
              <TableHead className="font-semibold text-gray-900 w-[10%] text-center">Acción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>{tableBodyContent}</TableBody>
        </Table>
      </div>
    </div>
  );
}