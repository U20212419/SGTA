"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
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
import { Eye, Upload } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { EntregableAlumnoDto } from "../../dtos/EntregableAlumnoDto";
import { EntregablesModal } from "./subida-entregable-modal";

interface EntregablesTableProps {
  readonly filter?: string;
  readonly entregables?: EntregableAlumnoDto[];
  readonly setEntregables?: React.Dispatch<
    React.SetStateAction<EntregableAlumnoDto[]>
  >;
}

export function EntregablesTable({
  filter,
  entregables,
  setEntregables,
}: EntregablesTableProps) {
  const [selectedEntregable, setSelectedEntregable] =
    useState<EntregableAlumnoDto | null>(null);

  const entregablesFiltradas = (entregables ?? []).filter(
    (entregable: EntregableAlumnoDto) => {
      // Filtrar por tipo
      if (
        filter &&
        filter != "Todos" &&
        entregable.entregableEstado.toLowerCase() !== filter.toLowerCase()
      ) {
        return false;
      }
      return true;
    },
  );

  const handleOpenDialog = (entregable: EntregableAlumnoDto) => {
    setSelectedEntregable(entregable);
  };

  const handleUpdateEntregable = (updated: EntregableAlumnoDto) => {
    setEntregables?.((prev: EntregableAlumnoDto[]) =>
      prev.map((e) => (e.entregableId === updated.entregableId ? updated : e)),
    );
  };

  return (
  <div>
    <div className="rounded-md border overflow-x-auto">
      <Table className="min-w-[800px] w-full">
        <TableHeader>
          <TableRow>
            <TableHead className="w-1/12">Entregable</TableHead>
            <TableHead className="w-1/4">Nombre</TableHead>
            <TableHead className="w-1/6">Fecha límite</TableHead>
            <TableHead className="w-1/6">Fecha de entrega</TableHead>
            <TableHead className="w-1/6">Estado de entrega</TableHead>
            <TableHead className="w-1/6">Estado de revisión</TableHead>
            <TableHead className="w-1/12">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entregablesFiltradas.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={7}
                className="text-center py-8 text-muted-foreground"
              >
                No hay entregables disponibles
              </TableCell>
            </TableRow>
          ) : (
            entregablesFiltradas.map((entregable, idx) => (
              <TableRow key={entregable.entregableId}>
                {/* Entregable */}
                <TableCell>{`E${idx + 1}`}</TableCell>
                {/* Nombre */}
                <TableCell className="font-medium max-w-xs truncate">
                  {entregable.entregableNombre}
                </TableCell>
                {/* Fecha límite */}
                <TableCell>
                  {entregable.entregableFechaFin
                    ? new Date(entregable.entregableFechaFin).toLocaleString(
                        "es-PE",
                        {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        },
                      )
                    : "-"}
                </TableCell>
                {/* Fecha de entrega */}
                <TableCell>
                  {entregable.entregableFechaEnvio
                    ? new Date(
                        entregable.entregableFechaEnvio,
                      ).toLocaleString("es-PE", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "-"}
                </TableCell>
                {/* Estado de entrega */}
                <TableCell>
                  {(() => {
                    let badgeClass = "";
                    let estadoTexto = "";

                    if (
                      entregable.entregableEstado === "no_enviado" &&
                      new Date() > new Date(entregable.entregableFechaFin)
                    ) {
                      estadoTexto = "No enviado";
                      badgeClass = "bg-red-100 text-red-800 hover:bg-red-100";
                    } else if (entregable.entregableEstado === "no_enviado") {
                      estadoTexto = "Pendiente";
                      badgeClass =
                        "bg-yellow-100 text-yellow-800 hover:bg-yellow-100";
                    } else if (
                      entregable.entregableEstado === "enviado_a_tiempo"
                    ) {
                      estadoTexto = "Enviado a tiempo";
                      badgeClass =
                        "bg-green-100 text-green-800 hover:bg-green-100";
                    } else if (
                      entregable.entregableEstado === "enviado_tarde"
                    ) {
                      estadoTexto = "Enviado tarde";
                      badgeClass =
                        "bg-orange-100 text-orange-800 hover:bg-orange-100";
                    } else if (entregable.entregableEstado === "enviado") {
                      estadoTexto = "Enviado";
                      badgeClass =
                        "bg-gray-100 text-gray-800 hover:bg-gray-100";
                    } else {
                      estadoTexto =
                        estadoLabels[entregable.entregableEstado] ||
                        entregable.entregableEstado;
                      badgeClass =
                        "bg-gray-100 text-gray-800 hover:bg-gray-100";
                    }

                    return (
                      <Badge variant="outline" className={badgeClass}>
                        {estadoTexto}
                      </Badge>
                    );
                  })()}
                </TableCell>
                {/* Estado de revisión */}
                <TableCell>
                  {entregable.corregido ? (
                    <Badge variant="outline" className="bg-green-100 text-green-800 hover:bg-green-100">
                      Revisado
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
                      Por revisar
                    </Badge>
                  )}
                </TableCell>
                {/* Acciones */}
                <TableCell className="text-center">
                  <TooltipProvider>
                    <div className="flex justify-end gap-2">
                      {entregable.entregableEstado != "no_enviado" && (
                        <Dialog>
                          <Link
                            href={{
                              pathname: `/alumno/mi-proyecto/entregables/${entregable.entregableId}`,
                              query: { tema: entregable.temaId },
                            }}
                          >
                            <Button variant="ghost" size="icon">
                              <Eye className="h-4 w-4" />
                              <span className="sr-only">Ver detalles</span>
                            </Button>
                          </Link>
                        </Dialog>
                      )}
                      {(() => {
                        const now = new Date();
                        const fechaInicio = new Date(entregable.entregableFechaInicio);
                        const fechaFin = new Date(entregable.entregableFechaFin);
                        const dentroDeRango = now >= fechaInicio && now <= fechaFin;
                        const activo = entregable.entregableActivo;
                        const habilitado = dentroDeRango && activo;

                        let tooltipMessage = "";
                        if (!activo) {
                          tooltipMessage = "Este entregable no está disponible actualmente.";
                        } else if (!dentroDeRango) {
                          if (now < fechaInicio) {
                            tooltipMessage = "El plazo de entrega aún no ha iniciado.";
                          } else {
                            tooltipMessage = "El plazo de entrega ha finalizado.";
                          }
                        }

                        return (
                          <Dialog>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span>
                                  <DialogTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      disabled={!habilitado}
                                      onClick={() => habilitado && handleOpenDialog(entregable)}
                                    >
                                      <Upload className="h-4 w-4" />
                                    </Button>
                                  </DialogTrigger>
                                </span>
                              </TooltipTrigger>
                              {!habilitado && (
                                <TooltipContent>
                                  <p>{tooltipMessage}</p>
                                </TooltipContent>
                              )}
                            </Tooltip>
                            {selectedEntregable && habilitado && (
                              <EntregablesModal
                                entregable={selectedEntregable}
                                setSelectedEntregable={setSelectedEntregable}
                                handleUpdateEntregable={handleUpdateEntregable}
                              ></EntregablesModal>
                            )}
                          </Dialog>
                        );
                      })()}
                    </div>
                  </TooltipProvider>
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

const estadoLabels: Record<string, string> = {
  no_enviado: "Pendiente",
  enviado_a_tiempo: "Enviado a tiempo",
  enviado_tarde: "Enviado tarde",
};
