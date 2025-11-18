"use client";

import { useState, useEffect } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import axiosInstance from "@/lib/axios/axios-instance";
import { AlertCircle, ArrowLeft, Eye, Image as ImageIcon, Loader2 } from "lucide-react";
import Link from "next/link";

interface Roadmap {
  id: number;
  carreraId: number;
  carreraNombre: string;
  titulo: string;
  descripcion: string;
  rutaImagen: string;
  version: number;
  fechaCreacion: string;
  usuarioCreadorNombre: string;
  etapaFormativaNombre: string;
  cicloNombre: string;
  cicloAnio: number;
  cicloSemestre: string;
}

export default function AsesorRoadmapPage() {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [roadmapSeleccionado, setRoadmapSeleccionado] = useState<number | null>(null);
  const [cargando, setCargando] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [urlImagen, setUrlImagen] = useState<string | null>(null);
  const [cargandoImagen, setCargandoImagen] = useState(false);

  useEffect(() => {
    cargarRoadmaps();
  }, []);

  const cargarRoadmaps = async () => {
    setCargando(true);
    try {
      const response = await axiosInstance.get<Roadmap[]>("/roadmap/asesor");
      setRoadmaps(response.data);

      // Seleccionar el primero por defecto si hay roadmaps
      if (response.data.length > 0) {
        setRoadmapSeleccionado(response.data[0].id);
      }
    } catch (error) {
      console.error("Error al cargar roadmaps:", error);
    } finally {
      setCargando(false);
    }
  };

  const handleVerRoadmap = async () => {
    const roadmap = roadmaps.find(r => r.id === roadmapSeleccionado);
    if (!roadmap) return;

    setModalOpen(true);
    setCargandoImagen(true);

    try {
      const rutaBase64 = window.btoa(roadmap.rutaImagen);
      const response = await axiosInstance.get<string>(
        `/roadmap/url-cloudfront/${rutaBase64}`
      );
      setUrlImagen(response.data);
    } catch (error) {
      console.error("Error al obtener URL de la imagen:", error);
    } finally {
      setCargandoImagen(false);
    }
  };

  const roadmapActual = roadmaps.find(r => r.id === roadmapSeleccionado);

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
          Roadmap de Cursos
        </h1>
      </div>

      {cargando ? (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </CardContent>
        </Card>
      ) : roadmaps.length === 0 ? (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>No tienes roadmaps disponibles</AlertTitle>
          <AlertDescription>
            Actualmente no tienes roadmaps asignados. Los roadmaps estarán disponibles cuando tengas proyectos activos en cursos con roadmap configurado.
          </AlertDescription>
        </Alert>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5" />
                Roadmap del Curso
              </CardTitle>
              <CardDescription>
                Selecciona un curso para ver su roadmap
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Selector de roadmap */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Seleccionar Curso</label>
                <Select
                  value={roadmapSeleccionado?.toString()}
                  onValueChange={(value) => setRoadmapSeleccionado(parseInt(value))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un curso" />
                  </SelectTrigger>
                  <SelectContent>
                    {roadmaps.map((roadmap) => (
                      <SelectItem key={roadmap.id} value={roadmap.id.toString()}>
                        {roadmap.etapaFormativaNombre} - {roadmap.cicloAnio}-{roadmap.cicloSemestre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Información del roadmap seleccionado */}
              {roadmapActual && (
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg bg-muted/50">
                    <div className="space-y-1">
                      <h4 className="font-semibold">{roadmapActual.titulo}</h4>
                      {roadmapActual.descripcion && (
                        <p className="text-sm text-muted-foreground">
                          {roadmapActual.descripcion}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Versión {roadmapActual.version} • Subido por{" "}
                        {roadmapActual.usuarioCreadorNombre} •{" "}
                        {new Date(roadmapActual.fechaCreacion).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <Button onClick={handleVerRoadmap} className="w-full">
                    <Eye className="h-4 w-4 mr-2" />
                    Ver Roadmap
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Modal para visualizar el roadmap */}
          {roadmapActual && (
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
              <DialogContent className="max-w-4xl max-h-[90vh]">
                <DialogHeader>
                  <DialogTitle>{roadmapActual.titulo}</DialogTitle>
                  <DialogDescription>
                    {roadmapActual.etapaFormativaNombre} - {roadmapActual.cicloAnio}-{roadmapActual.cicloSemestre}
                  </DialogDescription>
                </DialogHeader>

                <div className="overflow-auto max-h-[70vh]">
                  {cargandoImagen ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : urlImagen ? (
                    <img
                      src={urlImagen}
                      alt={roadmapActual.titulo}
                      className="w-full h-auto rounded-lg border"
                    />
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <AlertCircle className="h-8 w-8 mx-auto mb-2" />
                      <p>No se pudo cargar la imagen del roadmap</p>
                    </div>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          )}
        </>
      )}
    </div>
  );
}
