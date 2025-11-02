import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { joinUsersSolicitudesDetalle } from "@/features/comite/lib/lib";
import clsx from "clsx";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import Link from "next/link";

import { EstadoTemaNombre } from "@/features/temas/types/temas/enums";
import { SolicitudDetalle } from "../../../types/solicitudes/entities";
import { mapStyleEstadoInscripcionTemaSolicitud } from "../../../types/solicitudes/lib";

const texts = {
  backButton: "Volver a solicitudes",
  estudiantes: "Estudiantes:",
  asesores: "Asesores:",
  fecha: "Fecha:",
};

interface EncabezadoDetalleSolicitudTemaProps {
  solicitud: SolicitudDetalle;
}

export const EncabezadoDetalleSolicitudTema: React.FC<
  EncabezadoDetalleSolicitudTemaProps
> = ({ solicitud }) => {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4 mb-4">
          <Link href="/coordinador/aprobaciones">
            <Button variant="outline" size="sm" className="cursor-pointer">
              <ArrowLeft className="w-4 h-4 mr-2" />
              {texts.backButton}
            </Button>
          </Link>
        </div>
        <div className="space-y-4">
          <div>
            <CardTitle className="text-2xl font-bold text-[#042354] mb-1.5">
              Solicitud de {solicitud.tipoSolicitud}
            </CardTitle>
            {/* Badges */}
            <div className="flex gap-1.5">
              <Badge
                variant="outline"
                className={clsx(
                  "flex items-center gap-1",
                  mapStyleEstadoInscripcionTemaSolicitud(solicitud.estadoTema as EstadoTemaNombre),
                )}
              >
                <Clock className="w-4 h-4" />
                {solicitud.estadoTema}
              </Badge>
              <Badge variant="secondary" className="text-sm">
                # {solicitud.solicitudId}
              </Badge>
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            {/* Students */}
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-500" />
              <div className="flex flex-col lg:flex-row md:items-center gap-0.5 md:gap-2">
                <span className="font-medium">{texts.estudiantes}</span>
                <span>{joinUsersSolicitudesDetalle(solicitud.tesistas || [])}</span>
              </div>
            </div>
            {/* Asesores */}
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-500" />
              <div className="flex flex-col lg:flex-row md:items-center gap-0.5 md:gap-2">
                <span className="font-medium">{texts.asesores}</span>
                <span>{joinUsersSolicitudesDetalle(solicitud.asesores || [])}</span>
              </div>
            </div>
            {/* Date */}
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <div className="flex flex-col lg:flex-row md:items-center gap-0.5 md:gap-2">
                <span className="font-medium">{texts.fecha}</span>
                <span>
                  {new Date(solicitud.fechaModificacion).toLocaleDateString(
                    "es-PE",
                    {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    },
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>
    </Card>
  );
};

