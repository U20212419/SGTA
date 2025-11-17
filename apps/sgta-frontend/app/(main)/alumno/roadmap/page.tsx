"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import axiosInstance from "@/lib/axios/axios-instance";
import { AlertCircle, ArrowLeft, ExternalLink, Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface Roadmap {
  id: number;
  titulo: string;
  descripcion: string;
  rutaImagen: string;
  version: number;
  fechaCreacion: string;
  usuarioCreadorNombre: string;
  etapaFormativaNombre: string;
  cicloAnio: number;
  cicloSemestre: string;
}

export default function AlumnoRoadmapPage() {
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [cargando, setCargando] = useState(true);
  const [sinCurso, setSinCurso] = useState(false);
  const [urlImagen, setUrlImagen] = useState<string | null>(null);
  const [cargandoImagen, setCargandoImagen] = useState(false);

  useEffect(() => {
    cargarRoadmap();
  }, []);

  const cargarRoadmap = async () => {
    setCargando(true);
    try {
      const response = await axiosInstance.get<Roadmap>("/roadmap/actual-usuario");
      setRoadmap(response.data);
      setSinCurso(false);

      // Cargar la URL de la imagen automáticamente
      if (response.data?.rutaImagen) {
        cargarImagenRoadmap(response.data.rutaImagen);
      }
    } catch (error: any) {
      if (error.response?.status === 404) {
        setSinCurso(true);
        setRoadmap(null);
      } else {
        console.error("Error al cargar roadmap:", error);
      }
    } finally {
      setCargando(false);
    }
  };

  const cargarImagenRoadmap = async (rutaImagen: string) => {
    setCargandoImagen(true);
    try {
      const rutaBase64 = window.btoa(rutaImagen);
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

  const descargarImagen = () => {
    if (!urlImagen || !roadmap) return;

    try {
      // Crear un enlace temporal para descargar
      const link = document.createElement('a');
      link.href = urlImagen;

      // Usar el título del roadmap como nombre de archivo
      const extension = roadmap.rutaImagen.split('.').pop() || 'png';
      link.download = `${roadmap.titulo.replace(/[^a-z0-9]/gi, '_')}_v${roadmap.version}.${extension}`;

      // Agregar atributo target para abrir en nueva pestaña como fallback
      link.target = '_blank';

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error al descargar la imagen:", error);
      // Como fallback, abrir en nueva pestaña
      window.open(urlImagen, '_blank');
    }
  };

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
          Roadmap del Curso
        </h1>
      </div>

      {cargando ? (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </CardContent>
        </Card>
      ) : sinCurso ? (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>No tienes roadmap asignado</AlertTitle>
          <AlertDescription>
            Actualmente no tienes un roadmap disponible. El roadmap estará disponible una vez que el coordinador lo actualice en un curso en progreso.
          </AlertDescription>
        </Alert>
      ) : roadmap ? (
        <Card>
          <CardHeader>
            <CardTitle>{roadmap.titulo}</CardTitle>
            <CardDescription>
              {roadmap.etapaFormativaNombre} - {roadmap.cicloAnio}-{roadmap.cicloSemestre}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {roadmap.descripcion && (
              <p className="text-sm text-muted-foreground">
                {roadmap.descripcion}
              </p>
            )}
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                Versión {roadmap.version} • {roadmap.usuarioCreadorNombre} •{" "}
                {new Date(roadmap.fechaCreacion).toLocaleDateString()}
              </p>
              {urlImagen && (
                <Button
                  onClick={descargarImagen}
                  variant="outline"
                  size="sm"
                  className="ml-auto"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Visualizar
                </Button>
              )}
            </div>

            {/* Visualización de la imagen del roadmap */}
            <div className="mt-6">
              {cargandoImagen ? (
                <div className="flex items-center justify-center py-12 bg-muted rounded-lg">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : urlImagen ? (
                <img
                  src={urlImagen}
                  alt={roadmap.titulo}
                  className="w-full h-auto rounded-lg border shadow-sm"
                />
              ) : (
                <div className="text-center py-12 bg-muted rounded-lg text-muted-foreground">
                  <AlertCircle className="h-8 w-8 mx-auto mb-2" />
                  <p>No se pudo cargar la imagen del roadmap</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
