"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { SolicitudesTableGeneral } from "../../temas/components/coordinador/table-solicitudes-general";
import {
  SolicitudGeneral,
  SolicitudState,
} from "../../temas/types/solicitudes/entities";
import { fetchTodasSolicitudesPendientes } from "@/features/temas/types/solicitudes/data";

const viewTexts = {
  searchbar: {
    placeholder: "Buscar por nombre de solicitud ...",
  },
};

const stateTexts = {
  PENDIENTE: {
    title: "Solicitudes Pendientes",
    description: "Solicitudes de cambio en tema que requieren aprobación",
    label: "Pendientes",
  },
  ACEPTADA: {
    title: "Aceptados",
    description: "Solicitudes de cambios en tema que fueron aprobadas",
    label: "Aceptados",
  },
  RECHAZADA: {
    title: "Solicitudes rechazadas",
    description: "Solicitudes de cambios en tema que fueron rechazadas",
    label: "Rechazados",
  },
  
};

type RolSolicitud = "coordinador" | "comite";
interface SolicitudesPendientesProps {
  readonly roleName: RolSolicitud;
}

export default function SolicitudesCambioTemas({
  
  roleName,
}: SolicitudesPendientesProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [solicitudesGenerales, setSolicitudesGenerales] = useState<SolicitudGeneral[]>([]);
  // General Solicitudes
  const [state, setState] = useState<SolicitudState>("PENDIENTE");

  useEffect(() => {
    async function fetchSolicitudesGenerales(
        offset: number = 0,
        limit: number = 100,
      ) {
        try {
          setLoading(true);
          const data = await fetchTodasSolicitudesPendientes(offset, limit);
          setSolicitudesGenerales(data);
        } catch (error) {
          console.error("Error al obtener las solicitudes:", error);
          throw error;
        } finally{
          setLoading(false);
        }
    }
    fetchSolicitudesGenerales();
  }, [state]);


  // Get Texts
  return (
    <div className="space-y-8 mt-4 flex flex-col overflow-auto">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
        {/* State Selector */}
        <Select
          value={state}
          onValueChange={(value) => setState(value as SolicitudState)}
        >
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder="Selecciona estado" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(stateTexts).map(([state, texts]) => (
              <SelectItem key={state} value={state}>
                {texts.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Searchbar */}
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={viewTexts.searchbar.placeholder}
            className="pl-8 w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <Card className="flex flex-col flex-1">
        {/* Header */}
        <CardHeader className="flex justify-between items-center">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">{stateTexts[state].title}</h2>
            <p className="text-sm text-muted-foreground">
              {stateTexts[state].description}
            </p>
          </div>
        </CardHeader>

        {/* Body */}
        <CardContent>
          <SolicitudesTableGeneral
            solicitudes={solicitudesGenerales.filter(
              (s) => s.estado_solicitud === state,
            )}
            loading={loading}
            searchQuery={searchQuery}
            roleName={roleName}
          />
        </CardContent>
      </Card>
    </div>
  );
}

