"use client";

import { useState, useEffect } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import axiosInstance from "@/lib/axios/axios-instance";
import { AlertCircle, ArrowLeft, Eye, FileText, Loader2, ExternalLink } from "lucide-react";
import Link from "next/link";

interface Cronograma {
  id: number;
  carreraId: number;
  carreraNombre: string;
  titulo: string;
  descripcion: string;
  rutaArchivo: string;
  version: number;
  fechaCreacion: string;
  usuarioCreadorNombre: string;
  etapaFormativaNombre: string;
  cicloNombre: string;
  cicloAnio: number;
  cicloSemestre: string;
}

export default function AsesorCronogramaPage() {
  const [cronogramas, setCronogramas] = useState<Cronograma[]>([]);
  const [cronogramaSeleccionado, setCronogramaSeleccionado] = useState<number | null>(null);
  const [cargando, setCargando] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [urlArchivo, setUrlArchivo] = useState<string | null>(null);
  const [cargandoArchivo, setCargandoArchivo] = useState(false);

  useEffect(() => {
    cargarCronogramas();
  }, []);

  const cargarCronogramas = async () => {
    setCargando(true);
    try {
      const response = await axiosInstance.get<Cronograma[]>("/cronograma/asesor");
      setCronogramas(response.data);

      // Seleccionar el primero por defecto si hay cronogramas
      if (response.data.length > 0) {
        setCronogramaSeleccionado(response.data[0].id);
      }
    } catch (error) {
      console.error("Error al cargar cronogramas:", error);
    } finally {
      setCargando(false);
    }
  };

  const handleVerCronograma = async () => {
    const cronograma = cronogramas.find(c => c.id === cronogramaSeleccionado);
    if (!cronograma) return;

    setModalOpen(true);
    setCargandoArchivo(true);

    try {
      const rutaBase64 = window.btoa(cronograma.rutaArchivo);
      const response = await axiosInstance.get<string>(
        `/cronograma/url-cloudfront/${rutaBase64}`
      );
      setUrlArchivo(response.data);
    } catch (error) {
      console.error("Error al obtener URL del archivo:", error);
    } finally {
      setCargandoArchivo(false);
    }
  };

  const abrirPDF = () => {
    if (!urlArchivo) return;
    window.open(urlArchivo, '_blank');
  };

  const cronogramaActual = cronogramas.find(c => c.id === cronogramaSeleccionado);

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="flex items-center gap-2 mb-6">
        <Link
          href="/dashboard"
          className="p-2 rounded-md border border-gray-300 hover:bg-gray-100 transition"
        >
          <ArrowLeft size={16} />
        </Link>
        <h1 className="text-2xl font-bold text-[#042354]">
          Cronograma de Cursos
        </h1>
      </div>

      {cargando ? (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </CardContent>
        </Card>
      ) : cronogramas.length === 0 ? (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>No tienes cronogramas disponibles</AlertTitle>
          <AlertDescription>
            Actualmente no tienes cronogramas asignados. Los cronogramas estarán disponibles cuando tengas proyectos activos en cursos con cronograma configurado.
          </AlertDescription>
        </Alert>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Cronograma del Curso
              </CardTitle>
              <CardDescription>
                Selecciona un curso para ver su cronograma
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Selector de cronograma */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Seleccionar Curso</label>
                <Select
                  value={cronogramaSeleccionado?.toString()}
                  onValueChange={(value) => setCronogramaSeleccionado(parseInt(value))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un curso" />
                  </SelectTrigger>
                  <SelectContent>
                    {cronogramas.map((cronograma) => (
                      <SelectItem key={cronograma.id} value={cronograma.id.toString()}>
                        {cronograma.etapaFormativaNombre} - {cronograma.cicloAnio}-{cronograma.cicloSemestre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Información del cronograma seleccionado */}
              {cronogramaActual && (
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg bg-muted/50">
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

                  <Button onClick={handleVerCronograma} className="w-full">
                    <Eye className="h-4 w-4 mr-2" />
                    Ver Cronograma
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Modal para visualizar el cronograma */}
          {cronogramaActual && (
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
              <DialogContent className="max-w-6xl max-h-[90vh]">
                <DialogHeader>
                  <DialogTitle>{cronogramaActual.titulo}</DialogTitle>
                  <DialogDescription>
                    {cronogramaActual.etapaFormativaNombre} - {cronogramaActual.cicloAnio}-{cronogramaActual.cicloSemestre}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  {urlArchivo && (
                    <Button onClick={abrirPDF} variant="outline" className="w-full">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Abrir PDF en nueva pestaña
                    </Button>
                  )}

                  <div className="overflow-auto max-h-[70vh]">
                    {cargandoArchivo ? (
                      <div className="flex items-center justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      </div>
                    ) : urlArchivo ? (
                      <div className="border rounded-lg overflow-hidden" style={{ height: '600px' }}>
                        <iframe
                          src={urlArchivo}
                          className="w-full h-full"
                          title={cronogramaActual.titulo}
                        />
                      </div>
                    ) : (
                      <div className="text-center py-12 text-muted-foreground">
                        <AlertCircle className="h-8 w-8 mx-auto mb-2" />
                        <p>No se pudo cargar el cronograma</p>
                      </div>
                    )}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </>
      )}
    </div>
  );
}
