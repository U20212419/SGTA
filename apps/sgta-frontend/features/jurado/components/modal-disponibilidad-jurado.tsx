"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { listarDisponibilidadesPorJuradoId } from "../services/disponibilidad-service";
import { DisponibilidadJurado } from "../types/disponibilidad.types";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalDisponibilidadJuradoProps {
  open: boolean;
  onClose: () => void;
  juradoId: string | null;
  juradoNombre?: string;
  exposicionId: number | null;
}

const formatFecha = (value: string) => {
  if (!value) return "-";

  try {
    return format(parseISO(value), "dd 'de' MMMM 'de' yyyy", { locale: es });
  } catch (error) {
    return value;
  }
};

const formatHora = (value: string) => {
  if (!value) return "-";
  return value.length >= 5 ? value.slice(0, 5) : value;
};

const availabilityStateStyles: Record<string, string> = {
  TENTATIVA: "bg-amber-100 text-amber-800",
  CONFIRMADA: "bg-green-100 text-green-800",
  INVALIDA: "bg-red-100 text-red-800",
};

export function ModalDisponibilidadJurado({
  open,
  onClose,
  juradoId,
  juradoNombre,
  exposicionId
}: ModalDisponibilidadJuradoProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [disponibilidades, setDisponibilidades] = useState<
    DisponibilidadJurado[]
  >([]);

  useEffect(() => {
    const fetchDisponibilidades = async () => {
      if (!open || !juradoId) {
        return;
      }

      const juradoIdNumber = Number(juradoId);
      if (Number.isNaN(juradoIdNumber)) {
        return;
      }

      setIsLoading(true);
      setError(null);
      try {
        if (exposicionId == null) {
          return;
      }
        const data = await listarDisponibilidadesPorJuradoId(juradoIdNumber,exposicionId);
        setDisponibilidades(data);
      } catch (err) {
        console.error("Error al obtener disponibilidades del jurado:", err);
        setError("No se pudieron cargar las disponibilidades del jurado.");
        setDisponibilidades([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDisponibilidades();
  }, [open, juradoId]);

  const availabilityRows = useMemo(() => {
    return disponibilidades.map((item) => ({
      ...item,
      estadoLabel: item.estado ? item.estado.toUpperCase() : "",
    }));
  }, [disponibilidades]);

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            Disponibilidad del jurado
          </DialogTitle>
          <DialogDescription>
            {juradoNombre
              ? `Rangos registrados por ${juradoNombre}.`
              : "Rangos de disponibilidad registrados."}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : error ? (
          <div className="flex items-start gap-3 rounded-md border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 mt-0.5" />
            <p>{error}</p>
          </div>
        ) : availabilityRows.length === 0 ? (
          <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
            Este jurado aún no registra disponibilidades.
          </div>
        ) : (
          <ScrollArea className="max-h-80">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Hora inicio</TableHead>
                  <TableHead>Hora fin</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Observaciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {availabilityRows.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{formatFecha(item.fecha)}</TableCell>
                    <TableCell>{formatHora(item.horaInicio)}</TableCell>
                    <TableCell>{formatHora(item.horaFin)}</TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
                          availabilityStateStyles[item.estadoLabel] ||
                            "bg-slate-100 text-slate-800",
                        )}
                      >
                        {item.estadoLabel || "-"}
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      -
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        )}

        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}