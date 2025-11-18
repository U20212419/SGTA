"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FileImage, Upload, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { roadmapService } from "../../services/roadmap-service";

interface SubirRoadmapModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  etapaFormativaXCicloId: number;
  etapaFormativaNombre: string;
  ciclo: string;
}

export default function SubirRoadmapModal({
  open,
  onClose,
  onSuccess,
  etapaFormativaXCicloId,
  etapaFormativaNombre,
  ciclo,
}: SubirRoadmapModalProps) {
  const [titulo, setTitulo] = useState(``);
  const [descripcion, setDescripcion] = useState("");
  const [archivo, setArchivo] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [subiendo, setSubiendo] = useState(false);

  const handleArchivoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar que sea PNG
    if (file.type !== "image/png") {
      toast.error("Solo se permiten archivos PNG");
      return;
    }

    // Validar tamaño (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("El archivo no puede superar los 5MB");
      return;
    }

    setArchivo(file);

    // Generar preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoverArchivo = () => {
    setArchivo(null);
    setPreview(null);
  };

  const handleSubir = async () => {
    if (!archivo) {
      toast.error("Debes seleccionar un archivo PNG");
      return;
    }

    if (!titulo.trim()) {
      toast.error("El título es requerido");
      return;
    }

    setSubiendo(true);
    try {
      await roadmapService.subirRoadmap(
        etapaFormativaXCicloId,
        titulo,
        descripcion || undefined,
        archivo
      );

      onSuccess();
      handleCerrar();
    } catch (error: any) {
      console.error("Error al subir roadmap:", error);
      const errorMessage = typeof error.response?.data === 'string'
        ? error.response.data
        : error.response?.data?.message || error.message || "Error al subir roadmap";
      toast.error(errorMessage);
    } finally {
      setSubiendo(false);
    }
  };

  const handleCerrar = () => {
    setTitulo(`Roadmap ${etapaFormativaNombre} - ${ciclo}`);
    setDescripcion("");
    setArchivo(null);
    setPreview(null);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleCerrar}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Subir Roadmap</DialogTitle>
          <DialogDescription>
            Sube una imagen PNG con el roadmap del curso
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
              placeholder="Ej: Roadmap Tesis 1 - 2025-I"
            />
          </div>

          {/* Descripción */}
          <div className="space-y-2">
            <Label htmlFor="descripcion">Descripción (opcional)</Label>
            <Textarea
              id="descripcion"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Agrega una descripción del roadmap..."
              rows={3}
            />
          </div>

          {/* Upload de archivo */}
          <div className="space-y-2">
            <Label>Archivo PNG *</Label>
            {!archivo ? (
              <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                <input
                  type="file"
                  accept="image/png"
                  onChange={handleArchivoChange}
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer flex flex-col items-center gap-2"
                >
                  <FileImage className="h-12 w-12 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">
                      Click para seleccionar archivo PNG
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Tamaño máximo: 5MB
                    </p>
                  </div>
                </label>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2">
                    <FileImage className="h-5 w-5 text-primary" />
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

                {/* Preview */}
                {preview && (
                  <div className="border rounded-lg p-2 bg-muted/30">
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full h-auto rounded"
                    />
                  </div>
                )}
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
                Subir Roadmap
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
