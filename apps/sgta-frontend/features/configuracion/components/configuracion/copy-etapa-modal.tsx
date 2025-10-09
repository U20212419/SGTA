"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Copy } from "lucide-react";
import type React from "react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ciclosService, etapaFormativaCicloService } from "../../services/etapa-formativa-ciclo";
import { EtapaFormativaCoordinador, etapasFormativasService } from "../../services/etapas-formativas";
import { Ciclo, EtapaFormativaCiclo } from "../../types/etapa-formativa-ciclo";
interface CopiarEtapaModalProps {
  etapa: EtapaFormativaCiclo;
  onSuccess?: () => void;
}

export function CopiarEtapaModal({ etapa, onSuccess }: CopiarEtapaModalProps) {
  const [open, setOpen] = useState(false);
  const [etapasFormativas, setEtapasFormativas] = useState<EtapaFormativaCoordinador[]>([]);
  const [ciclos, setCiclos] = useState<Ciclo[]>([]);
  const [selectedEtapa, setSelectedEtapa] = useState<string>("");
  const [selectedCiclo, setSelectedCiclo] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [etapasResponse, ciclosResponse] = await Promise.all([
          etapasFormativasService.getActivasByCoordinador(),

          ciclosService.getAll()
        ]);
        setEtapasFormativas(etapasResponse);
        setCiclos(ciclosResponse);
      } catch (error) {
        console.error("Error al cargar los datos:", error);
        toast.error("Error al cargar los datos");
      }
    };

    if (open) {
      fetchData();
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedEtapa || !selectedCiclo) {
      toast.error("Por favor seleccione una etapa formativa y un ciclo");
      return;
    }

    setIsSubmitting(true);
    try {
      await etapaFormativaCicloService.copyConfiguration({
        etapaFormativaId: parseInt(selectedEtapa),
        cicloId: parseInt(selectedCiclo),
        activo: true,
      }, etapa.id);
      
      toast.success("Etapa creada exitosamente");
      setOpen(false);
      onSuccess?.();
    } catch (error) {
      console.error("Error al crear la etapa:", error);
      toast.error(error instanceof Error ? error.message : "Error al crear la etapa");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon">
          <Copy size={16} />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Clonar Etapa</DialogTitle>
          <DialogDescription>
            Agregue una nueva etapa al proyecto de fin de carrera con la misma configuración de la etapa seleccionada.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          
            <Separator/>
          <div className="grid gap-4 py-4">
            <b>Origen </b>
            <div className="grid gap-2">
              <Label htmlFor="etapaFormativa">Etapa Formativa</Label>
              <Select value={etapa.etapaFormativaId?.toString() ?? ""} disabled>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione una etapa formativa" />
                </SelectTrigger>
                <SelectContent>
                  {etapasFormativas.map((etapa) => (
                    <SelectItem key={etapa.id} value={etapa.id.toString()}>
                      {etapa.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ciclo">Ciclo</Label>
              <Select value={etapa.cicloId?.toString() ?? ""} disabled>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione un ciclo" />
                </SelectTrigger>
                <SelectContent>
                  {ciclos.map((ciclo) => (
                    <SelectItem key={ciclo.id} value={ciclo.id.toString()}>
                      {ciclo.anio} - {ciclo.semestre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Separator/>
            <b>Destino</b>
            <div className="grid gap-2">
              <Label htmlFor="etapaFormativa">Etapa Formativa</Label>
              <Select value={selectedEtapa} onValueChange={setSelectedEtapa}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione una etapa formativa" />
                </SelectTrigger>
                <SelectContent>
                  {etapasFormativas.map((etapa) => (
                    <SelectItem key={etapa.id} value={etapa.id.toString()}>
                      {etapa.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ciclo">Ciclo</Label>
              <Select value={selectedCiclo} onValueChange={setSelectedCiclo}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione un ciclo" />
                </SelectTrigger>
                <SelectContent>
                  {ciclos.map((ciclo) => (
                    <SelectItem key={ciclo.id} value={ciclo.id.toString()}>
                      {ciclo.anio} - {ciclo.semestre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Separator/>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Clonando..." : "Clonar Etapa"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
