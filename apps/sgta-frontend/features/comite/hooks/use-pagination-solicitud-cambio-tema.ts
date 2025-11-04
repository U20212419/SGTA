"use client";
import {
  SolicitudCambioTemaPages,
  SolicitudCambioTemasPagesList,
  SolicitudGeneral,
} from "@/features/temas/types/solicitudes/entities";
import { StatusSolicitudCambioTema } from "@/features/temas/types/solicitudes/enums";

import { useState } from "react";

export function usePaginationSolicitudCambioTemas(initialPagesList: SolicitudCambioTemasPagesList, limit: number = 10) {
  const [pagination, setPagination] = useState<SolicitudCambioTemasPagesList>(initialPagesList);

  // Permite actualizar una clave específica de un estado
  function replaceStateKey<T extends keyof SolicitudCambioTemaPages>(
    state: StatusSolicitudCambioTema,
    key: T,
    value: SolicitudCambioTemaPages[T],
  ) {
    setPagination((prev) => ({
      ...prev,
      [state]: { ...prev[state], [key]: value },
    }));
  }

  // Seteado de pagina
  function addNewPage(state: StatusSolicitudCambioTema, page: number, newPage: SolicitudGeneral[]) {
    setPagination((prev) => {
      // Obtener nueva pagina
      const prevState = prev[state] ?? {
        pages: {},
        current: page,
        totalCounts: newPage.length,
      };

      // Actualizar estado de pagina
      return {
        ...prev,
        [state]: {
          ...prevState,
          pages: {
            ...prevState.pages,
            [page]: newPage,
          },
          current: page,
        },
      };
    });
  }


  // Obtener la página actual de un estado
  function getPage(pagesList: SolicitudCambioTemasPagesList, state: StatusSolicitudCambioTema): SolicitudGeneral[] {
    return pagesList[state]?.pages[pagesList[state].current] || [];
  }

  function getTotalPages(pagesList: SolicitudCambioTemasPagesList, state: StatusSolicitudCambioTema) {
    if (limit === 0 || !pagesList[state]) return 0;
    return Math.ceil(pagesList[state].totalCounts / limit);
  }

  return {
    pagination,
    setPagination,
    replaceStateKey,
    addNewPage,
    getPage,
    getTotalPages,
  };
}

