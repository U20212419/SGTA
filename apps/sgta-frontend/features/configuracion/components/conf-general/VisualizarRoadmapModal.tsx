"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { roadmapService } from "../../services/roadmap-service";
import { Roadmap } from "../../types/roadmap";
import { Loader2 } from "lucide-react";

interface VisualizarRoadmapModalProps {
  open: boolean;
  onClose: () => void;
  roadmap: Roadmap;
}

export default function VisualizarRoadmapModal({
  open,
  onClose,
  roadmap,
}: VisualizarRoadmapModalProps) {
  const [urlImagen, setUrlImagen] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (open && roadmap) {
      cargarImagen();
    }
  }, [open, roadmap]);

  const cargarImagen = async () => {
    setCargando(true);
    try {
      const url = await roadmapService.obtenerUrlCloudFront(roadmap.rutaImagen);
      setUrlImagen(url);
    } catch (error: any) {
      console.error("Error al cargar imagen:", error);
      // No mostramos toast aquí porque ya hay un mensaje en el UI
    } finally {
      setCargando(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>{roadmap.titulo}</DialogTitle>
          <DialogDescription>
            {roadmap.descripcion || `Versión ${roadmap.version}`}
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-auto max-h-[70vh]">
          {cargando ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : urlImagen ? (
            <img
              src={urlImagen}
              alt={roadmap.titulo}
              className="w-full h-auto rounded-lg border"
            />
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              No se pudo cargar la imagen
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
