"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cronogramaService } from "../../services/cronograma-service";
import { Cronograma } from "../../types/cronograma";
import { Download, Loader2, ExternalLink } from "lucide-react";

interface VisualizarCronogramaModalProps {
  open: boolean;
  onClose: () => void;
  cronograma: Cronograma;
}

export default function VisualizarCronogramaModal({
  open,
  onClose,
  cronograma,
}: VisualizarCronogramaModalProps) {
  const [urlArchivo, setUrlArchivo] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (open && cronograma) {
      cargarArchivo();
    }
  }, [open, cronograma]);

  const cargarArchivo = async () => {
    setCargando(true);
    try {
      const url = await cronogramaService.obtenerUrlCloudFront(cronograma.rutaArchivo);
      setUrlArchivo(url);
    } catch (error: any) {
      console.error("Error al cargar archivo:", error);
    } finally {
      setCargando(false);
    }
  };

  const handleDescargar = () => {
    if (!urlArchivo) return;
    window.open(urlArchivo, '_blank');
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>{cronograma.titulo}</DialogTitle>
          <DialogDescription>
            {cronograma.descripcion || `Versión ${cronograma.version}`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {cargando ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : urlArchivo ? (
            <>
              <div className="flex gap-2">
                <Button
                  onClick={handleDescargar}
                  className="w-full"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Abrir PDF en nueva pestaña
                </Button>
              </div>

              {/* Visor de PDF embebido */}
              <div className="border rounded-lg overflow-hidden" style={{ height: '600px' }}>
                <iframe
                  src={urlArchivo}
                  className="w-full h-full"
                  title={cronograma.titulo}
                />
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              No se pudo cargar el archivo
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
