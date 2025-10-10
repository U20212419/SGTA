import { PagesList } from "../solicitudes/entities";
import { EstadoTemaNombre } from "../temas/enums";

export const pageTexts = {
  title: "Mis Temas",
  description: "Gestión de temas de tesis propuestos y asignados",
  newTemaButton: {
    displayName: "Nuevo Tema",
  },
};

export const tableTexts = {
  [EstadoTemaNombre.INSCRITO]: {
    title: "Temas inscritos",
    description: "Temas de tesis en los que estás inscrito",
    tabLabel: "Inscrito",
    show: true,
  },
  [EstadoTemaNombre.PROPUESTO_LIBRE]: {
    title: "Temas libres",
    description: "Temas de tesis disponibles para postular",
    tabLabel: "Libre",
    show: true,
  },
  [EstadoTemaNombre.PROPUESTO_GENERAL]: {
    title: "Temas de interés",
    description: "Temas de tesis que has marcado como interesantes",
    tabLabel: "Interesante",
    show: true,
  },
  [EstadoTemaNombre.PAUSADO]: {
    title: "Temas de interés",
    description: "Temas de tesis que has marcado como pausado",
    tabLabel: "Pausado",
    show: true,
  },
  [EstadoTemaNombre.FINALIZADO]: {
    title: "Temas finalizados",
    description: "Temas de tesis que has marcado como finalizado",
    tabLabel: "Finalizado",
    show: true,
  },
  [EstadoTemaNombre.PENDIENTE_ELIMINACION]: {
    title: "Temas pendientes de eliminación",
    description: "Temas de tesis que se han solicitado para eliminación",
    tabLabel: "Pendiente Eliminación",
    show: true,
  },
};

export const initialPagination: PagesList = {
  [EstadoTemaNombre.INSCRITO]: {
    pages: {},
    current: 1,
    totalCounts: 0,
  },
  [EstadoTemaNombre.PROPUESTO_LIBRE]: {
    pages: {},
    current: 1,
    totalCounts: 0,
  },
  [EstadoTemaNombre.PROPUESTO_GENERAL]: {
    pages: {},
    current: 1,
    totalCounts: 0,
  },
};
