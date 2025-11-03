"use client";
import {
  SolicitudInscripcionTema,
  SolicitudInscripcionTemaPages,
  SolicitudInscripcionTemasPagesList
} from "@/features/temas/types/solicitudes/entities";
import { EstadoTemaNombre } from "@/features/temas/types/temas/enums";
import { useState } from "react";

export function usePaginationSolicitudInscripcionTemas(initialPagesList: SolicitudInscripcionTemasPagesList, limit: number = 10) {
  const [pagination, setPagination] = useState<SolicitudInscripcionTemasPagesList>(initialPagesList);

  // Permite actualizar una clave específica de un estado
  function replaceStateKey<T extends keyof SolicitudInscripcionTemaPages>(
    state: EstadoTemaNombre,
    key: T,
    value: SolicitudInscripcionTemaPages[T],
  ) {
    setPagination((prev) => ({
      ...prev,
      [state]: { ...prev[state], [key]: value },
    }));
  }

  // Let Add a new Page to a State
  function addNewPage(state: EstadoTemaNombre, page: number, newPage: SolicitudInscripcionTema[]) {
    setPagination((prev) => {
      // Get Prev State or Define a new page
      const prevState = prev[state] ?? {
        pages: {},
        current: page,
        totalCounts: newPage.length,
      };

      // Update State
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
  function getPage(pagesList: SolicitudInscripcionTemasPagesList, state: EstadoTemaNombre): SolicitudInscripcionTema[] {
    console.log(pagesList[state]?.pages[pagesList[state].current]);
    return pagesList[state]?.pages[pagesList[state].current] || [];
  }

  function getTotalPages(pagesList: SolicitudInscripcionTemasPagesList, state: EstadoTemaNombre) {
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

