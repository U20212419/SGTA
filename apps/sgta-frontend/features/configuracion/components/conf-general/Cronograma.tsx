"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, FileText, History, Trash2, Eye } from "lucide-react";
import { cronogramaService } from "../../services/cronograma-service";
import { Cronograma } from "../../types/cronograma";
import axiosInstance from "@/lib/axios/axios-instance";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import SubirCronogramaModal from "./SubirCronogramaModal";
import VisualizarCronogramaModal from "./VisualizarCronogramaModal";
import HistorialCronogramaModal from "./HistorialCronogramaModal";

interface Curso {
  id: number;
  etapaFormativaId: number;
  etapaFormativaNombre: string;
  cicloId: number;
  cicloNombre: string;
  cicloAnio: number;
  cicloSemestre: string;
}

export default function CronogramaCard() {
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [cursoSeleccionado, setCursoSeleccionado] = useState<number | null>(null);
  const [cronogramaActual, setCronogramaActual] = useState<Cronograma | null>(null);
  const [cargando, setCargando] = useState(false);

  const [modalSubir, setModalSubir] = useState(false);
  const [modalVisualizar, setModalVisualizar] = useState(false);
  const [modalHistorial, setModalHistorial] = useState(false);

  // Cargar cursos del coordinador
  useEffect(() => {
    const cargarCursos = async () => {
      try {
        const response = await axiosInstance.get(
          "/etapa-formativa-x-ciclo/listarEtapasFormativasXCicloXCarrera"
        );
        setCursos(response.data);

        // Seleccionar el primero por defecto
        if (response.data.length > 0) {
          setCursoSeleccionado(response.data[0].id);
        }
      } catch (error) {
        console.error("Error al cargar cursos:", error);
        toast.error("Error al cargar cursos");
      }
    };

    cargarCursos();
  }, []);

  // Cargar cronograma actual cuando cambia el curso seleccionado
  useEffect(() => {
    if (cursoSeleccionado) {
      cargarCronogramaActual();
    }
  }, [cursoSeleccionado]);

  const cargarCronogramaActual = async () => {
    if (!cursoSeleccionado) return;

    setCargando(true);
    try {
      const cronograma = await cronogramaService.obtenerCronogramaActual(cursoSeleccionado);
      setCronogramaActual(cronograma);
    } catch (error: any) {
      console.error("Error al cargar cronograma:", error);
      const errorMessage = typeof error.response?.data === 'string'
        ? error.response.data
        : error.response?.data?.message || error.message || "Error al cargar cronograma";
      toast.error(errorMessage);
    } finally {
      setCargando(false);
    }
  };

  const handleSubirExito = () => {
    setModalSubir(false);
    cargarCronogramaActual();
    toast.success("Cronograma subido exitosamente");
  };

  const handleEliminar = async () => {
    if (!cronogramaActual) return;

    if (!confirm("¿Estás seguro de eliminar este cronograma?")) return;

    try {
      await cronogramaService.eliminar(cronogramaActual.id);
      setCronogramaActual(null);
      toast.success("Cronograma eliminado");
    } catch (error: any) {
      console.error("Error al eliminar cronograma:", error);
      const errorMessage = typeof error.response?.data === 'string'
        ? error.response.data
        : error.response?.data?.message || error.message || "Error al eliminar cronograma";
      toast.error(errorMessage);
    }
  };

  const cursoActual = cursos.find((c) => c.id === cursoSeleccionado);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Cronograma del Curso
          </CardTitle>
          <CardDescription>
            Sube y gestiona el cronograma en PDF del curso
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Selector de curso */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Seleccionar Curso</label>
            <Select
              value={cursoSeleccionado?.toString()}
              onValueChange={(value) => setCursoSeleccionado(parseInt(value))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona un curso" />
              </SelectTrigger>
              <SelectContent>
                {cursos.map((curso) => (
                  <SelectItem key={curso.id} value={curso.id.toString()}>
                    {curso.etapaFormativaNombre} - {curso.cicloAnio}-{curso.cicloSemestre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Estado del cronograma */}
          {cargando ? (
            <div className="text-center py-8 text-muted-foreground">
              Cargando...
            </div>
          ) : cronogramaActual ? (
            <div className="space-y-4">
              <div className="p-4 border rounded-lg bg-muted/50">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h4 className="font-semibold">{cronogramaActual.titulo}</h4>
                    {cronogramaActual.descripcion && (
                      <p className="text-sm text-muted-foreground">
                        {cronogramaActual.descripcion}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Versión {cronogramaActual.version} • Subido por{" "}
                      {cronogramaActual.usuarioCreadorNombre} •{" "}
                      {new Date(cronogramaActual.fechaCreacion).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setModalVisualizar(true)}
                  className="flex-1"
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Ver Cronograma
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setModalHistorial(true)}
                >
                  <History className="h-4 w-4 mr-2" />
                  Historial
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setModalSubir(true)}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Actualizar
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleEliminar}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 space-y-4">
              <div className="text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No hay cronograma configurado para este curso</p>
              </div>
              <div className="flex gap-2 justify-center">
                <Button onClick={() => setModalSubir(true)}>
                  <Upload className="h-4 w-4 mr-2" />
                  Subir Cronograma
                </Button>
                <Button variant="outline" onClick={() => setModalHistorial(true)}>
                  <History className="h-4 w-4 mr-2" />
                  Ver Historial
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modales */}
      {cursoSeleccionado && (
        <>
          <SubirCronogramaModal
            open={modalSubir}
            onClose={() => setModalSubir(false)}
            onSuccess={handleSubirExito}
            etapaFormativaXCicloId={cursoSeleccionado}
            etapaFormativaNombre={cursoActual?.etapaFormativaNombre || ""}
            ciclo={`${cursoActual?.cicloAnio}-${cursoActual?.cicloSemestre}`}
          />

          <HistorialCronogramaModal
            open={modalHistorial}
            onClose={() => setModalHistorial(false)}
            etapaFormativaXCicloId={cursoSeleccionado}
            onSeleccionar={cargarCronogramaActual}
          />

          {cronogramaActual && (
            <VisualizarCronogramaModal
              open={modalVisualizar}
              onClose={() => setModalVisualizar(false)}
              cronograma={cronogramaActual}
            />
          )}
        </>
      )}
    </>
  );
}
