"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import axiosInstance from "@/lib/axios/axios-instance";
import axios from "axios";
import { ArrowLeft, BookCheck, Download, FileUp, Loader2, Users } from "lucide-react"; // <--- 1. Importar el icono Download
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast, Toaster } from "sonner";

// Interfaces para tipado de datos
interface MatriculaResponse {
  mensaje: string;
  filasProcesadas: number;
  alumnosMatriculadosExitosamente: number;
  correosNoEncontrados: string[];
}

interface AlumnoMatriculado {
  id: number;
  nombres: string;
  primerApellido: string;
  codigoPucp: string;
  correoElectronico: string;
}

export default function MatriculaAlumnosPage() {
  const router = useRouter();
  const [etapa, setEtapa] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [alumnos, setAlumnos] = useState<AlumnoMatriculado[]>([]);
  const [isListLoading, setIsListLoading] = useState(true);

  const fetchMatriculados = async () => {
    setIsListLoading(true);
    try {
      const response = await axiosInstance.get<AlumnoMatriculado[]>("/usuario/matriculados");
      setAlumnos(response.data);
    } catch (error) {
      console.error("Error al obtener la lista de alumnos matriculados:", error);
      toast.error("Error", {
        description: "No se pudo cargar la lista de alumnos matriculados.",
      });
    } finally {
      setIsListLoading(false);
    }
  };

  useEffect(() => {
    fetchMatriculados();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" || selectedFile.type === "application/vnd.ms-excel") {
        setFile(selectedFile);
      } else {
        toast.error("Archivo no válido", {
          description: "Por favor, sube un archivo de Excel (.xlsx o .xls).",
        });
        setFile(null);
        e.target.value = "";
      }
    }
  };

  const handleSubmit = async () => {
    if (!etapa || !file) {
      toast.error("Datos incompletos", { description: "Debes seleccionar una etapa y subir un archivo." });
      return;
    }

    setIsLoading(true);
    const formData = new FormData();
    formData.append("etapa", etapa);
    formData.append("file", file);

    try {
      const response = await axiosInstance.post<MatriculaResponse>("/matricula/procesar-excel", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      const resultado = response.data;
      toast.success("Matrícula procesada", {
        description: `${resultado.alumnosMatriculadosExitosamente} alumno(s) fueron matriculados.`,
      });

      if (resultado.correosNoEncontrados && resultado.correosNoEncontrados.length > 0) {
        toast.warning(`${resultado.correosNoEncontrados.length} correo(s) no se encontraron`, {
          description: `Los siguientes correos no existen en el sistema: ${resultado.correosNoEncontrados.join(", ")}`,
          duration: 8000,
        });
      }
      
      setEtapa("");
      setFile(null);
      const fileInput = document.getElementById("file-upload") as HTMLInputElement;
      if (fileInput) fileInput.value = "";
      
      fetchMatriculados();

    } catch (error: unknown) {
      
      console.error("Error al procesar el archivo:", error);
      let errorMessage = "No se pudo procesar la matrícula.";
      if (axios.isAxiosError(error)) {
        errorMessage = error.response?.data?.error || errorMessage;
      }
      toast.error("Error en el servidor", {
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // --- 2. Función para manejar la descarga ---
  const handleDownloadTemplate = () => {
    // router.push funciona para archivos en la carpeta /public
    router.push("/plantilla_matricula.xlsx");
  };

  return (
    <>
      <div className="w-full max-w-4xl mx-auto pt-5 pb-10">
        <h1 className="text-3xl font-bold text-[#042354] mb-5 flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <span>Matrícula de Alumnos</span>
        </h1>
        
        <Card>
          <CardHeader>
            <CardTitle>Procesar Matrícula Masiva</CardTitle>
            <CardDescription>
              Selecciona la etapa formativa y sube el archivo de Excel con la lista de alumnos a matricular.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="etapa-formativa" className="flex items-center gap-2 font-semibold">
                <BookCheck className="h-5 w-5" />
                1. Selecciona la Etapa Formativa
              </Label>
              <Select value={etapa} onValueChange={setEtapa}>
                <SelectTrigger id="etapa-formativa">
                  <SelectValue placeholder="Selecciona una etapa..." />
                </SelectTrigger>
                <SelectContent>
                 <SelectItem value="FORMULACION_DE_PROYECTO_DE_FIN_DE_CARRERA">FORMULACIÓN DE PROYECTO DE FIN DE CARRERA</SelectItem>
                  <SelectItem value="PROYECTO_DE_FIN_DE_CARRERA_1">PROYECTO DE FIN DE CARRERA 1</SelectItem>
                  <SelectItem value="PROYECTO_DE_FIN_DE_CARRERA_2">PROYECTO DE FIN DE CARRERA 2</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              {/* --- 3. AÑADIDO: Título de la sección con botón de descarga --- */}
              <div className="flex justify-between items-center">
                <Label htmlFor="file-upload" className="flex items-center gap-2 font-semibold">
                  <FileUp className="h-5 w-5" />
                  2. Sube el Archivo de Matrícula
                </Label>
                <Button variant="outline" size="sm" onClick={handleDownloadTemplate}>
                  <Download className="mr-2 h-4 w-4" />
                  Descargar Plantilla
                </Button>
              </div>
              {/* ----------------------------------------------------------- */}
              <div className="mt-2 flex justify-center rounded-lg border border-dashed border-gray-900/25 px-6 py-10">
                <div className="text-center">
                  <FileUp className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="mt-4 flex text-sm leading-6 text-gray-600">
                    <Label htmlFor="file-upload" className="relative cursor-pointer rounded-md bg-white font-semibold text-blue-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-blue-600 focus-within:ring-offset-2 hover:text-blue-500">
                      <span>Sube un archivo</span>
                      <Input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".xlsx, .xls"/>
                    </Label>
                    <p className="pl-1">o arrástralo y suéltalo</p>
                  </div>
                  <p className="text-xs leading-5 text-gray-600">Archivos XLSX o XLS de hasta 10MB</p>
                </div>
              </div>
              {file && (
                <p className="mt-2 text-sm font-medium text-gray-700">
                  Archivo seleccionado: <span className="text-blue-600">{file.name}</span>
                </p>
              )}
            </div>
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button onClick={handleSubmit} disabled={isLoading || !file || !etapa} size="lg">
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isLoading ? "Procesando..." : "Procesar Matrícula"}
            </Button>
          </CardFooter>
        </Card>

        <div className="mt-10">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users />
                Alumnos Matriculados Actualmente
              </CardTitle>
              <CardDescription>
                Esta es la lista de todos los alumnos que han sido marcados como matriculados en el sistema.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isListLoading ? (
                <div className="flex justify-center items-center h-40">
                  <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                </div>
              ) : alumnos.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Código</TableHead>
                      <TableHead>Nombre Completo</TableHead>
                      <TableHead>Correo Electrónico</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {alumnos.map((alumno) => (
                      <TableRow key={alumno.id}>
                        <TableCell className="font-medium">{alumno.codigoPucp}</TableCell>
                        <TableCell>{`${alumno.nombres} ${alumno.primerApellido}`}</TableCell>
                        <TableCell>{alumno.correoElectronico}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center text-gray-500 py-10">
                  <p>No hay alumnos matriculados actualmente.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      <Toaster position="bottom-right" richColors />
    </>
  );
}