"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { CicloVigencia } from "@/features/temas/types/solicitudes/entities";

interface CicloDropdownProps {
  readonly ciclos: CicloVigencia[];
  readonly selectedCicloId: number;
  readonly onCicloChange: (cicloId: number) => void;
  readonly isLoading: boolean;
}

export function CicloVigenciaDropdown({
  ciclos,
  selectedCicloId,
  onCicloChange,
  isLoading,
}: CicloDropdownProps) {
  const formatCicloLabel = (ciclo: CicloVigencia) => {
    const label = `${ciclo.anio}-${ciclo.semestre}`;
    return ciclo.esVigente ? `${label} (vigente)` : label;
  };

  const selectedCiclo = ciclos.find((c) => c.id === selectedCicloId);
  const displayValue = selectedCicloId === 0 
    ? "Todos los ciclos" 
    : selectedCiclo 
      ? formatCicloLabel(selectedCiclo)
      : "Seleccionar ciclo";

  return (
    <div className="flex items-center space-x-2">
      <Label htmlFor="ciclo-select" className="text-sm font-medium whitespace-nowrap">
        Ciclo:
      </Label>
      <Select
        value={selectedCicloId.toString()}
        onValueChange={(value) => onCicloChange(Number(value))}
        disabled={isLoading}
      >
        <SelectTrigger id="ciclo-select" className="w-[200px]">
          <SelectValue>
            {isLoading ? (
              <span className="flex items-center">
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Cargando ciclos...
              </span>
            ) : (
              displayValue
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="0">Todos los ciclos</SelectItem>
          {ciclos.length === 0 ? (
            <SelectItem value="-1" disabled>
              No hay ciclos disponibles
            </SelectItem>
          ) : (
            ciclos.map((ciclo) => (
              <SelectItem key={ciclo.id} value={ciclo.id.toString()}>
                {formatCicloLabel(ciclo)}
              </SelectItem>
            ))
          )}
        </SelectContent>
      </Select>
    </div>
  );
}