import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Book, FileText, Target } from "lucide-react";
import { SolicitudDetalle } from "../../temas/types/solicitudes/entities";
import { Badge } from "@/components/ui/badge";
import { InfoTooltip } from "@/components/custom/info-tooltip";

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
      <div className="mb-4">
        <h4 className="font-semibold mb-2 flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Título del proyecto
        </h4>
        
        <p>{solicitud.titulo}</p>
      </div>
      {/* Project Summary */}
      <div className="mb-4">
        <h4 className="font-semibold mb-2 flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Resumen del proyecto
        </h4>
        <p>{solicitud.resumen}</p>
      </div>
      {/* Project Goals */}
      <div className="mb-4">
        <h4 className="font-semibold mb-2 flex items-center gap-2">
          <Target className="w-4 h-4" />
          Objetivos del proyecto
        </h4>
        <p>{solicitud.objetivos}</p>
      </div>
      {/* Specific Project Goals */}
      <div className="mb-4">
        <h4 className="font-semibold mb-2 flex items-center gap-2">
          <Target className="w-4 h-4" />
          Objetivos específicos del proyecto
        </h4>
        <p>{solicitud.objetivosEspecificos}</p>
      </div>
      {/* Project Subareas */}
      <div>
        <h4 className="font-semibold mb-2 flex items-center gap-2">
          <Book className="w-4 h-4" />
          Subáreas del proyecto <InfoTooltip content="Lista de subáreas de conocimiento del tema y áreas de conocimiento asociadas a cada subárea" />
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

