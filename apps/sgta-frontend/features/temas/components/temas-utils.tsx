import { Tipo } from "@/features/temas/types/inscripcion/enums";
import { EstadoTemaNombre } from "@/features/temas/types/temas/enums";


export const getBadgeClass = (estado: string | null | undefined): string => {
    const key = estado ?? "";
    const badgeClasses: Record<string, string> = {
      [Tipo.LIBRE]: "bg-purple-100 text-purple-800 hover:bg-purple-100",
      [EstadoTemaNombre.PREINSCRITO]: "bg-orange-100 text-orange-800 hover:bg-orange-100",
      [Tipo.INTERESADO]: "bg-blue-100 text-blue-800 hover:bg-blue-100",
      [Tipo.PENDIENTE_ELIMINACION]: "bg-red-100 text-red-800 hover:bg-red-100",
      [EstadoTemaNombre.EN_PROGRESO]: "bg-gray-100 text-gray-800 hover:bg-gray-100",
      [EstadoTemaNombre.REGISTRADO]: "bg-green-100 text-green-800 hover:bg-green-100",
      [EstadoTemaNombre.INSCRITO]: "bg-purple-100 text-purple-800 hover:bg-purple-100",
      [EstadoTemaNombre.RECHAZADO]: "bg-red-100 text-red-800 hover:bg-red-100",
      [EstadoTemaNombre.FINALIZADO]: "bg-gray-100 text-gray-800 hover:bg-gray-100",
      [EstadoTemaNombre.OBSERVADO]: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
    };

    return badgeClasses[key] || "bg-green-100 text-green-800 hover:bg-green-100";
  };

export const getTooltipText = (estado: string | null | undefined): string => {
    const key = estado ?? "";
    const badgeClasses: Record<string, string> = {
      [Tipo.LIBRE]: "Tema propuesto por asesor para que los alumnos postulen",
      [EstadoTemaNombre.PREINSCRITO]: "Tema propuesto por estudiante cuenta con asesor aceptado",
      [Tipo.PENDIENTE_ELIMINACION]: "Tema en proceso de eliminación a espera del coordinador",
      [EstadoTemaNombre.EN_PROGRESO]: "Tema iniciado y en desarrollo durante el ciclo",
      [EstadoTemaNombre.REGISTRADO]: "Tema aprobado por coordinador",
      [EstadoTemaNombre.INSCRITO]: "Tema inscrito con asesor con detalles formalizados",
      [EstadoTemaNombre.RECHAZADO]: "Tema propuesto que ha sido rechazado por coordinador de tesis",
      [EstadoTemaNombre.FINALIZADO]: "Tema que ha finalizado su proceso de evaluación",
      [EstadoTemaNombre.OBSERVADO]: "Tema que requiere correcciones o ajustes para su aprobación",
    };

    return badgeClasses[key] || "bg-green-100 text-green-800 hover:bg-green-100";
  };