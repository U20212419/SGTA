import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import clsx from "clsx";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import Link from "next/link";

import { joinUsersSolicitudesDetalle } from "@/features/comite/lib/lib";
import { SolicitudDetalle, SolicitudStatus, SolicitudType } from "@/features/temas/types/solicitudes/entities";
import { mapNameEstadoTemaEstadoSolicitudToEstadoSolicitudInscripcionTema, mapNameSolicitudTemaDetalleHeader, mapStyleEstadoTemaEstadoSolicitudToEstadoSolicitudInscripcionTema } from "@/features/temas/types/solicitudes/lib";
import { titleCase } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

const texts = {
  backButton: "Volver a solicitudes",
  estudiantes: "Estudiantes:",
  asesores: "Asesores:",
  fechaRegistro: "Fecha de Registro:",
  usuarioRespuesta: "Respondido por:",
  fechaRespuesta: "Fecha de Respuesta:"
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
              {mapNameSolicitudTemaDetalleHeader(solicitud.tipoSolicitud)}
            </CardTitle>
            {/* Badges */}
            <div className="flex gap-1.5">
              <Badge
                variant="outline"
                className={clsx(
                  "flex items-center gap-1",
                  mapStyleEstadoTemaEstadoSolicitudToEstadoSolicitudInscripcionTema(solicitud.estadoTema, solicitud.estadoSolicitud, (solicitud.observacionSolicitud?.trim() || "") !== "")
                )}
              >
                <Clock className="w-4 h-4" />
                {titleCase(mapNameEstadoTemaEstadoSolicitudToEstadoSolicitudInscripcionTema(solicitud.estadoTema, solicitud.estadoSolicitud, (solicitud.observacionSolicitud?.trim() || "") !== ""))}
              </Badge>
              <Badge variant="secondary" className="text-sm">
                # {solicitud.solicitudId}
              </Badge>
            </div>
          </div>
          <Separator className="mb-3 mt-3" />
          <div className="grid grid-cols-2 gap-2 text-sm">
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
                <span className="font-medium">{texts.fechaRegistro}</span>
                <span>
                  {new Date(solicitud.fechaCreacion).toLocaleString("es-PE", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false
                    })}
                </span>
              </div>
            </div>


          </div>
          {/* Informacion de registro de respuesta a solicitud */}
          {
            solicitud.tipoSolicitud === SolicitudType.APROBACION_TEMA &&
            (solicitud.estadoSolicitud === SolicitudStatus.RECHAZADA || solicitud.estadoSolicitud === SolicitudStatus.ACEPTADA) &&  
            <div className="grid grid-cols-2 gap-2 text-sm">
              {/* Students */}
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-gray-500" />
                <div className="flex flex-col lg:flex-row md:items-center gap-0.5 md:gap-2">
                  <span className="font-medium">{texts.usuarioRespuesta}</span>
                  <span>{solicitud.nombreApellidoRevisorSolicitud}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <div className="flex flex-col lg:flex-row md:items-center gap-0.5 md:gap-2">
                  <span className="font-medium">{texts.fechaRespuesta}</span>
                  <span>
                  {new Date(solicitud.fechaHoraRespuestaSolicitud).toLocaleString("es-PE", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false
                    })}
                  </span>
                </div>
              </div>
            </div>
          }

          {/* Observaciones para solicitudes de aprobacion de tema */}
          {
            solicitud.tipoSolicitud === SolicitudType.APROBACION_TEMA &&
            (solicitud.estadoSolicitud === SolicitudStatus.RECHAZADA && (solicitud.observacionSolicitud?.trim() || "") !== "") &&
            <>
            <Separator className="mb-3 mt-3" />
              <div>
                {
                  solicitud.observacionSolicitud.includes("|@|") ? 
                  <>
                    <h4 className="font-semibold mb-2 flex items-center gap-2">Observacion realizada ( {solicitud.observacionSolicitud?.split("|@|")[0] || ""} )</h4>
                    <p>{solicitud.observacionSolicitud?.split("|@|")[1] || ""}</p>
                  </>
                  :
                  <>
                    <h4 className="font-semibold mb-2 flex items-center gap-2">Observacion realizada</h4>
                    <p>{solicitud.observacionSolicitud}</p>
                  </>
                }
              </div>
            </>
          }
          {/* Motivo de rechazo de solicitud */}
          {
            solicitud.tipoSolicitud === SolicitudType.APROBACION_TEMA &&
            (solicitud.estadoSolicitud === SolicitudStatus.RECHAZADA && (solicitud.observacionSolicitud?.trim() || "") === "") &&
            <>
              <Separator className="mb-3 mt-3" />
              <div>
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                Respuesta a Solicitud
              </h4>
              <p>{solicitud.respuestaSolicitud}</p>  
              </div>
            </>
          }
        </div>
      </CardHeader>
    </Card>
  );
};

