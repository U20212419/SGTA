import { EstadoTemaNombre } from "../temas/enums";
import { PagesList, SolicitudInscripcionTemasPagesList } from "./entities";

const initialPagesListTemas: PagesList = {
  [EstadoTemaNombre.INSCRITO]: {
    pages: {},
    current: 1,
    totalCounts: 0,
  },
  [EstadoTemaNombre.OBSERVADO]: {
    pages: {},
    current: 1,
    totalCounts: 0,
  },
  [EstadoTemaNombre.RECHAZADO]: {
    pages: {},
    current: 1,
    totalCounts: 0,
  },
  [EstadoTemaNombre.REGISTRADO]: {
    pages: {},
    current: 1,
    totalCounts: 0,
  },
};

const initialPagesListSolicitudesInscripcionTema: SolicitudInscripcionTemasPagesList = {
  [EstadoTemaNombre.INSCRITO]: {
    pages: {},
    current: 1,
    totalCounts: 0,
  },
  [EstadoTemaNombre.OBSERVADO]: {
    pages: {},
    current: 1,
    totalCounts: 0,
  },
  [EstadoTemaNombre.RECHAZADO]: {
    pages: {},
    current: 1,
    totalCounts: 0,
  },
  [EstadoTemaNombre.REGISTRADO]: {
    pages: {},
    current: 1,
    totalCounts: 0,
  },
};

export const pageTemasTexts = {
  states: {
    [EstadoTemaNombre.INSCRITO]: {
      label: "Pendientes",
      title: "Solicitudes Pendientes",
      description: "Solicitudes de aprobación de tema que requieren aprobación",
      show: true,
    },
    [EstadoTemaNombre.OBSERVADO]: {
      label: "Observadas",
      title: "Solicitudes Observadas",
      description: "Solicitudes de aprobación de tema que quedaron observadas",
      show: true,
    },
    [EstadoTemaNombre.REGISTRADO]: {
      label: "Aprobadas",
      title: "Solicitudes Aprobadas",
      description: "Solicitudes de aprobación de tema que han sido aprobadas",
      show: true,
    },
    [EstadoTemaNombre.RECHAZADO]: {
      label: "Rechazadas",
      title: "Solicitudes Rechazadas",
      description: "Solicitudes de aprobación de tema que han sido rechazadas",
      show: true,
    },
  },
  searhbar: {
    placeholder: "Buscar por título, tesis o solicitante ...",
  },
  initialPagesList: initialPagesListTemas,
};

export const pageSolicitudesInscripcionTemaTexts = {
  states: {
    [EstadoTemaNombre.INSCRITO]: {
      label: "Pendientes",
      title: "Solicitudes Pendientes",
      description: "Solicitudes de aprobación de tema que requieren aprobación",
      show: true,
    },
    [EstadoTemaNombre.OBSERVADO]: {
      label: "Observadas",
      title: "Solicitudes Observadas",
      description: "Solicitudes de aprobación de tema que quedaron observadas",
      show: true,
    },
    [EstadoTemaNombre.REGISTRADO]: {
      label: "Aprobadas",
      title: "Solicitudes Aprobadas",
      description: "Solicitudes de aprobación de tema que han sido aprobadas",
      show: true,
    },
    [EstadoTemaNombre.RECHAZADO]: {
      label: "Rechazadas",
      title: "Solicitudes Rechazadas",
      description: "Solicitudes de aprobación de tema que han sido rechazadas",
      show: true,
    },
  },
  searhbar: {
    placeholder: "Buscar por título, tesis o solicitante ...",
  },
  initialPagesList: initialPagesListSolicitudesInscripcionTema,
};

export const pageSolitudesTexts = {
  states: {},
  searchbar: {
    placeholder: "Buscar por nombre de solicitud ...",
  },
  initialPagesList: null,
};

