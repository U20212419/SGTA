import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from "@/components/ui/tooltip";
import { inscribirTemaPrescrito } from "@/features/temas/types/inscripcion/data";
import { Coasesor } from "@/features/temas/types/inscripcion/entities";
import { Tipo } from "@/features/temas/types/inscripcion/enums";
import { Tema } from "@/features/temas/types/temas/entidades";
import { EstadoTemaNombre } from "@/features/temas/types/temas/enums";
import { Eye } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast, Toaster } from "sonner";
import { Separator } from "../ui/separator";
interface TemaDetailsDialogProps {
  tema: Tema;
  asesor?: Coasesor;
  onTemaInscrito?: () => void;
}

/**
 * Muestra en un Dialog el detalle de un tema.
 * @param tema
 * @returns TemaDetailsDialog
 */
export const TemaDetailsDialog: React.FC<TemaDetailsDialogProps> = ({
  tema,
  asesor,
  onTemaInscrito,
}) => {
  const [temaSeleccionado, setTemaSeleccionado] = useState<Tema | null>(null);
  const router = useRouter();
  const coasesores = tema.coasesores
    ? tema.coasesores
        .filter((c) => c.id !== asesor?.id)
        .map((c) => {
          const apellidos = [c.primerApellido, c.segundoApellido]
            .filter(Boolean)
            .join(" ");
          return `${c.nombres} ${apellidos}`.trim();
        })
        .join(" - ")
    : "";
  function handleVerInformacion(tema: Tema) {
    router.push(`/asesor/temas/informacion/${tema.id}`);
  }

  const handleInscribirTema = async () => {
    try {
      await inscribirTemaPrescrito(tema.id);
      if (onTemaInscrito) {
        onTemaInscrito();
      }
      toast.success("Tema inscrito correctamente.");
      setTemaSeleccionado(null);
    } catch {
      toast.error("Error al inscribir el tema.");
    }
  };
  //console.log("Tema seleccionado:", temaSeleccionado);

  return (
    <>
      <Toaster position="bottom-right" richColors />
      <Dialog>
        <Tooltip>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="cursor-pointer"
                onClick={() => {
                  setTemaSeleccionado(tema);
                }}
              >
                <Eye className="h-4 w-4" />
                <span className="sr-only">Ver detalle</span>
              </Button>
            </DialogTrigger>
          </TooltipTrigger>
          <TooltipContent>Ver detalle</TooltipContent>
        </Tooltip>
        {temaSeleccionado && (
          <DialogContent
            className="w-[90vw] max-w-3xl flex flex-col max-h-[80vh]"
          >
            {/* HEADER FIJO */}
            <DialogHeader className="flex-shrink-0">
              <DialogTitle>Detalles del Tema</DialogTitle>
              <DialogDescription>
                Información completa sobre el tema propuesto
              </DialogDescription>
            </DialogHeader>

            <Separator />

            {/* CONTENIDO SCROLL */}
            <div className="overflow-y-auto pr-3 space-y-4">
              {/* Carrera */}
              <div>
                <p className="text-sm font-medium">Carrera</p>
                <p className="bg-muted p-2 rounded-md">
                  {tema.carrera?.nombre}
                </p>
              </div>

              {/* Título */}
              <div>
                <p className="text-sm font-medium">Título</p>
                <p className="bg-muted p-2 rounded-md">{tema.titulo}</p>
              </div>

              {/* Área */}
              <div>
                <p className="text-sm font-medium">Área(s)</p>
                <p className="bg-muted p-2 rounded-md">{Array.from(
                  new Set(tema.area.map((area) => area?.nombre).filter(Boolean)),
                ).join(", ")}</p>
              </div>

              {/* Subáreas */}
              <div>
                <p className="text-sm font-medium">Subáreas</p>
                <p className="bg-muted p-2 rounded-md">
                  {tema.subareas.map((s) => s.nombre).join(" - ")}
                </p>
              </div>

              {/* Descripción */}
              <div>
                <p className="text-sm font-medium">Descripción</p>
                <p className="bg-muted p-2 rounded-md whitespace-pre-line">
                  {tema.resumen}
                </p>
              </div>

              {/* Asesor + Estado */}
              <div className="grid grid-cols-2 gap-4">
                {/* Asesor */}
                <div>
                  <p className="text-sm font-medium">Asesor</p>
                  <p className="bg-muted p-2 rounded-md">
                    {`${asesor?.nombres} ${asesor?.primerApellido}`}
                  </p>
                </div>

                {/* Estado */}
                <div>
                  <p className="text-sm font-medium">Estado</p>
                  <div className="bg-muted p-2 rounded-md">
                    <Badge variant="outline">
                      {tema.estadoTemaNombre ?? "No definido"}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Coasesores */}
              <div>
                <p className="text-sm font-medium">Coasesores</p>
                {coasesores.length !== 0 ? (
                  <div className="bg-muted p-2 rounded-md">
                    {coasesores.split(" - ").map((c, i) => (
                      <div key={i}>{c}</div>
                    ))}
                  </div>
                ) : (
                  <p className="bg-muted p-2 rounded-md text-gray-400">
                    Sin coasesor(es)
                  </p>
                )}
              </div>

              {/* Estudiantes */}
              <div>
                <p className="text-sm font-medium">Estudiantes</p>
                {tema.tesistas && tema.tesistas.length > 0 ? (
                  <div className="space-y-2">
                    {tema.tesistas.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between bg-muted p-2 rounded-md"
                      >
                        <div>
                          <p className="font-medium">
                            {t.nombres} {t.primerApellido} {t.segundoApellido}
                          </p>
                          <p className="text-xs text-gray-400">
                            {t.codigoPucp}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="bg-muted p-2 rounded-md text-gray-400">
                    Sin estudiantes asignados
                  </p>
                )}
              </div>

              {/* Objetivos generales */}
              {tema.objetivos?.trim() !== "" && (
                <div>
                  <p className="text-sm font-medium">Objetivos Generales</p>
                  <p className="bg-muted p-2 rounded-md whitespace-pre-line">
                    {tema.objetivos}
                  </p>
                </div>
              )}

              {/* Objetivos específicos */}
              {tema.objetivosEspecificos?.trim() !== "" && (
                <div>
                  <p className="text-sm font-medium">Objetivos Específicos</p>
                  <p className="bg-muted p-2 rounded-md whitespace-pre-line">
                    {tema.objetivosEspecificos}
                  </p>
                </div>
              )}

              {/* Requisitos */}
              {tema.requisitos && tema.requisitos.trim() !== "" && (
                <div>
                  <p className="text-sm font-medium">Requisitos</p>
                  <p className="bg-muted p-2 rounded-md whitespace-pre-line">
                    {tema.requisitos}
                  </p>
                </div>
              )}

              {/* Fecha límite */}
              {tema.estadoTemaNombre === Tipo.LIBRE && (
                <div>
                  <p className="text-sm font-medium">Fecha Límite</p>
                  <p className="bg-muted p-2 rounded-md">
                    {formatDate(tema.fechaLimite)}
                  </p>
                </div>
              )}
            </div>

            {/* FOOTER FIJO */}
            <DialogFooter className="flex-shrink-0 border-t bg-background/95 px-4 pt-3">
              <Button variant="outline" onClick={() => handleVerInformacion(tema)}>
                Más información
              </Button>

              <DialogClose asChild>
                <Button variant="outline">Cerrar</Button>
              </DialogClose>

              {tema.estadoTemaNombre === EstadoTemaNombre.PREINSCRITO && (
                <Button
                  variant="default"
                  onClick={handleInscribirTema}
                  disabled={!(tema.tesistas && tema.tesistas.length > 0)}
                >
                  Inscribir Tema
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
};

function formatDate(fechaISO: string): string {
  const fecha = new Date(fechaISO);
  const dia = String(fecha.getUTCDate()).padStart(2, "0");
  const mes = String(fecha.getUTCMonth() + 1).padStart(2, "0"); // Los meses van de 0 a 11
  const anio = fecha.getUTCFullYear();
  return `${dia}/${mes}/${anio}`;
}
