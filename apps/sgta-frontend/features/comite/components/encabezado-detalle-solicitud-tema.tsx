import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import clsx from "clsx";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import Link from "next/link";

import { joinUsersSolicitudesDetalle } from "@/features/comite/lib/lib";
import { SolicitudDetalle, SolicitudStatus, SolicitudType } from "@/features/temas/types/solicitudes/entities";
import { mapNameEstadoTemaEstadoSolicitudToEstadoSolicitudCambioTema, mapNameEstadoTemaEstadoSolicitudToEstadoSolicitudInscripcionTema, mapNameSolicitudTemaDetalleHeader, mapStyleEstadoTemaEstadoSolicitudToEstadoSolicitudCambioTema, mapStyleEstadoTemaEstadoSolicitudToEstadoSolicitudInscripcionTema } from "@/features/temas/types/solicitudes/lib";
import { titleCase } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { EstadoTemaNombre } from "@/features/temas/types/temas/enums";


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
                  solicitud.tipoSolicitud === SolicitudType.APROBACION_TEMA ?
                  mapStyleEstadoTemaEstadoSolicitudToEstadoSolicitudInscripcionTema(solicitud.estadoSolicitud, (solicitud.observacionSolicitud?.trim() || "") !== "")
                  :mapStyleEstadoTemaEstadoSolicitudToEstadoSolicitudCambioTema(solicitud.estadoSolicitud)
                )}
              >
                <Clock className="w-4 h-4" />
                {titleCase(
                  solicitud.tipoSolicitud === SolicitudType.APROBACION_TEMA ?
                  mapNameEstadoTemaEstadoSolicitudToEstadoSolicitudInscripcionTema(solicitud.estadoSolicitud, (solicitud.observacionSolicitud?.trim() || "") !== "")
                  :mapNameEstadoTemaEstadoSolicitudToEstadoSolicitudCambioTema(solicitud.estadoSolicitud)
                  )}
              </Badge>
              <Badge variant="secondary" className="text-sm">
                # {solicitud.solicitudId}
              </Badge>
            </div>
          </div>
          <Separator className="mb-3 mt-3" />
          <h4 className="font-semibold mb-2 flex items-center gap-2">Información de Solicitante(s)</h4>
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
            {solicitud.tipoSolicitud === SolicitudType.APROBACION_TEMA &&
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-500" />
              <div className="flex flex-col lg:flex-row md:items-center gap-0.5 md:gap-2">
                <span className="font-medium">{texts.asesores}</span>
                <span>{joinUsersSolicitudesDetalle(solicitud.asesores || [])}</span>
              </div>
            </div>
            }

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

          {/* Informacion de cambio en tema */}
          {solicitud.tipoSolicitud !== SolicitudType.APROBACION_TEMA &&
            <>
              <Separator className="mb-3 mt-3" />
              <h4 className="font-semibold mb-2 flex items-center gap-2">Cambio Solicitado</h4>
              {solicitud.tipoSolicitud === SolicitudType.CAMBIO_AREAS && solicitud.cambio.includes("|@|") ? (
                <ul style={{ listStyleType: "disc", paddingLeft: "1.5rem" }}>
                  {solicitud.cambio.split("|@|").map((area, index) => {
                    const trimmed = area.trim();
                    if (trimmed !== "") {
                      return <li key={index}>{trimmed}</li>;
                    }
                    return null;
                  })}
                </ul>
              ) : (
                <p>{solicitud.cambio}</p>
              )}
              
              <h4 className="font-semibold mb-2 flex items-center gap-2">Justificación</h4>
              <p>{solicitud.justificacion}</p>
            </>
          }

          {/* Informacion de registro de respuesta a solicitud */}
          {
            (solicitud.estadoSolicitud === SolicitudStatus.RECHAZADA || solicitud.estadoSolicitud === SolicitudStatus.ACEPTADA) &&  
            <>
              <Separator className="mb-3 mt-3" />
              <h4 className="font-semibold mb-2 flex items-center gap-2">Información de Respuesta</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {/* Nombre de Revisor */}
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-500" />
                  <div className="flex flex-col lg:flex-row md:items-center gap-0.5 md:gap-2">
                    <span className="font-medium">{texts.usuarioRespuesta}</span>
                    <span>{solicitud.nombreApellidoRevisorSolicitud}</span>
                  </div>
                </div>
                {/* Fecha y Hora de Revison */}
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
              {/* Respuesta de solicitud */}
              {
                (solicitud.estadoSolicitud === SolicitudStatus.RECHAZADA &&
                  ((solicitud.tipoSolicitud === SolicitudType.APROBACION_TEMA &&
                  (solicitud.observacionSolicitud?.trim() || "") === "") ||
                  (solicitud.tipoSolicitud !== SolicitudType.APROBACION_TEMA))) &&
                <>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    Respuesta a Solicitud
                  </h4>
                  <p>{solicitud.respuestaSolicitud}</p>  
                </>
              }
              {/* Observaciones para solicitudes de aprobacion de tema */}
              {solicitud.tipoSolicitud === SolicitudType.APROBACION_TEMA &&
              ((solicitud.estadoSolicitud === SolicitudStatus.RECHAZADA && (solicitud.observacionSolicitud?.trim() || "") !== "") ||
              solicitud.estadoTema === EstadoTemaNombre.OBSERVADO)
              &&
                <>
                  {
                    solicitud.observacionSolicitud.includes("|@|") ? 
                    <>
                      <h4 className="font-semibold mb-2 flex items-center gap-2">Observación realizada ( {solicitud.observacionSolicitud?.split("|@|")[0] || ""} )</h4>
                      <p>{solicitud.observacionSolicitud?.split("|@|")[1] || ""}</p>
                    </>
                    :
                    <>
                      <h4 className="font-semibold mb-2 flex items-center gap-2">Observación realizada</h4>
                      <p>{solicitud.observacionSolicitud}</p>
                    </>
                  }
                </>
              }
              
            </>
          }


          
        </div>
      </CardHeader>
    </Card>
  );
};

