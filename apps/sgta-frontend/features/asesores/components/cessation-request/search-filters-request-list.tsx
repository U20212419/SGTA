"use client";
import React, { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CessationRequestFrontendStatusFilter } from "@/features/asesores/types/cessation-request";
import { useDebounce } from "@/features/asesores/hooks/use-debounce";
import { AreaTematica, SubAreaTematica } from "@/features/asesores/types/perfil/entidades";
import { CicloVigencia } from "@/features/temas/types/solicitudes/entities";
import { CicloVigenciaDropdown } from "@/features/comite/components/CicloVigenciaDropdown";

interface ISearchFilterParams {
  criterioBusqueda: string;
  onCriterioBusquedaChange: (value: string) => void;
  statusValue: CessationRequestFrontendStatusFilter;
  onStatusValueChange: (value: CessationRequestFrontendStatusFilter) => void;
  size: number;
  onSizeChange: (value: number) => void;
  areaConocimientoId: number;
  onAreaConocimientoIdChange: (value: number) => void;
  subareaConocimientoId: number;
  onSubareaConocimientoIdChange: (value: number) => void;
  cicloId: number;
  onCicloIdChange: (value: number) => void;
  areas: AreaTematica[];
  subAreas: SubAreaTematica[];
  ciclos: CicloVigencia[];
  filtersLoading: boolean;
  ciclosLoading: boolean;
}

const RequestSearchFilters: React.FC<ISearchFilterParams> = ({
  criterioBusqueda,
  onCriterioBusquedaChange,
  statusValue,
  onStatusValueChange,
  size,
  onSizeChange,
  areaConocimientoId,
  onAreaConocimientoIdChange,
  subareaConocimientoId,
  onSubareaConocimientoIdChange,
  cicloId,
  onCicloIdChange,
  areas,
  subAreas,
  ciclos,
  filtersLoading,
  ciclosLoading,
}) => {
  const [localTerm, setLocalTerm] = useState(criterioBusqueda);
  const debouncedTerm = useDebounce(localTerm, 1500);

  useEffect(() => {
    setLocalTerm(criterioBusqueda);
  }, [criterioBusqueda]);

  useEffect(() => {
    onCriterioBusquedaChange(debouncedTerm);
  }, [debouncedTerm, onCriterioBusquedaChange]);

  const validPattern = /^[A-Za-z0-9ÁÉÍÓÚáéíóúÑñ@. ]*$/;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    if (value.length > 50) value = value.slice(0, 50);
    if (validPattern.test(value)) setLocalTerm(value);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <Tabs
          value={statusValue}
          onValueChange={(key) => onStatusValueChange(key as CessationRequestFrontendStatusFilter)}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="pending">Pendientes</TabsTrigger>
            <TabsTrigger value="history">Historial</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-4">
          <CicloVigenciaDropdown
            ciclos={ciclos}
            selectedCicloId={cicloId}
            onCicloChange={onCicloIdChange}
            isLoading={ciclosLoading}
          />

          <div className="flex items-center gap-2">
            <Label htmlFor="items-per-page" className="text-sm font-medium whitespace-nowrap">
              Mostrar:
            </Label>
            <Select
              value={size.toString()}
              onValueChange={(value) => onSizeChange(Number(value))}
            >
              <SelectTrigger id="items-per-page" className="w-20">
                <SelectValue>
                  {size}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="area-filter" className="text-sm font-medium">
            Área Temática
          </Label>
          <Select
            value={areaConocimientoId.toString()}
            onValueChange={(value) => onAreaConocimientoIdChange(Number(value))}
            disabled={filtersLoading}
          >
            <SelectTrigger id="area-filter" className="w-full">
              <SelectValue placeholder="Todas las áreas" />
            </SelectTrigger>
            <SelectContent>
              {areas && areas.map((area) => (
                <SelectItem key={area.idArea} value={area.idArea.toString()}>
                  {area.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="subarea-filter" className="text-sm font-medium">
            Subárea temática
          </Label>
          <Select
            value={subareaConocimientoId.toString()}
            onValueChange={(value) => onSubareaConocimientoIdChange(Number(value))}
            disabled={filtersLoading}
          >
            <SelectTrigger id="subarea-filter" className="w-full">
              <SelectValue placeholder="Todas las subáreas" />
            </SelectTrigger>
            <SelectContent>
              {subAreas && subAreas.map((subarea) => (
                <SelectItem key={subarea.id} value={subarea.id.toString()}>
                  {subarea.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="search" className="text-sm font-medium">
            Búsqueda
          </Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              id="search"
              className="pl-10 w-full"
              placeholder="Buscar por título, tesis o solicitante..."
              value={localTerm}
              onChange={handleChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RequestSearchFilters;