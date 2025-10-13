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
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { obtenerSolicitudesPostulacionJurado } from "@/features/coordinador/services/solicitud-jurado.service";
import { SolicitudPostulacionJurado } from "@/features/coordinador/types/solicitud-jurado.types";
import { toast } from "sonner";
import ModalDetalleSolicitudJurado from "./modal-detalle-solicitud-jurado";

export default function TablaSolicitudesJurado() {
  const [solicitudes, setSolicitudes] = useState<SolicitudPostulacionJurado[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [solicitudSeleccionada, setSolicitudSeleccionada] =
    useState<SolicitudPostulacionJurado | null>(null);

  useEffect(() => {
    cargarSolicitudes();
  }, []);

  const cargarSolicitudes = async () => {
    try {
      setLoading(true);
      const data = await obtenerSolicitudesPostulacionJurado();
      setSolicitudes(data);
    } catch (error) {
      console.error("Error al cargar solicitudes:", error);
      toast.error("Error al cargar las solicitudes de postulación");
    } finally {
      setLoading(false);
    }
  };

  const formatearFecha = (fechaISO: string) => {
    const fecha = new Date(fechaISO);
    return fecha.toLocaleDateString("es-PE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const handleVerDetalle = (solicitud: SolicitudPostulacionJurado) => {
    setSolicitudSeleccionada(solicitud);
    setModalOpen(true);
  };

  if (loading) {
    return (
      <div className="text-center py-10">
        <p className="text-gray-500 animate-pulse">
          Cargando solicitudes de postulación...
        </p>
      </div>
    );
  }

  if (solicitudes.length === 0) {
    return (
      <div className="text-center text-gray-400 py-10">
        <p>No hay solicitudes de postulación de jurado pendientes.</p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[400px]">Tema</TableHead>
            <TableHead className="w-[200px]">Solicitante</TableHead>
            <TableHead className="w-[400px]">Comentario</TableHead>
            <TableHead className="w-[120px]">Fecha</TableHead>
            <TableHead className="w-[120px]">Estado</TableHead>
            <TableHead className="w-[100px] text-center">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {solicitudes.map((solicitud) => (
            <TableRow key={solicitud.solicitudId}>
              <TableCell>
                <div className="max-w-[380px]">
                  <p className="font-medium text-sm break-words whitespace-normal leading-relaxed">
                    {solicitud.tituloTema}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Tema ID: {solicitud.temaId}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <div>
                  <p className="font-medium text-sm">
                    {solicitud.nombreSolicitante}
                  </p>
                  <p className="text-xs text-gray-500">
                    ID: {solicitud.solicitanteId}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <div className="max-w-[380px]">
                  <p className="text-sm text-gray-700 break-words whitespace-normal leading-relaxed">
                    {solicitud.descripcion || "Sin comentario"}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <span className="text-sm">
                  {formatearFecha(solicitud.fechaCreacion)}
                </span>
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
              <TableCell className="text-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleVerDetalle(solicitud)}
                  className="h-8 w-8 p-0"
                >
                  <Eye className="h-4 w-4" />
                  <span className="sr-only">Ver detalle</span>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <ModalDetalleSolicitudJurado
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        solicitud={solicitudSeleccionada}
      />
    </div>
  );
}
