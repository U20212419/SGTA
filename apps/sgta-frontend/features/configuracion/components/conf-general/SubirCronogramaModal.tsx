"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Upload, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { cronogramaService } from "../../services/cronograma-service";

interface SubirCronogramaModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  etapaFormativaXCicloId: number;
  etapaFormativaNombre: string;
  ciclo: string;
}

export default function SubirCronogramaModal({
  open,
  onClose,
  onSuccess,
  etapaFormativaXCicloId,
  etapaFormativaNombre,
  ciclo,
}: SubirCronogramaModalProps) {
  const [titulo, setTitulo] = useState(``);
  const [descripcion, setDescripcion] = useState("");
  const [archivo, setArchivo] = useState<File | null>(null);
  const [subiendo, setSubiendo] = useState(false);

  const handleArchivoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar que sea PDF
    if (file.type !== "application/pdf") {
      toast.error("Solo se permiten archivos PDF");
      return;
    }

    // Validar tamaño (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("El archivo no puede superar los 10MB");
      return;
    }

    setArchivo(file);
  };

  const handleRemoverArchivo = () => {
    setArchivo(null);
  };

  const handleSubir = async () => {
    if (!archivo) {
      toast.error("Debes seleccionar un archivo PDF");
      return;
    }

    if (!titulo.trim()) {
      toast.error("El título es requerido");
      return;
    }

    setSubiendo(true);
    try {
      await cronogramaService.subirCronograma(
        etapaFormativaXCicloId,
        titulo,
        descripcion || undefined,
        archivo
      );

      onSuccess();
      handleCerrar();
    } catch (error: any) {
      console.error("Error al subir cronograma:", error);
      const errorMessage = typeof error.response?.data === 'string'
        ? error.response.data
        : error.response?.data?.message || error.message || "Error al subir cronograma";
      toast.error(errorMessage);
    } finally {
      setSubiendo(false);
    }
  };

  const handleCerrar = () => {
    setTitulo(``);
    setDescripcion("");
    setArchivo(null);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleCerrar}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Subir Cronograma</DialogTitle>
          <DialogDescription>
            Sube un archivo PDF con el cronograma del curso
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Título */}
          <div className="space-y-2">
            <Label htmlFor="titulo">Título *</Label>
            <Input
              id="titulo"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej: Cronograma Tesis 1 - 2025-I"
            />
          </div>

          {/* Descripción */}
          <div className="space-y-2">
            <Label htmlFor="descripcion">Descripción (opcional)</Label>
            <Textarea
              id="descripcion"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Agrega una descripción del cronograma..."
              rows={3}
            />
          </div>

          {/* Upload de archivo */}
          <div className="space-y-2">
            <Label>Archivo PDF *</Label>
            {!archivo ? (
              <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleArchivoChange}
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer flex flex-col items-center gap-2"
                >
                  <FileText className="h-12 w-12 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">
                      Click para seleccionar archivo PDF
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Tamaño máximo: 10MB
                    </p>
                  </div>
                </label>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <span className="text-sm font-medium">{archivo.name}</span>
                    <span className="text-xs text-muted-foreground">
                      ({(archivo.size / 1024 / 1024).toFixed(2)} MB)
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoverArchivo}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCerrar} disabled={subiendo}>
            Cancelar
          </Button>
          <Button onClick={handleSubir} disabled={subiendo || !archivo}>
            {subiendo ? (
              "Subiendo..."
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Subir Cronograma
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
