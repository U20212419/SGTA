"use client";

import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { obtenerMisSolicitudesJurado } from "@/features/jurado/services/solicitud-jurado.service";
import { SolicitudJurado } from "@/features/jurado/types/solicitud-jurado.types";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function TablaSolicitudesJurado() {
  const [solicitudes, setSolicitudes] = useState<SolicitudJurado[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarSolicitudes();
  }, []);

  const cargarSolicitudes = async () => {
    try {
      setLoading(true);
      const data = await obtenerMisSolicitudesJurado();
      setSolicitudes(data);
    } catch (error) {
      console.error("Error al cargar solicitudes:", error);
      toast.error("Error al cargar las solicitudes");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-500">Cargando solicitudes...</span>
      </div>
    );
  }

  if (solicitudes.length === 0) {
    return (
      <div className="text-center text-gray-400 py-10">
        <p>No has realizado solicitudes de postulación.</p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[500px]">Tema</TableHead>
            <TableHead className="w-[250px]">Estudiante</TableHead>
            <TableHead className="w-[150px]">Estado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {solicitudes.map((solicitud) => (
            <TableRow key={solicitud.solicitudId}>
              <TableCell>
                <div className="max-w-[480px]">
                  <p className="font-medium text-sm break-words whitespace-normal leading-relaxed">
                    {solicitud.tituloTema}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <div>
                  <p className="font-medium text-sm">
                    {solicitud.nombreEstudiante}
                  </p>
                  <p className="text-xs text-gray-500">
                    Código de alumno: {solicitud.estudianteId}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    solicitud.estadoSolicitud === "PENDIENTE"
                      ? "bg-yellow-100 text-yellow-800"
                      : solicitud.estadoSolicitud === "ACEPTADA"
                        ? "bg-green-100 text-green-800"
                        : solicitud.estadoSolicitud === "RECHAZADA"
                          ? "bg-red-200 text-red-900"
                          : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {solicitud.estadoSolicitud}
                </span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
