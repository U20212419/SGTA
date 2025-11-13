import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { registrarComentarionComite } from "@/features/temas/types/solicitudes/data";
import { RequestRevission } from "@/features/temas/types/solicitudes/entities";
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

  const caracteresRestantes = 500 - nuevoComentario.length;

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
    if (texto.length > 500) return;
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
                          Agregue su comentario sobre esta solicitud (máximo 500 caracteres)
                        </DialogDescription>
                      </DialogHeader>

                      <div className="space-y-4 py-4 w-full">
                        <div className="space-y-2">
                          <span className="text-sm font-medium">Comentario</span>
                          <Textarea
                            placeholder="Escriba su comentario..."
                            value={nuevoComentario}
                            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                              setNuevoComentario(e.target.value)
                            }
                            className="min-h-[200px] max-h-[400px] w-full resize-none overflow-y-auto whitespace-pre-wrap [overflow-wrap:anywhere]"
                            maxLength={500}
                          />

                          <div className="flex justify-end text-xs text-muted-foreground">
                            <span>{nuevoComentario.length} / 500</span>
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
                  className="rounded-lg border bg-card p-4 space-y-3 [overflow-wrap:anywhere]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-10">
                        <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                        </AvatarFallback>
                      </Avatar>

                      <div className="[overflow-wrap:anywhere]">
                        <p className="font-semibold text-sm">{comentario.name}</p>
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
                  </div>

                  <p className="text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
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