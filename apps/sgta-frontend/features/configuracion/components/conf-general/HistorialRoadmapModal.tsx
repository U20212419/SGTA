"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { roadmapService } from "../../services/roadmap-service";
import { Roadmap } from "../../types/roadmap";
import { Check, Eye } from "lucide-react";
import { toast } from "sonner";
import VisualizarRoadmapModal from "./VisualizarRoadmapModal";

interface HistorialRoadmapModalProps {
  open: boolean;
  onClose: () => void;
  etapaFormativaXCicloId: number;
  onSeleccionar: () => void;
}

export default function HistorialRoadmapModal({
  open,
  onClose,
  etapaFormativaXCicloId,
  onSeleccionar,
}: HistorialRoadmapModalProps) {
  const [historial, setHistorial] = useState<Roadmap[]>([]);
  const [cargando, setCargando] = useState(false);
  const [roadmapSeleccionado, setRoadmapSeleccionado] = useState<Roadmap | null>(null);
  const [modalVisualizar, setModalVisualizar] = useState(false);

  useEffect(() => {
    if (open) {
      cargarHistorial();
    }
  }, [open, etapaFormativaXCicloId]);

  const cargarHistorial = async () => {
    setCargando(true);
    try {
      const data = await roadmapService.listarHistorial(etapaFormativaXCicloId);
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

  const handleMarcarComoActual = async (roadmapId: number) => {
    try {
      await roadmapService.marcarComoActual(roadmapId);
      toast.success("Roadmap marcado como actual");
      onSeleccionar();
      onClose();
    } catch (error: any) {
      console.error("Error al marcar roadmap:", error);
      const errorMessage = typeof error.response?.data === 'string'
        ? error.response.data
        : error.response?.data?.message || error.message || "Error al marcar roadmap como actual";
      toast.error(errorMessage);
    }
  };

  const handleVisualizar = (roadmap: Roadmap) => {
    setRoadmapSeleccionado(roadmap);
    setModalVisualizar(true);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Historial de Roadmaps</DialogTitle>
            <DialogDescription>
              Todas las versiones del roadmap para este curso
            </DialogDescription>
          </DialogHeader>

          <div className="overflow-auto max-h-[60vh]">
            {cargando ? (
              <div className="text-center py-8 text-muted-foreground">
                Cargando historial...
              </div>
            ) : historial.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No hay roadmaps en el historial
              </div>
            ) : (
              <div className="space-y-2">
                {historial.map((roadmap) => (
                  <div
                    key={roadmap.id}
                    className={`p-4 border rounded-lg ${
                      roadmap.esActual ? "bg-primary/5 border-primary" : "bg-muted/30"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{roadmap.titulo}</h4>
                          {roadmap.esActual && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-primary text-primary-foreground">
                              <Check className="h-3 w-3" />
                              Actual
                            </span>
                          )}
                        </div>
                        {roadmap.descripcion && (
                          <p className="text-sm text-muted-foreground">
                            {roadmap.descripcion}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          Versión {roadmap.version} •{" "}
                          {roadmap.usuarioCreadorNombre} •{" "}
                          {new Date(roadmap.fechaCreacion).toLocaleDateString(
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
                          onClick={() => handleVisualizar(roadmap)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Ver
                        </Button>
                        {!roadmap.esActual && roadmap.activo && (
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => handleMarcarComoActual(roadmap.id)}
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

      {roadmapSeleccionado && (
        <VisualizarRoadmapModal
          open={modalVisualizar}
          onClose={() => setModalVisualizar(false)}
          roadmap={roadmapSeleccionado}
        />
      )}
    </>
  );
}
