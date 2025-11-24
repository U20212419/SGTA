"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { EditTemaModal } from "@/features/temas/components/alumno/modal-editar-tema";
import HistorialTemaCard from "@/features/temas/components/asesor/historial-tema-card";
import axiosInstance from "@/lib/axios/axios-instance";
import { Book, Calendar, ChevronLeft, Clock, Edit, FileText, Target, User } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

import { useEffect, useState, useMemo } from "react";
import { SolicitudStatus, SolicitudType } from "../types/solicitudes/entities";
import { EstadoTemaNombre } from "../types/temas/enums";
import { Card } from "@/components/ui/card";
import { InfoTooltip } from "@/components/custom/info-tooltip";

interface Solicitud {
  solicitudId: number;
  fechaCreacion: string;
  cambio: string;
  justificacion: string;
  estadoSolicitud: string;
  tipoSolicitud: string;
  respuestaSolicitud: string;
  nombreApellidoRevisorSolicitud: string;
  fechaHoraRespuestaSolicitud: string;
}

type Tesista = {
  id: number;
  nombres: string;
  primerApellido: string;
  segundoApellido?: string;
};

type Coasesor = {
  id: number;
  nombres: string;
  primerApellido: string;
  segundoApellido?: string;
  rol: "Asesor" | "Coasesor";
};

type Area = {
  id: number;
  nombre: string;
};

type Tema = {
  id: number;
  codigo: string;
  titulo: string;
  resumen: string;
  objetivos: string;
  estadoTemaNombre: string;
  fechaCreacion?: string;
  tesistas: Tesista[];
  coasesores: Coasesor[];
  area?: Area;
  subareas?: Area[];
  objetivosEspecificos: string;
};

export function DetalleTemaAlumnoView() {
  const params = useParams();
  const idTema = params?.id as string;
  const router = useRouter();

  const [tema, setTema] = useState<Tema | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("detalle");
  const [openEditModal, setOpenEditModal] = useState(false);
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [loadingSolicitudes, setLoadingSolicitudes] = useState(true);
  const [openSolicitudesModal, setOpenSolicitudesModal] = useState(false);

  const { idToken } = useAuthStore();
  
  useEffect(() => {
    if (!idTema) return;
    setLoading(true);
    axiosInstance.get(`/temas/findById?idTema=${idTema}`)
      .then((res) => res.data)
      .then((data: Tema) => {
        setTema(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [idTema]);

  useEffect(() => {
    if (!idTema) return;
    setLoadingSolicitudes(true);
    axiosInstance.get(`/temas/listarSolicitudesCambioTemaPorTemaUsuarioRemitente?temaId=${idTema}`)
      .then((res) => res.data)
      .then((data: Solicitud[]) => {
        setSolicitudes(data);
      })
      .catch(() => {})
      .finally(() => setLoadingSolicitudes(false));
  }, [idTema, idToken]);

  const bloqueosSolicitudes: Partial<Record<SolicitudType, boolean>> = useMemo(() => {
    return {
      [SolicitudType.CAMBIO_TITULO]: solicitudes.some(
        (s) => s.tipoSolicitud === SolicitudType.CAMBIO_TITULO && s.estadoSolicitud === SolicitudStatus.PENDIENTE
      ),
      [SolicitudType.CAMBIO_RESUMEN]: solicitudes.some(
        (s) => s.tipoSolicitud === SolicitudType.CAMBIO_RESUMEN && s.estadoSolicitud === SolicitudStatus.PENDIENTE
      ),
      [SolicitudType.CAMBIO_OBJETIVOS]: solicitudes.some(
        (s) => s.tipoSolicitud === SolicitudType.CAMBIO_OBJETIVOS && s.estadoSolicitud === SolicitudStatus.PENDIENTE
      ),
      [SolicitudType.CAMBIO_AREAS]: solicitudes.some(
        (s) => s.tipoSolicitud === SolicitudType.CAMBIO_AREAS && s.estadoSolicitud === SolicitudStatus.PENDIENTE
      ),
      [SolicitudType.CAMBIO_SUBAREAS]: solicitudes.some(
        (s) => s.tipoSolicitud === SolicitudType.CAMBIO_SUBAREAS && s.estadoSolicitud === SolicitudStatus.PENDIENTE
      ),
    };
  }, [solicitudes]);

  const recargarSolicitudes = () => {
    if (!idTema) return;
    setLoadingSolicitudes(true);
    axiosInstance.get(`/temas/listarSolicitudesCambioTemaPorTemaUsuarioRemitente?temaId=${idTema}`)
      .then((res) => res.data)
      .then((data: Solicitud[]) => {
        setSolicitudes(data);
      })
      .catch(() => {})
      .finally(() => setLoadingSolicitudes(false));
  };

  if (loading) {
    return (
      <div className="w-full pl-2 pr-4 py-8 max-w-screen-xl">
        <div className="text-gray-500">Cargando...</div>
      </div>
    );
  }

  if (!tema) {
    return (
      <div className="w-full pl-0 pr-2 py-8 max-w-full">
        <div className="text-red-500">No se encontró el tema.</div>
      </div>
    );
  }

  const nombreTesistas = tema.tesistas
    ?.map(
      (t: Tesista) =>
        `${t.nombres} ${t.primerApellido}${t.segundoApellido ? " " + t.segundoApellido : ""}`
    )
    .join(", ");

  const asesores = tema.coasesores?.filter((a: Coasesor) => a.rol === "Asesor") ?? [];
  const coasesores = tema.coasesores?.filter((a: Coasesor) => a.rol === "Coasesor") ?? [];

  const nombresAsesores = asesores.map(
    (a: Coasesor) => `${a.nombres} ${a.primerApellido}${a.segundoApellido ? " " + a.segundoApellido : ""}`
  ).join(", ");

  const nombresCoasesores = coasesores.map(
    (a: Coasesor) => `${a.nombres} ${a.primerApellido}${a.segundoApellido ? " " + a.segundoApellido : ""}`
  ).join(", ");

  const estadoNombre = tema.estadoTemaNombre === EstadoTemaNombre.EN_PROGRESO
    ? "EN PROGRESO"
    : tema.estadoTemaNombre;

  const estadoColor =
    estadoNombre === EstadoTemaNombre.REGISTRADO
      ? "bg-green-100 text-green-800"
      : estadoNombre === EstadoTemaNombre.INSCRITO
      ? "bg-purple-100 text-purple-700"
      : estadoNombre === EstadoTemaNombre.OBSERVADO
      ? "bg-yellow-100 text-yellow-800"
      : estadoNombre === "EN PROGRESO"
      ? "bg-blue-100 text-blue-800"
      : "bg-gray-100 text-gray-700";

  const temaData = {
    id: tema.id,
    titulo: tema.titulo,
    resumen: tema.resumen,
    objetivos: tema.objetivos,
    objetivosEspecificos: tema.objetivosEspecificos,
    area: {
      id: tema.area?.id || tema.subareas?.[0]?.id || 0,
      nombre: tema.area?.nombre || tema.subareas?.[0]?.nombre || "",
    },
    subareas: tema.subareas || [], 
    asesor: {
      id: (tema.coasesores?.find((a: Coasesor) => a.rol === "Asesor")?.id ?? "") + "",
      nombre:
        tema.coasesores?.find((a: Coasesor) => a.rol === "Asesor")
          ? `${tema.coasesores.find((a: Coasesor) => a.rol === "Asesor")!.nombres} ${tema.coasesores.find((a: Coasesor) => a.rol === "Asesor")!.primerApellido}`
          : "",
    },
  };

  const totalSolicitudes = solicitudes.length;
  const pendientes = solicitudes.filter((s) => s.estadoSolicitud === SolicitudStatus.PENDIENTE).length;
  const aprobadas = solicitudes.filter((s) => s.estadoSolicitud === SolicitudStatus.ACEPTADA).length;
  const rechazadas = solicitudes.filter((s) => s.estadoSolicitud === SolicitudStatus.RECHAZADA).length;

  const formatearFechaHora = (fecha: string) => {
    if (!fecha) return "";
    const date = new Date(fecha);
    const dia = String(date.getDate()).padStart(2, "0");
    const mes = String(date.getMonth() + 1).padStart(2, "0");
    const año = date.getFullYear();
    const horas = String(date.getHours()).padStart(2, "0");
    const minutos = String(date.getMinutes()).padStart(2, "0");
    return `${dia}/${mes}/${año}, ${horas}:${minutos}`;
  };

  const getEstadoBadgeColor = (estado: string) => {
    switch (estado) {
      case "PENDIENTE":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "ACEPTADA":
        return "bg-green-100 text-green-800 border-green-300";
      case "RECHAZADA":
        return "bg-red-100 text-red-800 border-red-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const parsearCambioSubarea = (cambio: string) => {
    const matches = cambio.match(/\|@\|(.*?)\|@\|/g);
    if (matches) {
      return matches.map((m) => m.replace(/\|@\|/g, "")).join(", ");
    }
    return cambio;
  };

  return (
    <div className="w-full px-4 py-8 max-w-7xl">
      <div className="mb-6 flex items-center gap-4">
        <button
          onClick={() => router.push("/alumno/temas")}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-black transition"
        >
          <div className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-md flex items-center justify-center">
            <ChevronLeft className="w-4 h-4" />
          </div>
        </button>
        <div className="inline-flex bg-gray-100 rounded-lg p-1 ml-2">
          <button
            className={`px-5 py-0.5 rounded-md text-sm font-normal transition ${
              tab === "detalle" ? "bg-white shadow text-black" : "text-black/80"
            }`}
            onClick={() => setTab("detalle")}
          >
            Detalle del tema
          </button>
          <button
            className={`px-5 py-0.5 rounded-md text-sm font-normal transition ${
              tab === "historial" ? "bg-white shadow text-black" : "text-black/80"
            }`}
            onClick={() => setTab("historial")}
          >
            Historial
          </button>
          {/* <button
            className={`px-5 py-0.5 rounded-md text-sm font-normal transition ${
              tab === "exposiciones" ? "bg-white shadow text-black" : "text-black/80"
            }`}
            onClick={() => setTab("exposiciones")}
          >
            Información de exposiciones
          </button> */}
        </div>
      </div>

      {tab === "historial" ? (
        <div className="w-full mb-8">
          <HistorialTemaCard idTema={tema.id} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 flex flex-col gap-6">
            {tab === "detalle" && (
              <>
                <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                  <h1 className="text-2xl font-bold mb-2 text-gray-900">
                    {tema.titulo}
                  </h1>
                  <div className="flex items-center gap-3 mb-5">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${estadoColor}`}
                    >
                      {estadoNombre}
                    </span>
                    <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-semibold">
                      #{tema.codigo}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-8 text-sm text-gray-700 mb-2">
                    <div className="flex items-center gap-1">
                      <User className="w-4 h-4 text-gray-500" />
                      <span className="font-semibold">Estudiantes:</span>
                      <span className="ml-1">{nombreTesistas}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <User className="w-4 h-4 text-gray-500" />
                      <span className="font-semibold">Asesores:</span>
                      <span className="ml-1">{nombresAsesores}</span>
                      {coasesores.length > 0 && (
                        <>
                          <User className="w-4 h-4 text-gray-500" />
                          <span className="font-semibold ml-4">Coasesores:</span>
                          <span className="ml-1">{nombresCoasesores}</span>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <span className="font-semibold">Fecha:</span>
                      <span className="ml-1">
                        {tema.fechaCreacion
                          ? new Date(tema.fechaCreacion).toLocaleDateString("es-PE", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })
                          : ""}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                  <div className="font-semibold mb-3 flex items-center gap-2 text-gray-900 text-base">
                    Información del Tema
                  </div>
                  <div className="mb-4">
                    <div className="font-semibold flex items-center gap-2 mb-1 text-gray-800">
                      <FileText className="w-4 h-4" />
                      Resumen del proyecto
                    </div>
                    <div className="text-gray-700 text-sm">{tema.resumen}</div>
                  </div>
                  <div className="mb-4">
                    <div className="font-semibold flex items-center gap-2 mb-1 text-gray-800">
                      <Target className="w-4 h-4" />
                      Objetivos generales del proyecto
                    </div>
                    <div className="text-gray-700 text-sm">{tema.objetivos}</div>
                  </div>
                  <div className="mb-4">
                    <div className="font-semibold flex items-center gap-2 mb-1 text-gray-800">
                      <Target className="w-4 h-4" />
                      Objetivos específicos del proyecto
                    </div>
                    <div className="text-gray-700 text-sm">{tema.objetivosEspecificos}</div>
                  </div>
                  {/* Project Subareas */}
                  <div>
                    <div className="font-semibold flex items-center gap-2 text-gray-800">
                      <Book className="w-4 h-4" />
                      Subáreas del proyecto <InfoTooltip content="Lista de subáreas de conocimiento del tema" />
                    </div>
                    {tema.subareas && tema.subareas.length > 0 ? (
                      <ul style={{ listStyleType: "disc", paddingLeft: "1.5rem" }}>
                        {tema.subareas.map((area) => {
                          const nombre = area.nombre?.trim();
                          if (nombre) {
                            return <li key={area.id}>{nombre}</li>;
                          }
                          return null;
                        })}
                      </ul>
                    ) : (
                      <p>No hay subáreas registradas</p>
                    )}
                  </div>
                </div>

              </>
            )}
          </div>
          {tab === "detalle" && (
            <div className="flex flex-col gap-6">
              <button
                className="bg-red-50 border border-red-200 rounded-2xl p-6 shadow-sm cursor-pointer hover:shadow-md transition"
                onClick={() => setOpenSolicitudesModal(true)}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-red-100 rounded-full p-2">
                    <svg width="24" height="24" fill="none" viewBox="0 0 24 24"><path d="M8 6h8M8 10h8M8 14h5" stroke="#e53e3e" strokeWidth="2" strokeLinecap="round"/></svg>
                  </div>
                  <div className="font-semibold text-lg text-[#0a2342]">Solicitudes del Tema</div>
                </div>
                <div className="flex items-center gap-2 text-3xl font-bold text-[#0a2342]">
                  {loadingSolicitudes ? <span className="text-gray-400 text-base">Cargando...</span> : totalSolicitudes}
                  <span className="text-base font-normal text-gray-500">solicitudes</span>
                </div>
                <div className="flex items-center gap-4 mt-2">
                  <span className="flex items-center gap-1 text-yellow-600 text-sm"><span className="inline-block w-4 h-4"><svg width="16" height="16" fill="none" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" stroke="#d69e2e" strokeWidth="2"/><path d="M8 5v3" stroke="#d69e2e" strokeWidth="2" strokeLinecap="round"/><circle cx="8" cy="11" r="1" fill="#d69e2e"/></svg></span>{pendientes}</span>
                  <span className="flex items-center gap-1 text-green-600 text-sm"><span className="inline-block w-4 h-4"><svg width="16" height="16" fill="none" viewBox="0 0 16 16"><path d="M4 8l3 3 5-5" stroke="#38a169" strokeWidth="2" strokeLinecap="round"/></svg></span>{aprobadas}</span>
                  <span className="flex items-center gap-1 text-red-600 text-sm"><span className="inline-block w-4 h-4"><svg width="16" height="16" fill="none" viewBox="0 0 16 16"><path d="M5 5l6 6M11 5l-6 6" stroke="#e53e3e" strokeWidth="2" strokeLinecap="round"/></svg></span>{rechazadas}</span>
                </div>
                {pendientes > 0 && (
                  <div className="flex flex-start mt-2"><span className="bg-yellow-200 text-yellow-800 px-3 py-1 rounded text-xs font-semibold">Pendiente de respuesta</span></div>
                )}
              </button>

              <Dialog open={openSolicitudesModal} onOpenChange={setOpenSolicitudesModal}>
                <DialogContent className="max-w-[85vw] sm:max-w-[80vw] lg:max-w-[1000px] w-full max-h-[90vh]">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold">Solicitudes del Tema ({totalSolicitudes})</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 overflow-y-auto pr-2 max-h-[calc(90vh-180px)]">
                    {solicitudes.length === 0 && <div className="text-gray-500 text-center py-8">No hay solicitudes registradas.</div>}
                    {solicitudes.map((solicitud) => {
                      const esCambioSubarea = solicitud.tipoSolicitud === SolicitudType.CAMBIO_AREAS || solicitud.tipoSolicitud === SolicitudType.CAMBIO_SUBAREAS;
                      const cambioMostrado = esCambioSubarea ? parsearCambioSubarea(solicitud.cambio) : solicitud.cambio;
                      
                      return (
                        <div 
                          key={solicitud.solicitudId} 
                          className="border border-gray-200 rounded-lg p-5 bg-white shadow-sm"
                        >
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <div className="text-base font-semibold text-gray-900 mb-2">{solicitud.tipoSolicitud}</div>
                              <div className="text-xs text-gray-600 flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {formatearFechaHora(solicitud.fechaCreacion)}
                              </div>
                            </div>
                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${getEstadoBadgeColor(solicitud.estadoSolicitud)}`}>
                              {solicitud.estadoSolicitud}
                            </span>
                          </div>

                          <div className="space-y-3 mb-4">
                            {cambioMostrado && (
                              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                <div className="text-xs font-semibold text-gray-700 mb-2">Cambio propuesto:</div>
                                <div className="text-sm text-gray-900">{cambioMostrado}</div>
                              </div>
                            )}

                            {solicitud.justificacion && (
                              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                <div className="text-xs font-semibold text-gray-700 mb-2">Justificación:</div>
                                <div className="text-sm text-gray-900">{solicitud.justificacion}</div>
                              </div>
                            )}
                          </div>

                          {solicitud.estadoSolicitud !== SolicitudStatus.PENDIENTE && (
                            <div className="mt-4 pt-4 border-t border-gray-200">
                              <div className="text-sm font-semibold text-gray-800 mb-3">Respondido por:</div>
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                  <User className="w-4 h-4 text-gray-600" />
                                  <span className="text-sm font-semibold text-gray-900">
                                    {solicitud.nombreApellidoRevisorSolicitud}
                                  </span>
                                </div>
                                {solicitud.fechaHoraRespuestaSolicitud && (
                                  <div className="text-xs text-gray-600 flex items-center gap-1">
                                    <Clock className="w-4 h-4" />
                                    {formatearFechaHora(solicitud.fechaHoraRespuestaSolicitud)}
                                  </div>
                                )}
                              </div>
                              {solicitud.estadoSolicitud === SolicitudStatus.RECHAZADA && solicitud.respuestaSolicitud && (
                                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                  <div className="text-xs font-semibold text-gray-700 mb-2">Comentario del revisor:</div>
                                  <div className="text-sm text-gray-900">{solicitud.respuestaSolicitud}</div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <DialogFooter>
                    <Button 
                      onClick={() => setOpenSolicitudesModal(false)}
                      className="bg-white hover:bg-gray-100 text-gray-800 border border-gray-300"
                    >
                      Cerrar
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {[EstadoTemaNombre.REGISTRADO, EstadoTemaNombre.EN_PROGRESO, EstadoTemaNombre.PAUSADO].includes(tema.estadoTemaNombre as EstadoTemaNombre) && (
                <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                  <div className="font-semibold mb-2">Acciones Disponibles</div>
                  <Button
                    className="w-full bg-[#ffb347] text-white hover:bg-[#ffac2f] border border-amber-300 shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                    onClick={() => setOpenEditModal(true)}
                  >
                    <Edit className="w-5 h-5" />
                    Editar Tema
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {openEditModal && (
        <EditTemaModal
          open={openEditModal}
          tema={temaData}
          onOpenChange={setOpenEditModal}
          onTemaUpdated={() => {
            recargarSolicitudes();
            setOpenEditModal(false);
          }}
          bloqueosSolicitudes={bloqueosSolicitudes}
          isVerificationLoading={loadingSolicitudes}
        />
      )}
    </div>
  );
}