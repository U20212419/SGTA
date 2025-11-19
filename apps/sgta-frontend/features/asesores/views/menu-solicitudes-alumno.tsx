"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { solicitudesItems } from "../components/menu-solicitudes/solicitudes-items";
import axiosInstance from "@/lib/axios/axios-instance";
import { InfoTooltip } from "@/components/custom/info-tooltip";
import { Loader2 } from "lucide-react";

const solicitudes = solicitudesItems;

interface PermisosSolicitudesInterface {
  hayTemasVigentes: boolean;
  haySolicitudesCambioAsesorPendientes: boolean;
  haySolicitudesCeseTemaPendientes: boolean;
}

const permisosSolicitudesInterfaceInitial = {
  hayTemasVigentes: false,
  haySolicitudesCambioAsesorPendientes: false,
  haySolicitudesCeseTemaPendientes: false,
};

export default function SolicitudesAcademicas() {
  const [permisos, setPermisos] = useState<PermisosSolicitudesInterface>(
    permisosSolicitudesInterfaceInitial
  );
  const [loadingPermisos, setLoadingPermisos] = useState(false);
  const [errorPermisos, setErrorPermisos] = useState(false);

  useEffect(() => {
    const fetchPermisos = async () => {
      try {
        setLoadingPermisos(true);

        const { data } = await axiosInstance.get<PermisosSolicitudesInterface>(
          "/solicitudes/verificarPermisoSolicitudesAcademicasEstudiante"
        );
        setPermisos(data);
      } catch (error) {
        setErrorPermisos(true);
      } finally {
        setLoadingPermisos(false);
      }
    };
    fetchPermisos();
  }, []);

  const botonDesabilitadoPorPermiso = (tipoSolicitud: string): boolean => {
    if (errorPermisos || !permisos.hayTemasVigentes) return true;

    switch (tipoSolicitud) {
      case "cambio-asesor":
        return permisos.haySolicitudesCambioAsesorPendientes;
      case "cese-tema":
        return permisos.haySolicitudesCeseTemaPendientes;
      default:
        return false;
    }
  };

  const obtenerMensajePermiso = (tipoSolicitud: string): string => {
    if (errorPermisos) {
      return "Error en la verificación de permisos para realizar solicitud";
    }
    if (!permisos.hayTemasVigentes) {
      return "El alumno no posee temas inscritos";
    }

    switch (tipoSolicitud) {
      case "cambio-asesor":
        return permisos.haySolicitudesCambioAsesorPendientes
          ? "El alumno posee una solicitud de cambio de asesor pendiente registrada"
          : "";
      case "cese-tema":
        return permisos.haySolicitudesCeseTemaPendientes
          ? "El alumno posee una solicitud de cese de tema pendiente registrada"
          : "";
      default:
        return "";
    }
  };

  const esBotonRegistro = (label: string): boolean => {
    return ["Registrar solicitud de cambio de asesor", "Registrar solicitud de cese de tema"].includes(label);
  };

  return (
    <div className="container mx-auto py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Solicitudes Académicas</h1>
        <p className="text-muted-foreground">
          Gestiona y realiza seguimiento a tus solicitudes académicas.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {solicitudes.map((solicitud) => {
          const Icon = solicitud.icono;
          const mostrarTooltip = !loadingPermisos && botonDesabilitadoPorPermiso(solicitud.id);
          const mensajePermiso = obtenerMensajePermiso(solicitud.id);

          return (
            <div
              key={solicitud.id}
              className="border border-gray-200 rounded-lg px-6 py-6 flex flex-col justify-between h-64 relative"
            >
              {mostrarTooltip && mensajePermiso && (
                <div className="absolute top-4 right-4">
                  <InfoTooltip iconClassName="text-yellow-800" content={mensajePermiso} />
                </div>
              )}

              <div className="flex items-start gap-4 text-left">
                <div className="mt-1">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{solicitud.nombre}</h3>
                  <p className="text-sm text-muted-foreground">
                    {solicitud.descripcion}
                  </p>
                </div>
              </div>

              <div className="space-y-3 mt-4">
                {solicitud.acciones.map((accion, index) => {
                  const AccionIcon = accion.icono;
                  const esRegistro = esBotonRegistro(accion.label);
                  const estaDeshabilitado = esRegistro && !loadingPermisos && botonDesabilitadoPorPermiso(solicitud.id);

                  return (
                    <Button
                      key={index}
                      variant={accion.variante}
                      className="w-full justify-start"
                      disabled={estaDeshabilitado || (esRegistro && loadingPermisos)}
                      asChild={!estaDeshabilitado && !loadingPermisos}
                    >
                      {loadingPermisos && esRegistro ? (
                        <div className="flex items-center">
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Verificando permisos...
                        </div>
                      ) : (
                        <Link href={accion.ruta} className="flex items-center">
                          <AccionIcon className="h-4 w-4 mr-2" />
                          {accion.label}
                        </Link>
                      )}
                    </Button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}