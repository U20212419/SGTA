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
import { Eye, PenBox } from "lucide-react";
import Link from "next/link";
import {
  SolicitudGeneral,
  SolicitudState,
} from "../../types/solicitudes/entities";
import { StatusSolicitudCambioTema } from "../../types/solicitudes/enums";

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
}

export function SolicitudesTableGeneral({
  solicitudes,
  loading,
  roleName
}: SolicitudesTableProps) {
  let tableBodyContent;

  if (loading) {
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
      <TableRow key={sol.solicitud_id}>
        {/* Description */}
        <TableCell className="max-w-xs whitespace-normal">
          {sol.titulo}
        </TableCell>
        {/* Description */}
        <TableCell className="max-w-xs whitespace-normal">
          {sol.tipo_solicitud}
        </TableCell>

        {/* Remitente */}
        <TableCell className="max-w-xs whitespace-normal">
          {joinUsersSolicitud(
            sol.usuarios.filter((user) => user.rol_solicitud === "REMITENTE"),
          )}
        </TableCell>

        {/* Fecha */}
        <TableCell>
          {new Date(sol.fecha_creacion).toLocaleDateString()}
        </TableCell>

        {/* Estado */}
        <TableCell>
          <Badge
            variant="outline"
            className={mapEstadoSolToClassName(sol.estado_solicitud)}
          >
            {titleCase(sol.estado_solicitud)}
          </Badge>
        </TableCell>

        {/* Acciones */}
        <TableCell className="text-right">
          <div className="flex justify-end gap-2">
            {/* Ver detalles */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link
                    href={`/${roleName}/aprobaciones/${sol.solicitud_id}`}
                    passHref
                  >
                    <Button variant="ghost" size="icon">
                      {sol.estado_solicitud === StatusSolicitudCambioTema.PENDIENTE ?
                      (
                      <>
                        <PenBox className="h-4 w-4" />
                        <span className="sr-only">
                          {texts.tooltips.goDetails}
                        </span>
                      </>
                      )
                      :
                      (
                      <>
                        <Eye className="h-4 w-4" />
                        <span className="sr-only">
                          {texts.tooltips.doAction}
                        </span>
                      </>
                      )
                      }
                    </Button>
                  </Link>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{sol.estado_solicitud === StatusSolicitudCambioTema.PENDIENTE ? texts.tooltips.goDetails : texts.tooltips.doAction}</p>
                </TooltipContent>
              </Tooltip>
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
            <TableHead>Tema de tesis</TableHead>
            <TableHead>Tipo de solicitud</TableHead>
            <TableHead>Remitente</TableHead>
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

