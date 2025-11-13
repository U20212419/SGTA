"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Proyecto_M } from "@/features/temas/types/propuestas/entidades";
import { Clock, Loader2, Mail, MessageSquare, User } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import axiosInstance from "@/lib/axios/axios-instance";
import { toast } from "sonner";

// Interfaz para el historial
interface HistorialItem {
  auditoriaId: number;
  fechaAccion: string;
  comentarios: string;
  usuarioNombre: string;
}

// Props del componente
interface ContactoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (comentario: string) => void;
  propuesta: Proyecto_M | null;
  isLoading: boolean;
}

export function ContactoModal({
  isOpen,
  onClose,
  onSubmit,
  propuesta,
  isLoading,
}: ContactoModalProps) {
  const [comentario, setComentario] = useState("");
  const [historial, setHistorial] = useState<HistorialItem[]>([]);
  const [loadingHistorial, setLoadingHistorial] = useState(false);

  // Cargar historial cuando se abre el modal
  const cargarHistorial = useCallback(async () => {
    if (!propuesta?.id) return;
    
    setLoadingHistorial(true);
    try {
      const response = await axiosInstance.get(`/notifications/historial-correos/${propuesta.id}`);
      setHistorial(response.data);
    } catch (error) {
      console.error("Error al cargar historial de correos:", error);
      toast.error("No se pudo cargar el historial de correos.");
      setHistorial([]);
    } finally {
      setLoadingHistorial(false);
    }
  }, [propuesta?.id]);

  useEffect(() => {
    if (isOpen && propuesta?.id) {
      setComentario("");
      cargarHistorial();
    }
  }, [isOpen, propuesta?.id, cargarHistorial]);

  const handleSubmit = () => {
    if (!isLoading) {
      onSubmit(comentario);
      // Recargar historial después de enviar
      setTimeout(() => {
        cargarHistorial();
      }, 1000);
    }
  };

  if (!propuesta) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          {/* --- CAMBIO CLAVE AQUÍ: Añadimos un margen inferior (mb-2) al título --- */}
          <DialogTitle className="flex items-center gap-2 mb-2">
            <Mail className="h-5 w-5" />
            Contactar Estudiantes
          </DialogTitle>
          <DialogDescription>
            Envía un mensaje para los participantes de la propuesta:
            <br />
            <span className="font-semibold italic">{`"${propuesta.titulo}"`}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          {/* Sección de Destinatarios */}
          <div className="space-y-2">
            <h4 className="font-medium text-sm text-muted-foreground flex items-center gap-2">
                <User className="h-4 w-4" />
                Destinatarios
            </h4>
            <div className="max-h-24 overflow-y-auto space-y-1 pr-2">
                {propuesta.estudiantes && propuesta.estudiantes.length > 0 ? (
                    propuesta.estudiantes.map((estudiante) => (
                        <div key={estudiante.id} className="flex items-center gap-2 text-xs p-1.5 bg-gray-50 rounded">
                            <User className="h-4 w-4 text-gray-500" />
                            <div className="flex-grow">
                                <p className="font-medium text-gray-800">{`${estudiante.nombres} ${estudiante.primerApellido}`}</p>
                                <p className="text-gray-500">{estudiante.correoElectronico}</p>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="text-xs text-center text-gray-500">No se encontraron estudiantes asociados.</p>
                )}
            </div>
          </div>
          
          {/* Sección de Comentario */}
          <div className="space-y-2">
            <h4 className="font-medium text-sm text-muted-foreground flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                {"Comentario (Opcional)"}
            </h4>
            <Textarea
              id="comentario"
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder="Escribe tu consulta o comentario aquí..."
              rows={4}
            />
          </div>

          {/* Sección de Historial de Envíos */}
          <div className="space-y-3">
            <h4 className="font-medium text-sm text-muted-foreground flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Historial de Envíos
            </h4>
            <div className="max-h-32 overflow-y-auto space-y-2 pr-2">
                {loadingHistorial ? (
                    <div className="flex items-center justify-center p-3">
                        <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
                        <span className="ml-2 text-xs text-gray-500">Cargando historial...</span>
                    </div>
                ) : historial.length === 0 ? (
                    <p className="text-xs text-center text-gray-500 bg-gray-50 p-3 rounded-md">
                        No hay envíos anteriores para esta propuesta.
                    </p>
                ) : (
                    historial.map((item) => (
                        <div key={item.auditoriaId} className="text-xs border p-2 rounded-md bg-gray-50">
                            <div className="flex items-center justify-between mb-1">
                                <p className="font-semibold text-gray-700">
                                    {new Date(item.fechaAccion).toLocaleString("es-ES", {
                                        year: "numeric",
                                        month: "short",
                                        day: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit"
                                    })}
                                </p>
                                <span className="text-[10px] text-gray-500">{item.usuarioNombre}</span>
                            </div>
                            <p className="text-gray-600 italic">
                                {item.comentarios || "Sin comentario adicional"}
                            </p>
                        </div>
                    ))
                )}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? "Enviando..." : "Enviar Correo"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}