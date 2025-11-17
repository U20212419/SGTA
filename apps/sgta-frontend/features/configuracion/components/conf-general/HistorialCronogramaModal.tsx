"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cronogramaService } from "../../services/cronograma-service";
import { Cronograma } from "../../types/cronograma";
import { Check, Eye } from "lucide-react";
import { toast } from "sonner";
import VisualizarCronogramaModal from "./VisualizarCronogramaModal";

interface HistorialCronogramaModalProps {
  open: boolean;
  onClose: () => void;
  etapaFormativaXCicloId: number;
  onSeleccionar: () => void;
}

export default function HistorialCronogramaModal({
  open,
  onClose,
  etapaFormativaXCicloId,
  onSeleccionar,
}: HistorialCronogramaModalProps) {
  const [historial, setHistorial] = useState<Cronograma[]>([]);
  const [cargando, setCargando] = useState(false);
  const [cronogramaSeleccionado, setCronogramaSeleccionado] = useState<Cronograma | null>(null);
  const [modalVisualizar, setModalVisualizar] = useState(false);

  useEffect(() => {
    if (open) {
      cargarHistorial();
    }
  }, [open, etapaFormativaXCicloId]);

  const cargarHistorial = async () => {
    setCargando(true);
    try {
      const data = await cronogramaService.listarHistorial(etapaFormativaXCicloId);
      setHistorial(data);
    } catch (error: any) {
      console.error("Error al cargar historial:", error);
      const errorMessage = typeof error.response?.data === 'string'
        ? error.response.data
        : error.response?.data?.message || error.message || "Error al cargar historial";
      toast.error(errorMessage);
    } finally {
      setCargando(false);
    }
  };

  const handleMarcarComoActual = async (cronogramaId: number) => {
    try {
      await cronogramaService.marcarComoActual(cronogramaId);
      toast.success("Cronograma marcado como actual");
      onSeleccionar();
      onClose();
    } catch (error: any) {
      console.error("Error al marcar cronograma:", error);
      const errorMessage = typeof error.response?.data === 'string'
        ? error.response.data
        : error.response?.data?.message || error.message || "Error al marcar cronograma como actual";
      toast.error(errorMessage);
    }
  };

  const handleVisualizar = (cronograma: Cronograma) => {
    setCronogramaSeleccionado(cronograma);
    setModalVisualizar(true);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Historial de Cronogramas</DialogTitle>
            <DialogDescription>
              Todas las versiones del cronograma para este curso
            </DialogDescription>
          </DialogHeader>

          <div className="overflow-auto max-h-[60vh]">
            {cargando ? (
              <div className="text-center py-8 text-muted-foreground">
                Cargando historial...
              </div>
            ) : historial.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No hay cronogramas en el historial
              </div>
            ) : (
              <div className="space-y-2">
                {historial.map((cronograma) => (
                  <div
                    key={cronograma.id}
                    className={`p-4 border rounded-lg ${
                      cronograma.esActual ? "bg-primary/5 border-primary" : "bg-muted/30"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{cronograma.titulo}</h4>
                          {cronograma.esActual && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-primary text-primary-foreground">
                              <Check className="h-3 w-3" />
                              Actual
                            </span>
                          )}
                        </div>
                        {cronograma.descripcion && (
                          <p className="text-sm text-muted-foreground">
                            {cronograma.descripcion}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          Versión {cronograma.version} •{" "}
                          {cronograma.usuarioCreadorNombre} •{" "}
                          {new Date(cronograma.fechaCreacion).toLocaleDateString(
                            "es-ES",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleVisualizar(cronograma)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Ver
                        </Button>
                        {!cronograma.esActual && cronograma.activo && (
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => handleMarcarComoActual(cronograma.id)}
                          >
                            Marcar como Actual
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {cronogramaSeleccionado && (
        <VisualizarCronogramaModal
          open={modalVisualizar}
          onClose={() => setModalVisualizar(false)}
          cronograma={cronogramaSeleccionado}
        />
      )}
    </>
  );
}
