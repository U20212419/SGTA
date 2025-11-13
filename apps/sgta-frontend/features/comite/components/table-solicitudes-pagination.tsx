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
import { Eye, SquarePen } from "lucide-react";
import Link from "next/link";


import { EstadoTemaNombre } from "../../temas/types/temas/enums";
import { SolicitudInscripcionTema, SolicitudStatus } from "../../temas/types/solicitudes/entities";
import { joinUsersSolicitudesInscripcionTemas, usuarioCoincideConBusquedaSolicitudInscripcionTema } from "../lib/lib";
import { mapNameEstadoTemaEstadoSolicitudToEstadoSolicitudInscripcionTema, mapNameEstadoTemaToEstadoSolicitudInscripcionTema, mapStyleEstadoInscripcionTemaSolicitud, mapStyleEstadoTemaEstadoSolicitudToEstadoSolicitudCambioTema, mapStyleEstadoTemaEstadoSolicitudToEstadoSolicitudInscripcionTema } from "@/features/temas/types/solicitudes/lib";
import { RolSolicitudTemaEnum } from "../dtos/RolSolicitudTemaDto";
import { EstadoSolicitud } from "@/features/temas/types/solicitudes/enums";



export interface SolicitudesInscripcionTemaTableProps {
  readonly solicitudes: readonly SolicitudInscripcionTema[];
  readonly isLoading: boolean;
  readonly rolename: RolSolicitudTemaEnum;
}

export function SolicitudesInscripcionTemaTable({
  solicitudes,
  isLoading,
  rolename
}: SolicitudesInscripcionTemaTableProps) {

  let tableBodyContent;
  if (isLoading) {
    tableBodyContent = (
      <TableRow>
        <TableCell
          colSpan={7}
          className="text-center py-8 text-muted-foreground"
        >
          Cargando solicitudes ...
        </TableCell>
      </TableRow>
    );
  } else if (solicitudes.length === 0) {
    tableBodyContent = (
      <TableRow>
        <TableCell
          colSpan={7}
          className="text-center py-8 text-muted-foreground"
        >
          No hay solicitudes que mostrar
        </TableCell>
      </TableRow>
    );
  } else {
    tableBodyContent = solicitudes.map((sol) => (
      <TableRow key={sol.id}>
        {/* Tesis */}
        <TableCell className="max-w-xs whitespace-normal">
          {sol.titulo}
        </TableCell>

        {/* Asesores */}
        <TableCell>
          <div className="flex flex-col max-w-xs whitespace-normal">
            <span>{joinUsersSolicitudesInscripcionTemas(sol.asesores??[])}</span>
          </div>
        </TableCell>

        {/* Tesistas */}
        <TableCell>
          <div className="flex flex-col max-w-xs whitespace-normal">
            <span>{joinUsersSolicitudesInscripcionTemas(sol.tesistas ?? [])}</span>
          </div>
        </TableCell>

        {/* Fecha */}
        <TableCell>
          {new Date(sol.fechaCreacion).toLocaleDateString()}
        </TableCell>

        {/* Estado */}
        <TableCell>
          <Badge
            variant="outline"
            className={mapStyleEstadoTemaEstadoSolicitudToEstadoSolicitudInscripcionTema(sol.estadoSolicitudNombre, sol.observacionSolicitud.trim() !== "")}
          >
            {titleCase(mapNameEstadoTemaEstadoSolicitudToEstadoSolicitudInscripcionTema(sol.estadoSolicitudNombre, sol.observacionSolicitud.trim() !== ""))}
          </Badge>
        </TableCell>

        {/* Acciones */}
        <TableCell className="text-right">
          <div className="flex justify-end gap-2">
            {/* Ver detalles */}
            <TooltipProvider>
              {[EstadoTemaNombre.INSCRITO].includes(
                sol.estadoTemaNombre
              ) ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link
                      href={`/${rolename}/aprobaciones/${sol.id}`}
                      passHref
                    >
                      <Button variant="ghost" size="icon">
                        <SquarePen className="h-4 w-4" />
                        <span className="sr-only">Editar solicitud</span>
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
                      <Button variant="ghost" size="icon">
                        <Eye className="h-4 w-4" />
                        <span className="sr-only">Ver detalles</span>
                      </Button>
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Ver detalles</p>
                  </TooltipContent>
                </Tooltip>
              )}
            </TooltipProvider>
          </div>
        </TableCell>
      </TableRow>
    ));
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Tema de Tesis</TableHead>
            <TableHead>Asesores</TableHead>
            <TableHead>Tesistas</TableHead>
            <TableHead>Fecha de Registro</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acción</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>{tableBodyContent}</TableBody>
      </Table>
    </div>
  );
}

