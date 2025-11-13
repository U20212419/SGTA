"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, Search, FileText } from "lucide-react";
import axiosInstance from "@/lib/axios/axios-instance";
import { toast } from "sonner";

// Datos hardcodeados
const ETAPAS_FORMATIVAS = [
  { id: 1, nombre: "Proyecto de fin de carrera 1" },
  { id: 2, nombre: "Proyecto de fin de carrera 2" },
  { id: 4, nombre: "Formulación de Proyecto de fin de carrera" },
];

const CICLOS = ["2025-1", "2025-2"];

// Interfaz para el resultado del endpoint
interface ReporteNota {
  temaId: number;
  tema: string;
  asesor: string;
  alumnos: string[];
  notasEntregables: Record<string, number | null>;
}

export default function TestingPage() {
  const [etapaFormativaId, setEtapaFormativaId] = useState<string>("");
  const [cicloNombre, setCicloNombre] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [resultados, setResultados] = useState<ReporteNota[]>([]);
  const [columnasEntregables, setColumnasEntregables] = useState<string[]>([]);

  const handleBuscar = async () => {
    if (!etapaFormativaId || !cicloNombre) {
      toast.error("Por favor, selecciona una etapa formativa y un ciclo");
      return;
    }

    setLoading(true);
    setResultados([]);
    setColumnasEntregables([]);

    try {
      const response = await axiosInstance.get<ReporteNota[]>(
        "/reportes/notas-entregables",
        {
          params: {
            etapaFormativaId: parseInt(etapaFormativaId),
            cicloNombre,
          },
        }
      );

      setResultados(response.data);

      // Extraer las columnas de entregables del primer resultado
      if (response.data.length > 0) {
        const entregables = Object.keys(response.data[0].notasEntregables);
        setColumnasEntregables(entregables);
      }

      if (response.data.length === 0) {
        toast.info("No se encontraron resultados para los parámetros seleccionados");
      } else {
        toast.success(`Se encontraron ${response.data.length} temas`);
      }
    } catch (error: unknown) {
      console.error("Error al obtener reporte:", error);
      
      const axiosError = error as { response?: { status?: number } };
      
      if (axiosError.response?.status === 204) {
        toast.info("No hay datos disponibles para los parámetros seleccionados");
      } else if (axiosError.response?.status === 401) {
        toast.error("No autorizado. Por favor, inicia sesión nuevamente");
      } else {
        toast.error("Error al obtener el reporte. Intenta nuevamente");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-2">
        <FileText className="h-6 w-6" />
        <h1 className="text-2xl font-bold">Testing - Reporte de Notas de Entregables</h1>
      </div>

      {/* Card de Filtros */}
      <Card>
        <CardHeader>
          <CardTitle>Parámetros de Búsqueda</CardTitle>
          <CardDescription>
            Selecciona la etapa formativa y el ciclo para obtener el reporte de notas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Select Etapa Formativa */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Etapa Formativa</label>
              <Select value={etapaFormativaId} onValueChange={setEtapaFormativaId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona una etapa" />
                </SelectTrigger>
                <SelectContent>
                  {ETAPAS_FORMATIVAS.map((etapa) => (
                    <SelectItem key={etapa.id} value={etapa.id.toString()}>
                      {etapa.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Select Ciclo */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Ciclo</label>
              <Select value={cicloNombre} onValueChange={setCicloNombre}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un ciclo" />
                </SelectTrigger>
                <SelectContent>
                  {CICLOS.map((ciclo) => (
                    <SelectItem key={ciclo} value={ciclo}>
                      {ciclo}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Botón Buscar */}
            <div className="space-y-2">
              <label className="text-sm font-medium invisible">Acción</label>
              <Button 
                onClick={handleBuscar} 
                disabled={loading || !etapaFormativaId || !cicloNombre}
                className="w-full"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Buscando...
                  </>
                ) : (
                  <>
                    <Search className="mr-2 h-4 w-4" />
                    Buscar
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Card de Resultados */}
      {resultados.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Resultados del Reporte</CardTitle>
            <CardDescription>
              {resultados.length} tema(s) encontrado(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px]">Tema ID</TableHead>
                    <TableHead className="min-w-[200px]">Título</TableHead>
                    <TableHead className="min-w-[180px]">Asesor</TableHead>
                    <TableHead className="min-w-[200px]">Alumnos</TableHead>
                    {columnasEntregables.map((entregable) => (
                      <TableHead key={entregable} className="text-center min-w-[120px]">
                        {entregable}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {resultados.map((tema) => (
                    <TableRow key={tema.temaId}>
                      <TableCell className="font-medium">{tema.temaId}</TableCell>
                      <TableCell>{tema.tema}</TableCell>
                      <TableCell>{tema.asesor}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {tema.alumnos.map((alumno, index) => (
                            <div key={index} className="text-sm">
                              {alumno}
                            </div>
                          ))}
                        </div>
                      </TableCell>
                      {columnasEntregables.map((entregable) => {
                        const nota = tema.notasEntregables[entregable];
                        return (
                          <TableCell key={entregable} className="text-center">
                            {nota !== null && nota !== undefined ? (
                              <span className={`font-semibold ${
                                nota >= 14 ? "text-green-600" : 
                                nota >= 11 ? "text-yellow-600" : 
                                "text-red-600"
                              }`}>
                                {nota.toFixed(1)}
                              </span>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Mensaje cuando no hay resultados */}
      {!loading && resultados.length === 0 && etapaFormativaId && cicloNombre && (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-gray-500">
              <FileText className="mx-auto h-12 w-12 mb-4 text-gray-300" />
              <p className="text-lg font-medium">No se encontraron resultados</p>
              <p className="text-sm mt-2">
                Intenta con otros parámetros de búsqueda
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
