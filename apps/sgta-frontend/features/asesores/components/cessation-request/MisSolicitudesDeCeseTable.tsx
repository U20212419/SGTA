// src/features/asesores/components/cessation-request/MisSolicitudesDeCeseTable.tsx
"use client";
import React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { IMyCessationRequestListItemTransformed } from "@/features/asesores/types/cessation-request";
import { format, isValid } from "date-fns";
import { es } from "date-fns/locale";
import { InfoTooltip } from "@/components/custom/info-tooltip";
import { FileText } from "lucide-react";

interface MisSolicitudesDeCeseTableProps {
  requests: IMyCessationRequestListItemTransformed[];
}

const MisSolicitudesDeCeseTable: React.FC<MisSolicitudesDeCeseTableProps> = ({ requests }) => {
  const getStatusBadge = (status: string) => {
    const lowerStatus = status.toLowerCase();
    switch (lowerStatus) {
      case "pendiente_aceptacion_asesor": 
      case "preaceptada":
      case "aceptada": 
        return (
          <Badge variant="outline" className="border-green-500 text-green-600 bg-green-50 px-2 py-0.5 whitespace-nowrap">
            Aprobada
          </Badge>
        );
      case "rechazada": 
        return (
          <Badge variant="outline" className="border-red-500 text-red-600 bg-red-50 px-2 py-0.5 whitespace-nowrap">
            Rechazada
          </Badge>
        );
      case "pendiente": 
        return (
          <Badge variant="outline" className="border-yellow-500 text-yellow-600 bg-yellow-50 px-2 py-0.5 whitespace-nowrap">
            Pendiente
          </Badge>
        );
      default: 
        return (
          <Badge variant="secondary" className="px-2 py-0.5 whitespace-nowrap">
            {status || "Desconocido"}
          </Badge>
        );
    }
  };

  if (requests.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 overflow-hidden">
        <div className="text-center py-12">
          <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No hay solicitudes registradas
          </h3>
          <p className="text-gray-500">
            No ha enviado ninguna solicitud de cese todavía.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <Table className="w-full table-fixed min-w-[1000px]">
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="font-semibold text-gray-900 w-[10%]">
                Código de Tema
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[20%]">
                Título de Tema
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[15%]">
                Áreas
                <InfoTooltip content="Lista de subáreas de conocimiento del tema y áreas de conocimiento asociadas a cada subárea" />
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[12%]">
                Fecha Solicitud
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[13%]">
                Fecha Decisión
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[20%]">
                Respuesta Coordinador
              </TableHead>
              <TableHead className="font-semibold text-gray-900 w-[10%]">
                Estado
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.map((req) => (
              <TableRow key={req.solicitudId} className="hover:bg-gray-50">
                <TableCell className="w-[10%]">
                  <div
                    className="font-medium text-gray-900 break-words whitespace-normal overflow-hidden"
                    title={req.temaCodigo || "N/A"}
                    style={{ lineHeight: "1rem", maxHeight: "2rem" }}
                  >
                    {req.temaCodigo || "N/A"}
                  </div>
                </TableCell>

                <TableCell className="w-[20%] align-top">
                  <div
                    className="font-medium text-gray-900 line-clamp-4 break-words whitespace-normal overflow-hidden"
                    title={req.temaTitulo || "N/A"}
                    style={{ lineHeight: "1rem", maxHeight: "4rem" }}
                  >
                    {req.temaTitulo || "-"}
                  </div>
                </TableCell>

                <TableCell className="w-[15%] align-top">
                  <div
                    className="text-sm text-gray-900 line-clamp-4 break-words whitespace-normal overflow-hidden"
                    title={req.subareasConocimiento?.join(", ") || ""}
                    style={{ lineHeight: "1rem", maxHeight: "4rem" }}
                  >
                    {req.subareasConocimiento?.join(", ") || "-"}
                  </div>
                </TableCell>

                <TableCell className="w-[12%]">
                  <div
                    className="text-gray-900 truncate whitespace-nowrap"
                    title={isValid(req.fechaSolicitud) ? format(req.fechaSolicitud, "dd/MM/yyyy", { locale: es }) : "-"}
                  >
                    {isValid(req.fechaSolicitud) ? format(req.fechaSolicitud, "dd/MM/yyyy", { locale: es }) : "-"}
                  </div>
                </TableCell>

                <TableCell className="w-[13%]">
                  <div
                    className="text-gray-900 truncate whitespace-nowrap align-middle"
                    title={req.fechaDecision && isValid(req.fechaDecision) ? format(req.fechaDecision, "dd/MM/yyyy", { locale: es }) : "-"}
                  >
                    {req.fechaDecision && isValid(req.fechaDecision) 
                      ? format(req.fechaDecision, "dd/MM/yyyy", { locale: es }) 
                      : <span className="text-muted-foreground">-</span>}
                  </div>
                </TableCell>
                

                <TableCell className="w-[20%]">
                  <div
                    className="text-sm text-gray-900 line-clamp-3 break-words whitespace-normal overflow-hidden align-middle"
                    title={req.respuestaCoordinador || "-"}
                    style={{ lineHeight: "1rem", maxHeight: "3rem" }}
                  >
                    {req.respuestaCoordinador || <span className="text-muted-foreground">-</span>}
                  </div>
                </TableCell>

                <TableCell className="w-[10%]">
                  <div className="break-words">
                    {getStatusBadge(req.estadoSolicitud)}
                  </div>
                </TableCell>

                
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default MisSolicitudesDeCeseTable;