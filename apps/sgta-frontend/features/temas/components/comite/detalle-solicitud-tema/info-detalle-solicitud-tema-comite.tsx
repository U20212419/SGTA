import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FileText, Target } from "lucide-react";
import { SolicitudPendiente } from "../../../types/solicitudes/entities";

interface InfoDetalleSolicitudTemaProps {
  solicitud: SolicitudPendiente;
}

export const InfoDetalleSolicitudTemaComite: React.FC<
  InfoDetalleSolicitudTemaProps
> = ({ solicitud }) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex-row items-center gap-2">
        <h4 className="font-semibold flex items-center gap-2">
          <span>{solicitud.tema.titulo}</span>
        </h4>
      </CardTitle>
    </CardHeader>
    <CardContent>
      {/* Project Summary */}
      <Separator className="mb-3" />
      <div>
        <h4 className="font-semibold mb-2 flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Resumen del proyecto
        </h4>
        <p>{solicitud.tema.resumen}</p>
      </div>
      <Separator className="mb-3 mt-3" />
      {/* Project Goals */}
      <div>
        <h4 className="font-semibold mb-2 flex items-center gap-2">
          <Target className="w-4 h-4" />
          Objetivos del proyecto
        </h4>
        <p>{solicitud.tema.objetivos}</p>
      </div>
    </CardContent>
  </Card>
);

