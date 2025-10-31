import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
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
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SolicitudAction, SolicitudCambioTemaAction, TypeSolicitud } from "@/features/temas/types/solicitudes/entities";
import { Check, Eye, Info, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { ComentariosDetalleSolicitudTema } from "./comentarios-detalle-solicitud-tema";
import { ComentariosDetalleRechazoSolicitud } from "./comentario-detalle-rechazo-soliictud";

type AccionKeyInscripcionTema = "aprobar" | "rechazar" | "observar" | "eliminar";
type AccionKeySolicitudTema = "aprobar" | "rechazar";
type EstadoAccion = { show?: boolean; disabled?: boolean };
type AccionesTemaConfig = Record<AccionKeyInscripcionTema, EstadoAccion>;
type AccionesSolicitudConfig = Record<AccionKeySolicitudTema, EstadoAccion>;

interface AccionesDetalleSoliTemaProps {
  dialogAbierto: AccionKeyInscripcionTema | "";
  setDialogAbierto: (d: AccionKeyInscripcionTema | "") => void;
  handleAccionSolicitudInscripcion: (accion: SolicitudAction) => void;
  handleAccionSolicitudCambio: (accion: SolicitudCambioTemaAction) => void;
  comentario: string;
  setComentario: (value: string) => void;
  errorComentario: string;
  setErrorComentario: (value: string) => void;
  tipoSolicitud: TypeSolicitud;
  setTipoSolicitud: (value: TypeSolicitud) => void;
  errorTipoSolicitud: string;
  setErrorTipoSolicitud: (value: string) => void;
  accionesConfig?: AccionesTemaConfig;
  accionesAprobarSolicitudConfig?: AccionesSolicitudConfig;
  loading?: boolean;
  
}

const defaultAccionesTemaConfig: AccionesTemaConfig = {
  aprobar: { show: true, disabled: false },
  rechazar: { show: true, disabled: false },
  observar: { show: true, disabled: false },
  eliminar: { show: true, disabled: false },
};


const defaultAccionesSolicitudTemaConfig: AccionesSolicitudConfig = {
  aprobar: { show: true, disabled: false },
  rechazar: { show: true, disabled: false }
};

const tooltipsInscripcionTema: Record<AccionKeyInscripcionTema, string> = {
  observar:
    "Para observar el tema debe crear una solicitud de cambio de título o resumen.",
  aprobar:
    "Aprueba la solicitud y el tema será registrado. No debe haber solicitudes de cambios pendientes.",
  rechazar:
    "Rechaza la solicitud. No debe haber otras solicitudes pendientes.",
  eliminar:
    "Desactiva el tema, se libera al asesor y a los tesistas. No se envían solicitudes de cambios.",
};

const tooltipsSolicitudTema: Record<AccionKeySolicitudTema, string> = {
  aprobar:
    "Aprueba la solicitud y el cambio en el tema será efectuado.",
  rechazar:
    "Rechaza la solicitud e indica el motivo de rechazo de la solicitud.",
  
};

export const AccionesDetalleSoliTema: React.FC<
  AccionesDetalleSoliTemaProps
> = ({
  dialogAbierto,
  setDialogAbierto,
  handleAccionSolicitudInscripcion,
  handleAccionSolicitudCambio,
  comentario,
  setComentario,
  errorComentario,
  setErrorComentario,
  tipoSolicitud,
  setTipoSolicitud,
  errorTipoSolicitud,
  setErrorTipoSolicitud,
  accionesConfig = defaultAccionesTemaConfig,
  accionesAprobarSolicitudConfig = defaultAccionesSolicitudTemaConfig,
  loading,
  
}) => {  
  const configAccionesTema = { ...defaultAccionesTemaConfig, ...accionesConfig };
  const configAccionesSolicitud = { ...defaultAccionesSolicitudTemaConfig, ...accionesAprobarSolicitudConfig };

  useEffect(()=>{
    setComentario("");
    setTipoSolicitud("no-enviar" as TypeSolicitud);
    setErrorComentario("");
    setErrorTipoSolicitud("");
  }, [setComentario, setTipoSolicitud, setErrorComentario, setErrorTipoSolicitud]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Acciones Disponibles</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <TooltipProvider>
          {/* Observar solicitud de inscripcion de tema*/}
          {configAccionesTema.observar.show &&
            (
            <Dialog
              open={dialogAbierto === "observar"}
              onOpenChange={(o) => setDialogAbierto(o ? "observar" : "")}
            >
              {configAccionesTema.observar.show &&
                <div className="flex items-center gap-2">
                  <DialogTrigger asChild>
                    <Button
                      className="flex-1 bg-yellow-600 hover:bg-yellow-700"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Observar Tema
                    </Button>
                  </DialogTrigger>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span
                        tabIndex={-1}
                        className="inline-flex items-center justify-center rounded-md p-1"
                      >
                        <Info className="w-4 h-4 text-muted-foreground" />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>{tooltipsInscripcionTema.observar}</TooltipContent>
                  </Tooltip>
                </div>
              }
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Confirmar Observación</DialogTitle>
                  <DialogDescription>
                    Ingrese el tipo de observación y un comentario para el tema de tesis
                  </DialogDescription>
                </DialogHeader>
                {/* Observacion realizada, esto implica el tipo de observacion y el comentario */}
                <ComentariosDetalleSolicitudTema
                  tipoSolicitud={tipoSolicitud}
                  setTipoSolicitud={setTipoSolicitud}
                  comentario={comentario}
                  setComentario={setComentario}
                  errorComentario={errorComentario}
                  errorTipoSolicitud={errorTipoSolicitud}
                  comentarioOpcional={tipoSolicitud === "no-enviar"}
                />
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setDialogAbierto("")}
                    disabled={loading}
                  >
                    Cancelar
                  </Button>
                  <Button
                    onClick={() => handleAccionSolicitudInscripcion("Observada")}
                    disabled={loading || comentario.length === 0 || (tipoSolicitud !== "titulo" && tipoSolicitud !== "resumen")}
                  >
                    Confirmar
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}

          {/* Aprobar solicitud de inscripcion de tema*/}
          {configAccionesTema.aprobar.show && (
            <Dialog
              open={dialogAbierto === "aprobar"}
              onOpenChange={(o) => setDialogAbierto(o ? "aprobar" : "")}
            >
              <div className="flex items-center gap-2">
                <DialogTrigger asChild>
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700"
                    disabled={configAccionesTema.aprobar.disabled}
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Aprobar Tema
                  </Button>
                </DialogTrigger>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span
                      tabIndex={-1}
                      className="inline-flex items-center justify-center rounded-md p-1"
                    >
                      <Info className="w-4 h-4 text-muted-foreground" />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>{tooltipsInscripcionTema.aprobar}</TooltipContent>
                </Tooltip>
              </div>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Confirmar Aprobación</DialogTitle>
                  <DialogDescription>
                    ¿Seguro de aprobar esta solicitud?
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setDialogAbierto("")}
                    disabled={loading}
                  >
                    Cancelar
                  </Button>
                  <Button
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => handleAccionSolicitudInscripcion("Aprobada")}
                    disabled={loading}
                  >
                    Confirmar
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}

          {/* Rechazar solicitud de inscripcion de tema*/}
          {configAccionesTema.rechazar.show && (
            <Dialog
              open={dialogAbierto === "rechazar"}
              onOpenChange={(o) => setDialogAbierto(o ? "rechazar" : "")}
            >
              <div className="flex items-center gap-2">
                <DialogTrigger asChild>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    disabled={configAccionesTema.rechazar.disabled}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Rechazar Tema
                  </Button>
                </DialogTrigger>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span
                      tabIndex={-1}
                      className="inline-flex items-center justify-center rounded-md p-1"
                    >
                      <Info className="w-4 h-4 text-muted-foreground" />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>{tooltipsInscripcionTema.rechazar}</TooltipContent>
                </Tooltip>
              </div>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Confirmar Rechazo</DialogTitle>
                  <DialogDescription>
                    Ingrese el motivo de rechazo de la solicitud
                  </DialogDescription>
                </DialogHeader>
                {/* Comentario para el rechazo de solicitud */}
                <ComentariosDetalleRechazoSolicitud
                  comentario={comentario}
                  setComentario={setComentario}
                  errorComentario={errorComentario}
                  comentarioOpcional={tipoSolicitud === "no-enviar"}
                />
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setDialogAbierto("")}
                    disabled={loading}
                  >
                    Cancelar
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => handleAccionSolicitudInscripcion("Rechazada")}
                    disabled={loading}
                  >
                    Confirmar
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}

          {/* Aprobar solicitud de cambio de tema*/}
          {configAccionesSolicitud.aprobar.show && (
            <Dialog
              open={dialogAbierto === "aprobar"}
              onOpenChange={(o) => setDialogAbierto(o ? "aprobar" : "")}
            >
              <div className="flex items-center gap-2">
                <DialogTrigger asChild>
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700"
                    disabled={configAccionesSolicitud.aprobar.disabled}
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Aprobar Solicitud
                  </Button>
                </DialogTrigger>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span
                      tabIndex={-1}
                      className="inline-flex items-center justify-center rounded-md p-1"
                    >
                      <Info className="w-4 h-4 text-muted-foreground" />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>{tooltipsSolicitudTema.aprobar}</TooltipContent>
                </Tooltip>
              </div>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Confirmar Aprobación</DialogTitle>
                  <DialogDescription>
                    ¿Seguro de aprobar esta solicitud?
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setDialogAbierto("")}
                    disabled={loading}
                  >
                    Cancelar
                  </Button>
                  <Button
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => handleAccionSolicitudCambio("Aprobada")}
                    disabled={loading}
                  >
                    Confirmar
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}

          {/* Rechazar solicitud de cambio de tema*/}
          {configAccionesSolicitud.rechazar.show && (
            <Dialog
              open={dialogAbierto === "rechazar"}
              onOpenChange={(o) => setDialogAbierto(o ? "rechazar" : "")}
            >
              <div className="flex items-center gap-2">
                <DialogTrigger asChild>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    disabled={configAccionesSolicitud.rechazar.disabled}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Rechazar Solicitud
                  </Button>
                </DialogTrigger>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span
                      tabIndex={-1}
                      className="inline-flex items-center justify-center rounded-md p-1"
                    >
                      <Info className="w-4 h-4 text-muted-foreground" />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>{tooltipsSolicitudTema.rechazar}</TooltipContent>
                </Tooltip>
              </div>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Confirmar Rechazo</DialogTitle>
                  <DialogDescription>
                    ¿Seguro de rechazar esta solicitud?
                  </DialogDescription>
                </DialogHeader>
                {/* Comentario para el rechazo de solicitud */}
                <ComentariosDetalleRechazoSolicitud
                  comentario={comentario}
                  setComentario={setComentario}
                  errorComentario={errorComentario}
                  comentarioOpcional={tipoSolicitud === "no-enviar"}
                />
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setDialogAbierto("")}
                    disabled={loading}
                  >
                    Cancelar
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => handleAccionSolicitudCambio("Rechazada")}
                    disabled={loading}
                  >
                    Confirmar
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )
          }
        </TooltipProvider>
      </CardContent>
    </Card>
  );
};

