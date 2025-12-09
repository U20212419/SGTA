import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { registrarComentarionComite } from "@/features/temas/types/solicitudes/data";
import { RequestRevission } from "@/features/temas/types/solicitudes/entities";
import { AvatarImage } from "@radix-ui/react-avatar";
import { ChevronLeft, ChevronRight, MessageSquare, Plus } from "lucide-react";
import React, { JSX, useEffect, useMemo, useState, useCallback } from "react";

interface Props {
  solicitudId: number;
  revissions: RequestRevission[];
  loadingRevissions: boolean;
  setUpdateRevissions: (value: boolean) => void;
  canRegisterComment: boolean;
}

export default function RevisionesComiteSolicitud({ solicitudId, revissions, loadingRevissions, setUpdateRevissions, canRegisterComment }: Readonly<Props>): JSX.Element {
  // Estados del modal y formulario
  const [modalAbierto, setModalAbierto] = useState<boolean>(false);
  const [nuevoComentario, setNuevoComentario] = useState<string>("");

  // Estados de filtros y paginación
  const [paginaActual, setPaginaActual] = useState<number>(1);
  const pageSize = 5;
  const maxCharacterLength = 1500;

  const caracteresRestantes = maxCharacterLength - nuevoComentario.length;

  // Memoizar cálculos de paginación
  const { totalPaginas, comentariosPaginados } = useMemo(() => {
    const total = Math.max(1, Math.ceil(revissions.length / pageSize));
    const indiceInicio = (paginaActual - 1) * pageSize;
    const indiceFin = indiceInicio + pageSize;
    const paginados = revissions.slice(indiceInicio, indiceFin);
    
    return {
      totalPaginas: total,
      comentariosPaginados: paginados
    };
  }, [revissions, paginaActual, pageSize]);

  // Funciones de paginación memoizadas
  const handlePaginaAnterior = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setPaginaActual((prev) => Math.max(1, prev - 1));
  }, []);

  const handlePaginaSiguiente = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setPaginaActual((prev) => Math.min(totalPaginas, prev + 1));
  }, [totalPaginas]);

  function resetFormulario() {
    setNuevoComentario("");
    setModalAbierto(false);
  }

  async function handleSubmitComentario() {
    const texto = nuevoComentario.trim();
    if (!texto) return;
    if (texto.length > maxCharacterLength) return;
    await registrarComentarionComite(solicitudId, texto);
    
    // Después de agregar, aseguramos que la página muestre el comentario recién agregado
    setPaginaActual(1);
    resetFormulario();
    setUpdateRevissions(true);
  }

  useEffect(() => {
    setNuevoComentario("");
  }, [modalAbierto]);

  const noContentLoadingMesaggeDisplay = loadingRevissions ? "Cargando revisiones..." : (comentariosPaginados.length === 0 ? "No se encontraron revisiones" : "");
  
  return (
    <div>
      <Card>
        <CardHeader>
          <div className="space-y-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <MessageSquare className="size-5 flex-shrink-0" />
                <CardTitle className="text-base">Revisiones del Comité</CardTitle>
              </div>
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <CardDescription>
                  {loadingRevissions ? "-" : revissions.length} {revissions.length === 1 ? "revisión" : "revisiones"}
                </CardDescription>

                {/* Trigger del modal */}
                {canRegisterComment && (
                  <Dialog open={modalAbierto} onOpenChange={setModalAbierto}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="whitespace-nowrap">
                        <Plus className="mr-2 size-4" />
                        Nueva Revisión
                      </Button>
                    </DialogTrigger>
                  <DialogContent className="max-w-[600px] w-full overflow-hidden">
                    <div className="w-full overflow-hidden [overflow-wrap:anywhere]">
                      <DialogHeader>
                        <DialogTitle>Registrar Nueva Revisión</DialogTitle>
                        <DialogDescription>
                          Agregue su comentario sobre esta solicitud (máximo {maxCharacterLength} caracteres)
                        </DialogDescription>
                      </DialogHeader>

                      <div className="space-y-4 py-4 w-full">
                        <div className="space-y-2">
                          <span className="text-sm font-medium">Comentario</span>
                          <Textarea
                            placeholder="El tema propuesto es interesante y relevante, pero sería recomendable acotar el alcance para enfocarse en un caso específico y definir con mayor claridad los objetivos de investigación"
                            value={nuevoComentario}
                            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                              setNuevoComentario(e.target.value)
                            }
                            className="min-h-[100px] max-h-[300px] w-full"
                            maxLength={maxCharacterLength}
                          />

                          <div className="flex justify-end text-xs text-muted-foreground">
                            <span>{nuevoComentario.length} / {maxCharacterLength}</span>
                          </div>
                        </div>
                      </div>

                      <DialogFooter>
                        <Button variant="outline" onClick={() => setModalAbierto(false)}>
                          Cancelar
                        </Button>
                        <Button
                          onClick={handleSubmitComentario}
                          disabled={!nuevoComentario.trim() || caracteresRestantes < 0}
                        >
                          Publicar
                        </Button>
                      </DialogFooter>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <Separator />

          {/* Lista de Comentarios */}
          <div className="space-y-4">
            {comentariosPaginados.length === 0 || loadingRevissions ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                {noContentLoadingMesaggeDisplay}
              </div>
            ) : (
              comentariosPaginados.map((comentario) => (
                <div
                  key={comentario.id}
                  className="rounded-lg border bg-card p-4 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    {/* Avatar */}
                    <Avatar className="h-10 w-10 flex-shrink-0">
                      <AvatarImage
                        src={comentario.photoUrl ?? undefined}
                        alt={comentario.name}
                      />
                      <AvatarFallback className="text-lg">
                        {comentario.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col min-w-0">
                      <p className="font-semibold text-sm break-words">
                        {comentario.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(comentario.registerDateTime).toLocaleString("es-ES", {
                          hour12: false,
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        }).replace(",", "")}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground break-words">
                    {comentario.comment}
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Paginación */}
          {totalPaginas > 1 && (
            <>
              <Separator />
              <div className="space-y-3">
                <div className="flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePaginaAnterior}
                    disabled={paginaActual === 1}
                    type="button"
                  >
                    <ChevronLeft className="size-4" />
                  </Button>

                  <span className="text-sm text-muted-foreground min-w-[80px] text-center">
                    {paginaActual} / {totalPaginas}
                  </span>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePaginaSiguiente}
                    disabled={paginaActual === totalPaginas}
                    type="button"
                  >
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}