"use client";

import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import React from "react";
import { Tema } from "../types/temas/entidades";

import { TemasDetalleExposiciones } from "@/features/jurado/components/temas-detalle-exposiciones";
import { DetalleTema } from "../components/asesor/detalle-tema-card";
import HistorialTemaCard from "../components/asesor/historial-tema-card";
import { EstadoTemaNombre } from "../types/temas/enums";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle, X } from "lucide-react";
import { toast } from "sonner";
import { 
  solicitarPostulacionJurado,
  verificarLimiteJuradosPorTema,
  verificarLimiteProyectosPorJurado,
  type VerificarLimiteJuradosResponse,
  type VerificarLimiteProyectosJuradoResponse
} from "@/features/temas/services/jurado-postulaciones";
import { buscarUsuarioPorToken } from "@/features/temas/types/propuestas/data";

import { AxiosError } from "axios"; 


interface DetalleTemasJuryPageProps {
  tema: Tema | null;
  setTema: React.Dispatch<React.SetStateAction<Tema | null>>;
  loading: boolean;
}


const DetalleTemasJuryPage: React.FC<
  DetalleTemasJuryPageProps
> = ({ tema, setTema, loading }) => {
  const [isPostulationDialogOpen, setIsPostulationDialogOpen] =
    React.useState(false);
  const [postulationReason, setPostulationReason] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [userId, setUserId] = React.useState<number | null>(null);
  
  // Estado para verificación de límite de jurados por tema
  const [limiteJurados, setLimiteJurados] = React.useState<VerificarLimiteJuradosResponse | null>(null);
  const [loadingLimiteJurados, setLoadingLimiteJurados] = React.useState(true);
  
  // Estado para verificación de límite de proyectos por jurado
  const [limiteProyectosJurado, setLimiteProyectosJurado] = React.useState<VerificarLimiteProyectosJuradoResponse | null>(null);
  const [loadingLimiteProyectosJurado, setLoadingLimiteProyectosJurado] = React.useState(true);

  // Obtener el userId del usuario loggeado
  React.useEffect(() => {
    const obtenerUsuario = async () => {
      try {
        const usuario = await buscarUsuarioPorToken();
        setUserId(usuario.id);
      } catch (error) {
        console.error("Error al obtener usuario loggeado:", error);
        toast.error("No se pudo obtener la información del usuario.");
      }
    };
    obtenerUsuario();
  }, []);

  // Verificar límite de jurados del tema al montar el componente
  React.useEffect(() => {
    const fetchLimiteJurados = async () => {
      if (!tema) {
        setLoadingLimiteJurados(false);
        return;
      }
      
      try {
        setLoadingLimiteJurados(true);
        const resultado = await verificarLimiteJuradosPorTema(tema.id);
        setLimiteJurados(resultado);
      } catch (error) {
        console.error("Error al verificar límite de jurados:", error);
        // En caso de error, permitir la postulación (fail-open)
        setLimiteJurados({
          puedePostular: true,
          cantidadJuradosActuales: 0,
          limiteMaximoJurados: 5,
          mensaje: "No se pudo verificar el límite de jurados"
        });
      } finally {
        setLoadingLimiteJurados(false);
      }
    };
    fetchLimiteJurados();
  }, [tema]);

  // Verificar límite de proyectos del jurado al montar el componente
  React.useEffect(() => {
    const fetchLimiteProyectosJurado = async () => {
      try {
        setLoadingLimiteProyectosJurado(true);
        const resultado = await verificarLimiteProyectosPorJurado();
        setLimiteProyectosJurado(resultado);
      } catch (error) {
        console.error("Error al verificar límite de proyectos por jurado:", error);
        // En caso de error, permitir la postulación (fail-open)
        setLimiteProyectosJurado({
          puedePostular: true,
          mensaje: "No se pudo verificar el límite de proyectos"
        });
      } finally {
        setLoadingLimiteProyectosJurado(false);
      }
    };
    fetchLimiteProyectosJurado();
  }, []);

  const handleDialogOpenChange = React.useCallback((open: boolean) => {
    setIsPostulationDialogOpen(open);
    if (!open) {
      setPostulationReason("");
      setIsSubmitting(false);
    }
  }, []);

  const handleSubmitPostulation = React.useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      if (!tema) {
        toast.error("No hay un tema seleccionado para postular.");
        return;
      }

      if (!userId) {
        toast.error("No se pudo obtener la información del usuario.");
        return;
      }

      const comentario = postulationReason.trim();

      if (!comentario) {
        toast.error("Debes ingresar la razón de postulación.");
        return;
      }

      try {
        setIsSubmitting(true);
        await solicitarPostulacionJurado({
          temaId: tema.id,
          comentario,
          userId: userId as number, // Ya validado arriba
        });
        toast.success("Solicitud enviada correctamente.");
        handleDialogOpenChange(false);
      } catch (error) {
        console.error("Error al solicitar la postulación como jurado:", error);
        if (error instanceof AxiosError && error.response?.status === 409) {
          toast.error("Ya se ha enviado una solicitud"); // ← Mensaje específico
        } else {
          toast.error("No se pudo enviar la solicitud. Inténtalo nuevamente.");
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [handleDialogOpenChange, postulationReason, tema, userId],
  );

  return (
    <div className="space-y-8 mt-4">
      <div>
        <h1 className="text-3xl font-bold text-[#042354]">Detalles del tema</h1>
      </div>

          <Card>
            <CardContent>
              {tema ? (
                <DetalleTema tema={tema} />
              ) : (
                <p className="text-sm text-muted-foreground">
                  No hay tema seleccionado.
                </p>
              )}
            </CardContent>
            <CardFooter className="pt-0 flex-col items-start gap-2">
              {/* Mensaje de advertencia si el jurado alcanzó su límite de proyectos */}
              {limiteProyectosJurado && !limiteProyectosJurado.puedePostular && (
                <div className="w-full flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
                  <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 text-sm">
                    <p className="font-semibold text-red-900">No puedes postular a más proyectos</p>
                    <p className="text-red-700">
                      Usted no puede participar en más proyectos como jurado
                    </p>
                  </div>
                </div>
              )}
              
              {/* Solo mostrar estos elementos si el jurado puede postular en general */}
              {limiteProyectosJurado?.puedePostular && (
                <>
                  {/* Mensaje de advertencia si el límite de jurados está alcanzado */}
                  {limiteJurados && !limiteJurados.puedePostular && (
                    <div className="w-full flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-md">
                      <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                      <div className="flex-1 text-sm">
                        <p className="font-semibold text-amber-900">No se puede postular como jurado</p>
                        <p className="text-amber-700">
                          Este tema ya tiene el máximo de jurados permitidos
                        </p>
                      </div>
                    </div>
                  )}
                  
                  {/* Contador de jurados */}
                  {limiteJurados && !loadingLimiteJurados && (
                    <div className="w-full flex justify-end">
                      <p className="text-base text-gray-500 font-normal">
                        {limiteJurados.cantidadJuradosActuales}/{limiteJurados.limiteMaximoJurados} jurados
                      </p>
                    </div>
                  )}
                  
                  <Button
                    className="ml-auto"
                    aria-label="Postular como Jurado"
                    disabled={
                      !tema || 
                      loading || 
                      !userId || 
                      loadingLimiteJurados || 
                      loadingLimiteProyectosJurado ||
                      !(limiteJurados?.puedePostular ?? true)
                    }
                    onClick={() => setIsPostulationDialogOpen(true)}
                    type="button"
                    title={
                      limiteJurados && !limiteJurados.puedePostular
                        ? `Este tema ya tiene el máximo de jurados: ${limiteJurados.cantidadJuradosActuales}/${limiteJurados.limiteMaximoJurados}`
                        : loadingLimiteJurados || loadingLimiteProyectosJurado
                        ? "Verificando disponibilidad..."
                        : "Postular como Jurado"
                    }
                  >
                    {(loadingLimiteJurados || loadingLimiteProyectosJurado) ? "Verificando..." : "Postular como Jurado"}
                  </Button>
                </>
              )}
            </CardFooter>
          </Card>
          <Dialog open={isPostulationDialogOpen} onOpenChange={handleDialogOpenChange}>
            <DialogContent
              onInteractOutside={(event) => event.preventDefault()}
              onEscapeKeyDown={(event) => event.preventDefault()}
            >
              <form className="space-y-6" onSubmit={handleSubmitPostulation}>
                <div className="flex items-start justify-between gap-4">
                  <DialogHeader className="space-y-2">
                    <DialogTitle>
                      Postulación como miembro de Jurado
                    </DialogTitle>
                    {tema ? (
                      <DialogDescription>{tema.titulo}</DialogDescription>
                    ) : null}
                  </DialogHeader>
                </div>
                <Textarea
                  placeholder="Razón de postulación"
                  className="min-h-40"
                  value={postulationReason}
                  onChange={(event) => setPostulationReason(event.target.value)}
                  disabled={isSubmitting}
                />
                <DialogFooter>
                  <Button
                    type="submit"
                    disabled={
                      isSubmitting || postulationReason.trim().length === 0
                    }
                  >
                    {isSubmitting ? "Enviando..." : "Solicitar"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
    </div>
  );
};

export default DetalleTemasJuryPage;