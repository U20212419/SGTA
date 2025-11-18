"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import axiosInstance from "@/lib/axios/axios-instance";
import { AlertCircle, ArrowLeft, Download, ExternalLink, Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface Cronograma {
  id: number;
  titulo: string;
  descripcion: string;
  rutaArchivo: string;
  version: number;
  fechaCreacion: string;
  usuarioCreadorNombre: string;
  etapaFormativaNombre: string;
  cicloAnio: number;
  cicloSemestre: string;
}

export default function AlumnoCronogramaPage() {
  const [cronograma, setCronograma] = useState<Cronograma | null>(null);
  const [cargando, setCargando] = useState(true);
  const [sinCurso, setSinCurso] = useState(false);
  const [urlArchivo, setUrlArchivo] = useState<string | null>(null);
  const [cargandoArchivo, setCargandoArchivo] = useState(false);

  useEffect(() => {
    cargarCronograma();
  }, []);

  const cargarCronograma = async () => {
    setCargando(true);
    try {
      const response = await axiosInstance.get<Cronograma>("/cronograma/actual-usuario");
      setCronograma(response.data);
      setSinCurso(false);

      // Cargar la URL del archivo automáticamente
      if (response.data?.rutaArchivo) {
        cargarArchivoCronograma(response.data.rutaArchivo);
      }
    } catch (error: any) {
      if (error.response?.status === 404) {
        setSinCurso(true);
        setCronograma(null);
      } else {
        console.error("Error al cargar cronograma:", error);
      }
    } finally {
      setCargando(false);
    }
  };

  const cargarArchivoCronograma = async (rutaArchivo: string) => {
    setCargandoArchivo(true);
    try {
      const rutaBase64 = window.btoa(rutaArchivo);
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

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="flex items-center gap-2 mb-6">
        <Link
          href="/dashboard"
          className="p-2 rounded-md border border-gray-300 hover:bg-gray-100 transition"
        >
          <ArrowLeft size={16} />
        </Link>
        <h1 className="text-2xl font-bold text-[#042354]">
          Cronograma del Curso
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
          <AlertTitle>No tienes cronograma asignado</AlertTitle>
          <AlertDescription>
            Actualmente no tienes un cronograma disponible. El cronograma estará disponible una vez que el coordinador lo actualice en un curso en progreso.
          </AlertDescription>
        </Alert>
      ) : cronograma ? (
        <Card>
          <CardHeader>
            <CardTitle>{cronograma.titulo}</CardTitle>
            <CardDescription>
              {cronograma.etapaFormativaNombre} - {cronograma.cicloAnio}-{cronograma.cicloSemestre}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {cronograma.descripcion && (
              <p className="text-sm text-muted-foreground">
                {cronograma.descripcion}
              </p>
            )}
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                Versión {cronograma.version} • {cronograma.usuarioCreadorNombre} •{" "}
                {new Date(cronograma.fechaCreacion).toLocaleDateString()}
              </p>
              {urlArchivo && (
                <Button
                  onClick={abrirPDF}
                  variant="outline"
                  size="sm"
                  className="ml-auto"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Abrir PDF
                </Button>
              )}
            </div>

            {/* Visualización del PDF */}
            <div className="mt-6">
              {cargandoArchivo ? (
                <div className="flex items-center justify-center py-12 bg-muted rounded-lg">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : urlArchivo ? (
                <div className="border rounded-lg overflow-hidden" style={{ height: '700px' }}>
                  <iframe
                    src={urlArchivo}
                    className="w-full h-full"
                    title={cronograma.titulo}
                  />
                </div>
              ) : (
                <div className="text-center py-12 bg-muted rounded-lg text-muted-foreground">
                  <AlertCircle className="h-8 w-8 mx-auto mb-2" />
                  <p>No se pudo cargar el cronograma</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
