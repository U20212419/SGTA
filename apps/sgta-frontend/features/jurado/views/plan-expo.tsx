"use client";

import { isSameDay } from "date-fns";
import { CalendarOff } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import BackButton from "@/components/ui/back-button";
import { getAuthToken } from "@/features/auth";
import GeneralPlanificationExpo from "@/features/jurado/components/PlanificationComponents/general-planificacion-expo";
import {
  getEtapaFormativaIdByExposicionId,
  listarAreasConocimientoPorExposicion,
  listarBloquesHorariosExposicion,
  listarEstadoPlanificacionPorExposicion,
  listarJornadasExposicionSalasByExposicion,
  listarTemasCicloActualXEtapaFormativa,
} from "@/features/jurado/services/data";

import { ExposicionEtapaFormativaDTO } from "../dtos/ExposicionEtapaFormativaDTO";
import { JornadaExposicionDTO } from "../dtos/JornadExposicionDTO";
import {
  AreaEspecialidad,
  EstadoPlanificacion,
  Tema,
  TimeSlot,
} from "../types/jurado.types";
import { transformarJornada } from "../utils/transformar-jornada";

type Props = {
  exposicionId: number;
};

export default function PlanExpo({ exposicionId }: Props) {
  // loading & error
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // data states
  const [estadoPlanificacion, setEstadoPlanificacion] =
    useState<EstadoPlanificacion | null>(null);
  const [exposicionEtapaFormativaDTO, setExposicionEtapaFormativaDTO] =
    useState<ExposicionEtapaFormativaDTO | null>(null);
  const [temas, setTemas] = useState<Tema[]>([]);
  const [jornadasSalas, setJornadasSalas] = useState<any[]>([]);
  const [areasEspecialidad, setAreasEspecialidad] = useState<
    AreaEspecialidad[]
  >([]);
  const [bloquesList, setBloquesList] = useState<TimeSlot[]>([]);

  useEffect(() => {
    // Esperar a tener token (en cliente) para no hacer llamadas protegidas en SSR
    const token = getAuthToken();
    if (!token || !exposicionId) {
      return;
    }

    let mounted = true;
    setLoading(true);
    setError(null);

    (async () => {
      try {
        const estado = await listarEstadoPlanificacionPorExposicion(
          exposicionId,
        );

        const expoEtapa =
          await getEtapaFormativaIdByExposicionId(exposicionId);

        // Si no hay etapa formativa, no continúes con cargas dependientes
        let temasResp: Tema[] = [];
        if (expoEtapa?.etapaFormativaId != null) {
          temasResp = await listarTemasCicloActualXEtapaFormativa(
            expoEtapa.etapaFormativaId,
            exposicionId,
          );
        }

        const jornadas = await listarJornadasExposicionSalasByExposicion(
          exposicionId,
        );
        const areas = await listarAreasConocimientoPorExposicion(exposicionId);
        const bloques = await listarBloquesHorariosExposicion(exposicionId);

        if (!mounted) return;

        setEstadoPlanificacion(estado);
        setExposicionEtapaFormativaDTO(expoEtapa);
        setTemas(temasResp);
        setJornadasSalas(jornadas);
        setAreasEspecialidad(areas);
        setBloquesList(bloques);
      } catch (e) {
        let errorMessage = "Error al cargar datos";

        if (e instanceof Error) {
          errorMessage = e.message;
        }

        console.error("Error cargando datos de PlanExpo:", e);
        setError(errorMessage);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [exposicionId]);

  // Derivados (memoizados)
  const days = useMemo<JornadaExposicionDTO[]>(() => {
    const daysSinfiltrar: JornadaExposicionDTO[] =
      (jornadasSalas ?? []).map(transformarJornada);

    return daysSinfiltrar
      .reduce<JornadaExposicionDTO[]>((acc, curr) => {
        const yaExiste = acc.some((item) => isSameDay(item.fecha, curr.fecha));
        return yaExiste ? acc : [...acc, curr];
      }, [])
      .sort((a, b) => a.fecha.getTime() - b.fecha.getTime());
  }, [jornadasSalas]);

  const bloquesOrdenados = useMemo<TimeSlot[]>(() => {
    return [...(bloquesList ?? [])].sort((a, b) => a.key.localeCompare(b.key));
  }, [bloquesList]);

  const temasAsignados = useMemo<Record<string, Tema>>(() => {
    return (bloquesList ?? []).reduce((acc, bloque) => {
      if (bloque.expo?.id != null) {
        acc[bloque.key] = bloque.expo;
      }
      return acc;
    }, {} as Record<string, Tema>);
  }, [bloquesList]);

  const temasSinAsignar = useMemo<Tema[]>(() => {
    return (temas ?? []).filter(
      (t) => !Object.values(temasAsignados).some((asig) => asig.id === t.id),
    );
  }, [temas, temasAsignados]);

  // Loading / Error UI
  if (loading) {
    return (
      <div className="h-fit w-full flex flex-col gap-4">
        <div className="text-3xl font-bold flex gap-4 items-center justify-between">
          <div className="flex gap-4 items-center">
            <BackButton backUrl="/coordinador/exposiciones" />
            <h1 className="text-2xl font-bold">Planificador de exposiciones</h1>
          </div>
        </div>
        <div className="p-6 text-gray-500">Cargando…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-fit w-full flex flex-col gap-4">
        <div className="text-3xl font-bold flex gap-4 items-center justify-between">
          <div className="flex gap-4 items-center">
            <BackButton backUrl="/coordinador/exposiciones" />
            <h1 className="text-2xl font-bold">Planificador de exposiciones</h1>
          </div>
        </div>
        <div className="p-6 text-red-500">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="h-fit w-full flex flex-col gap-4">
      {estadoPlanificacion && estadoPlanificacion.nombre !== "Sin planificar" ? (
        <>
          <div className="text-3xl font-bold flex gap-4 items-center justify-between">
            <div className="flex gap-4 items-center">
              <BackButton backUrl="/coordinador/exposiciones" />
              <h1 className="text-2xl font-bold">Planificador de exposiciones</h1>
            </div>
            <h2 className="text-xl font-bold">
              {`${exposicionEtapaFormativaDTO?.nombreExposicion} / ${exposicionEtapaFormativaDTO?.nombreEtapaFormativa}`}
            </h2>
          </div>

          <GeneralPlanificationExpo
            temas={temas}
            temasSinAsignar={temasSinAsignar}
            temasAsignados={temasAsignados}
            areasEspecialidad={areasEspecialidad}
            days={days}
            bloques={bloquesOrdenados}
            exposicionId={exposicionId}
            estado={estadoPlanificacion}
          />
        </>
      ) : (
        <div className="flex flex-col items-center justify-center text-gray-500">
          <CalendarOff className="w-16 h-16 mb-4" />
          <p className="text-base font-medium">Planificacion no disponible</p>
          <div className="mt-4">
            <BackButton backUrl="/coordinador/exposiciones">Regresar</BackButton>
          </div>
        </div>
      )}
    </div>
  );
}
