import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { joinUsers } from "@/lib/temas/lib";
import clsx from "clsx";
import { ArrowLeft, Calendar, Clock, MessageSquare, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SolicitudPendiente } from "../../../types/solicitudes/entities";
import { mapStyleEstadoInscripcionTemaSolicitud } from "../../../types/solicitudes/lib";

const texts = {
  backButton: "Volver a solicitudes",
  estudiantes: "Estudiantes:",
  asesores: "Asesores:",
  fecha: "Fecha:",
};

interface EncabezadoDetalleSolicitudTemaProps {
  solicitud: SolicitudPendiente;
  revisionQuantity: string;
}

export const EncabezadoDetalleSolicitudTemaComite: React.FC<
  EncabezadoDetalleSolicitudTemaProps
> = ({ solicitud, revisionQuantity }) => {
  const router = useRouter();
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4 mb-4">
          <Link href="/comite/aprobaciones">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              {texts.backButton}
            </Button>
          </Link>
        </div>
        <div className="space-y-4">
          <div>
            <CardTitle className="text-2xl font-bold text-[#042354] mb-1.5">
              {solicitud.tipo}
            </CardTitle>
            {/* Badges */}
            <div className="flex gap-1.5">
              <Badge
                variant="outline"
                className={clsx(
                  "flex items-center gap-1",
                  mapStyleEstadoInscripcionTemaSolicitud(solicitud.estado),
                )}
              >
                <Clock className="w-4 h-4" />
                {solicitud.estado}
              </Badge>
              <Badge variant="secondary" className="text-sm">
                # {solicitud.tema.id}
              </Badge>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
                <MessageSquare className="size-4" />
                {`${revisionQuantity} revisiones`}
              </span>
          </div>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            {/* Students */}
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-500" />
              <div className="flex flex-col lg:flex-row md:items-center gap-0.5 md:gap-2">
                <span className="font-medium">{texts.estudiantes}</span>
                <span>{joinUsers(solicitud.tema.tesistas || [])}</span>
              </div>
            </div>
            {/* Asesores */}
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-500" />
              <div className="flex flex-col lg:flex-row md:items-center gap-0.5 md:gap-2">
                <span className="font-medium">{texts.asesores}</span>
                <span>{joinUsers(solicitud.tema.coasesores || [])}</span>
              </div>
            </div>
            {/* Date */}
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <div className="flex flex-col lg:flex-row md:items-center gap-0.5 md:gap-2">
                <span className="font-medium">{texts.fecha}</span>
                <span>
                  {new Date(solicitud.fechaSolicitud).toLocaleDateString(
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

