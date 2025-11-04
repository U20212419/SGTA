import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Book, Building, FileText, Target } from "lucide-react";
import { SolicitudDetalle } from "../../temas/types/solicitudes/entities";

interface InfoDetalleSolicitudTemaProps {
  solicitud: SolicitudDetalle;
}

export const InfoDetalleSolicitudTema: React.FC<
  InfoDetalleSolicitudTemaProps
> = ({ solicitud }) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <FileText className="w-5 h-5" />
        Información del Tema
      </CardTitle>
    </CardHeader>
    <CardContent>
      {/* Project Title */}
      <div>
        <h4 className="font-semibold mb-2 flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Título del proyecto
        </h4>
        <p>{solicitud.titulo}</p>
      </div>
      <Separator className="mb-3 mt-3" />
      {/* Project Summary */}
      <div>
        <h4 className="font-semibold mb-2 flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Resumen del proyecto
        </h4>
        <p>{solicitud.resumen}</p>
      </div>
      <Separator className="mb-3 mt-3" />
      {/* Project Goals */}
      <div>
        <h4 className="font-semibold mb-2 flex items-center gap-2">
          <Target className="w-4 h-4" />
          Objetivos del proyecto
        </h4>
        <p>{solicitud.objetivos}</p>
      </div>
      <Separator className="mb-3 mt-3" />
      {/* Project Subareas */}
      <div>
        <h4 className="font-semibold mb-2 flex items-center gap-2">
          <Book className="w-4 h-4" />
          Subáreas del proyecto
        </h4>
        {solicitud.subareas && solicitud.subareas.length > 0 ? (
          <ul style={{ listStyleType: "disc", paddingLeft: "1.5rem" }}>
            {solicitud.subareas.map((area) => {
              const nombre = area.nombre?.trim();
              if (nombre) {
                return <li key={area.id}>{nombre}</li>;
              }
              return null;
            })}
          </ul>
        ) : (
          <p>No hay subáreas registradas</p>
        )}
      </div>
      
    </CardContent>
  </Card>
);

