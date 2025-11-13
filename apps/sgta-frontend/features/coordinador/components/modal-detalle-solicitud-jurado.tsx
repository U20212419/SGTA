"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { X, Loader2 } from "lucide-react";
import { SolicitudPostulacionJurado, DetalleSolicitanteJurado } from "../types/solicitud-jurado.types";
import { obtenerDetalleSolicitante, rechazarSolicitudJurado, aprobarSolicitudJurado, asignarJuradoATema } from "../services/solicitud-jurado.service";
import { toast } from "sonner";
import axios from "axios";

interface ModalDetalleSolicitudJuradoProps {
  open: boolean;
  onClose: () => void;
  solicitud: SolicitudPostulacionJurado | null;
}

export default function ModalDetalleSolicitudJurado({
  open,
  onClose,
  solicitud,
}: ModalDetalleSolicitudJuradoProps) {
  const [detalle, setDetalle] = useState<DetalleSolicitanteJurado | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    if (open && solicitud) {
      const cargarDetalle = async () => {
        setLoading(true);
        setError(null);
        try {
          const data = await obtenerDetalleSolicitante(solicitud.solicitanteId, solicitud.temaId);
          setDetalle(data);
        } catch (err) {
          console.error("Error al cargar detalle del solicitante:", err);
          setError("No se pudo cargar la información del solicitante");
        } finally {
          setLoading(false);
        }
      };

      cargarDetalle();
    }
  }, [open, solicitud]);

  // Función para verificar si un área del tema coincide con alguna del jurado
  const areaCoincide = (areaIdTema: number): boolean => {
    if (!detalle) return false;
    return detalle.areasConocimiento.some(area => area.areaId === areaIdTema);
  };

  const subAreaCoincide = (subAreaIdTema: number): boolean => {
    if (!detalle) return false;
    return detalle.areasConocimiento.some(area =>
      area.subAreas.some(subArea => subArea.subAreaId === subAreaIdTema)
    );
  };

  const todasSubAreasCoinciden = (areaTema: any): boolean => {
    if (!areaTema.subAreas || areaTema.subAreas.length === 0) return false;
    return areaTema.subAreas.every((subArea: any) => subAreaCoincide(subArea.subAreaId));
  };


  const areaCompletaCoincide = (areaTema: any): boolean => {
    const areaMatch = areaCoincide(areaTema.areaId);
    const allSubAreasMatch = todasSubAreasCoinciden(areaTema);
    return areaMatch && allSubAreasMatch;
  };

  const handleAceptar = async () => {
    if (!solicitud) return;
    
    setProcesando(true);
    try {
      // 1. Aprobar la solicitud
      await aprobarSolicitudJurado(solicitud.solicitudId);
      
      // 2. Asignar el jurado al tema con rolId = 2
      await asignarJuradoATema({
        usuarioId: solicitud.solicitanteId,
        temaId: solicitud.temaId,
        rolId: 2
      });
      
      toast.success("Solicitud aprobada y jurado asignado exitosamente");
      onClose();
      // Recargar la página para actualizar la tabla
      window.location.reload();
    } catch (error) {
      console.error("Error al aprobar solicitud:", error);

      let mensaje = "No se pudo aprobar la solicitud. Inténtalo nuevamente.";
      
      if (axios.isAxiosError(error)) {
        console.error("Respuesta del servidor:", error.response?.data);
        mensaje = error.response?.data?.mensaje || mensaje;
        
        const debugInfo = error.response?.data;
        
        // Mostrar información de debug si está disponible
        if (debugInfo) {
          console.log("Debug Info:", {
            solicitudId: debugInfo.debug_solicitudId,
            coordinadorId: debugInfo.debug_coordinadorId,
            encontrado: debugInfo.debug_encontrado,
            destinatario: debugInfo.debug_destinatario
          });
        }
      } else if (error instanceof Error) {
        mensaje = error.message || mensaje;
      }
      
      toast.error(mensaje);
} finally {
      setProcesando(false);
    }
  };

  const handleRechazar = async () => {
    if (!solicitud) return;
    
    setProcesando(true);
    try {
      await rechazarSolicitudJurado(solicitud.solicitudId);
      toast.success("Solicitud rechazada exitosamente");
      onClose();
      // Recargar la página para actualizar la tabla
      window.location.reload();
    } catch (error) {
      console.error("Error al rechazar solicitud:", error);

      let mensaje = "No se pudo rechazar la solicitud. Inténtalo nuevamente.";
      
      if (axios.isAxiosError(error)) {
        console.error("Respuesta del servidor:", error.response?.data);
        mensaje = error.response?.data?.mensaje || mensaje;
        
        const debugInfo = error.response?.data;
        
        // Mostrar información de debug si está disponible
        if (debugInfo) {
          console.log("Debug Info:", {
            solicitudId: debugInfo.debug_solicitudId,
            coordinadorId: debugInfo.debug_coordinadorId,
            encontrado: debugInfo.debug_encontrado,
            destinatario: debugInfo.debug_destinatario
          });
        }
      } else if (error instanceof Error) {
        mensaje = error.message || mensaje;
      }
      
      toast.error(mensaje);
    } finally {
      setProcesando(false);
    }
  };

  if (!solicitud) return null;

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent 
        className="max-w-5xl max-h-[90vh] overflow-y-auto"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-semibold">
              Detalle de Solicitud
            </DialogTitle>
          </div>
        </DialogHeader>
        
        <div className="py-4 space-y-6">
          {loading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {!loading && !error && detalle && (
            <>
              {/* Nombre del Solicitante - Título */}
              <div className="border-b pb-4">
                <h2 className="text-2xl font-bold text-gray-900">
                  {detalle.nombreCompleto}
                </h2>
              </div>

              {/* Grupo de Investigación - Subtítulo */}
              <div>
                <h3 className="text-lg font-semibold text-gray-700 mb-2">
                  Grupo de Investigación
                </h3>
                <p className="text-gray-600">
                  {detalle.grupoInvestigacion || "No especificado"}
                </p>
              </div>

              {/* Áreas y Sub-áreas de Conocimiento */}
              {detalle.areasConocimiento && detalle.areasConocimiento.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-3">
                    Áreas de Conocimiento
                  </h3>
                  <div className="space-y-4">
                    {detalle.areasConocimiento.map((area) => (
                      <div 
                        key={area.areaId} 
                        className="bg-gray-50 rounded-lg p-4 border border-gray-200"
                      >
                        <h4 className="font-semibold text-gray-800 mb-2">
                          {area.areaNombre}
                        </h4>
                        {area.subAreas && area.subAreas.length > 0 && (
                          <div className="ml-4 space-y-1">
                            <p className="text-sm font-medium text-gray-600 mb-1">
                              Sub-áreas:
                            </p>
                            <ul className="list-disc list-inside space-y-1">
                              {area.subAreas.map((subArea) => (
                                <li 
                                  key={subArea.subAreaId}
                                  className="text-sm text-gray-600"
                                >
                                  {subArea.subAreaNombre}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Biografía - Cuerpo del texto */}
              <div>
                <h3 className="text-lg font-semibold text-gray-700 mb-3">
                  Biografía
                </h3>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
                    {detalle.biografia || "No se ha proporcionado información biográfica."}
                  </p>
                </div>
              </div>

              {/* Información del Tema */}
              <div className="border-t pt-4 mt-6">
                <h3 className="text-lg font-semibold text-gray-700 mb-3">
                  Información del Tema
                </h3>
                <div className="space-y-3">
                  <div>
                    <span className="font-medium text-gray-600 block mb-1">Título del Tema:</span>
                    <p className="text-gray-800 bg-gray-50 rounded p-2 border">
                      {solicitud.tituloTema}
                    </p>
                  </div>
                  
                  {/* Áreas y Sub-áreas de Conocimiento del Tema */}
                  {detalle.areasConocimientoTema && detalle.areasConocimientoTema.length > 0 && (
                    <div>
                      <span className="font-medium text-gray-600 block mb-2">
                        Áreas de Conocimiento del Tema:
                      </span>
                      <div className="space-y-2">
                        {detalle.areasConocimientoTema.map((area) => {
                          const completaCoincide = areaCompletaCoincide(area);
                          const soloAreaCoincide = areaCoincide(area.areaId);
                          
                          return (
                            <div 
                              key={area.areaId} 
                              className={`rounded-lg p-3 border ${
                                completaCoincide 
                                  ? "bg-green-50 border-green-300" 
                                  : "bg-blue-50 border-blue-200"
                              }`}
                            >
                              <h4 className={`font-semibold mb-1 ${
                                soloAreaCoincide ? "text-green-700" : "text-blue-900"
                              }`}>
                                {area.areaNombre}
                              </h4>
                              {area.subAreas && area.subAreas.length > 0 && (
                                <div className="ml-3 space-y-1">
                                  <p className={`text-xs font-medium mb-1 ${
                                    completaCoincide ? "text-green-700" : "text-blue-700"
                                  }`}>
                                    Sub-áreas:
                                  </p>
                                  <ul className="list-disc list-inside space-y-0.5">
                                    {area.subAreas.map((subArea) => {
                                      const subAreaMatch = subAreaCoincide(subArea.subAreaId);
                                      return (
                                        <li 
                                          key={subArea.subAreaId}
                                          className={`text-sm ${
                                            subAreaMatch ? "text-green-700 font-medium" : "text-blue-800"
                                          }`}
                                        >
                                          {subArea.subAreaNombre}
                                        </li>
                                      );
                                    })}
                                  </ul>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  
                  {solicitud.descripcion && (
                    <div>
                      <span className="font-medium text-gray-600 block mb-1">Comentario:</span>
                      <p className="text-gray-800 bg-white rounded p-2 border">
                        {solicitud.descripcion}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Botones de Acción */}
          {!loading && !error && detalle && solicitud.estadoSolicitud === "PENDIENTE" && (
            <div className="flex justify-end gap-3 pt-4 border-t mt-6">
              <button
                onClick={handleRechazar}
                disabled={procesando}
                className="px-6 py-2.5 bg-red-50 text-red-700 rounded-lg border border-red-200 hover:bg-red-100 hover:border-red-300 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
              >
                {procesando ? "Procesando..." : "RECHAZAR"}
              </button>
              <button
                onClick={handleAceptar}
                disabled={procesando}
                className="px-6 py-2.5 bg-green-50 text-green-700 rounded-lg border border-green-200 hover:bg-green-100 hover:border-green-300 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
              >
                {procesando ? "Procesando..." : "ACEPTAR"}
              </button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
