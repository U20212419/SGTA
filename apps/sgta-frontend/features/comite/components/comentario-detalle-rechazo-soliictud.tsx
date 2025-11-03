import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";




const texts = {
  title: "Registro de observación",
  description:
    "Ingrese el tipo de observación y un comentario para el tema de tesis.",
  comentario: {
    title: "Comentario",
    placeholder: "Escriba la descripción de la observación aquí ...",
    placeholderSinSolicitud: "Registre un comentario opcional ...",
  },
};

interface ComentariosDetalleRechazoSolicitudTemaProps {
  comentario: string;
  setComentario: (comentario: string) => void;
  errorComentario?: string;
  setErrorComentario?: (error: string) => void;
  comentarioOpcional?: boolean;
}

export const ComentariosDetalleRechazoSolicitud: React.FC<
  ComentariosDetalleRechazoSolicitudTemaProps
> = ({
  comentario,
  setComentario,
  errorComentario,
  setErrorComentario,
  comentarioOpcional,
}) => (
  <div>
    {/* Header */}
      {/* Comment */}
      <Label htmlFor="comentario" className="mt-4 mb-2 block">
        {texts.comentario.title}
      </Label>
      <Textarea
        id="comentario"
        value={comentario}
        onChange={(e) => {
          setComentario(e.target.value);
          if (setErrorComentario && e.target.value.trim()) {
            setErrorComentario("");
          }
        }}
        className="min-h-[120px] mb-4"
        placeholder={
          comentarioOpcional
            ? texts.comentario.placeholderSinSolicitud
            : texts.comentario.placeholder
        }
      />
      {errorComentario && (
        <p className="mt-1 text-sm text-red-600">{errorComentario}</p>
      )}
    
  </div>
);

