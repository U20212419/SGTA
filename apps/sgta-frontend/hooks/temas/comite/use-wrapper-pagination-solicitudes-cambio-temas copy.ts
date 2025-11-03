import { pageSolicitudesCambioTemaTexts } from "@/features/temas/types/solicitudes/constants";
import {
  listarSolicitudesCambioTemasPorEstadoCriterioBusqueda,
} from "@/features/temas/types/solicitudes/data";

import { useCallback, useState } from "react";
import { StatusSolicitudCambioTema } from "@/features/temas/types/solicitudes/enums";
import { usePaginationSolicitudCambioTemas } from "@/features/comite/hooks/use-pagination-solicitud-cambio-tema";

const LIMIT = 8;
const FETCH_ALL_PAGES = true;

export function useWrapperPaginationSolicitudesCambioTemas() {
  const [estadoSolicitud, setEstadoSolicitud] = useState<StatusSolicitudCambioTema>(
    StatusSolicitudCambioTema.PENDIENTE,
  );
  const [loading, setLoading] = useState(false);

  const {
    pagination,
    setPagination,
    replaceStateKey,
    addNewPage,
    getPage,
    getTotalPages,
  } = usePaginationSolicitudCambioTemas(pageSolicitudesCambioTemaTexts.initialPagesList, LIMIT);


  const fetchFirstPageAndSetTotalCounts = useCallback(async () => {
      setLoading(true);
      try {
        await fetchTotalCountsAndFirstPages();
      } catch (error) {
        console.error("No se pudo cargar las carreras del usuario: " + error);
      } finally {
        setLoading(false);
      }
    }, []);

  // ---- fetchPage: carga una sola página ----
  const fetchPage = useCallback(
    async (
      state: StatusSolicitudCambioTema,
      page: number
    ) => {
      setLoading(true);
      try {
        const data = await listarSolicitudesCambioTemasPorEstadoCriterioBusqueda(
          state,
          LIMIT,
          (page - 1) * LIMIT,
        );
        addNewPage(state, page, data);
      } catch (err) {
        console.error("Error loading data", err);
      } finally {
        setLoading(false);
      }
    },
    [addNewPage],
  );

  const fetchTotalCountsAndFirstPages = useCallback(async () => {
    setLoading(true);
    try {
      const estadosConPages: StatusSolicitudCambioTema[] = Object.keys(
        pagination,
      ) as StatusSolicitudCambioTema[];

      // Pedimos todos los items por estado (hasta 2000) y luego construimos primera página y totalCounts
      const solicitudesLists = await Promise.all(
        estadosConPages.map((state) =>
          listarSolicitudesCambioTemasPorEstadoCriterioBusqueda(state, 2000, 0),
        ),
      );
      estadosConPages.forEach((state, idx) => {
        const countList = solicitudesLists[idx].length;
        replaceStateKey(state, "totalCounts", countList);
        addNewPage(state, 1, solicitudesLists[idx].slice(0, LIMIT));
      });
    } catch (err) {
      console.error("Error loading total counts and First pages: ", err);
    } finally {
      setLoading(false);
    }
  }, [pagination, replaceStateKey, addNewPage]);

  const handlePageChange = useCallback(
    (newPage: number) => {
      replaceStateKey(estadoSolicitud, "current", newPage);
      const existingPage = pagination[estadoSolicitud]?.pages?.[newPage];
      if (!existingPage?.length) {
        if (FETCH_ALL_PAGES) fetchAllPagesState(estadoSolicitud, newPage);
        else fetchPage(estadoSolicitud, newPage);
      }
    },
    [pagination, fetchPage],
  );

  const handleTabChange = useCallback(
    (
      state: StatusSolicitudCambioTema
    ) => {
      setEstadoSolicitud(state);
      if (!pagination[state]) return;
      const currentPage = pagination[state].current;
      const existingPage = pagination[state]?.pages?.[currentPage];
      if (!existingPage?.length) {
        if (FETCH_ALL_PAGES) {
          fetchAllPagesState(state, currentPage);
        } else {
          fetchPage(state, currentPage);
        }
      }
    },
    [pagination, fetchPage],
  );


  const fetchAllPagesState = useCallback(
    async (
      state: StatusSolicitudCambioTema,
      current = 1
    ) => {
      setLoading(true);
      try {
        const data = await listarSolicitudesCambioTemasPorEstadoCriterioBusqueda(state, 2000, 0);
        replaceStateKey(state, "totalCounts", data.length);

        let page = 1;
        while (true) {
          const offset = (page - 1) * LIMIT;
          const newPage = data.slice(offset, offset + LIMIT);
          if (!newPage || newPage.length === 0) break;
          addNewPage(state, page, newPage);
          page++;
        }
        replaceStateKey(state, "current", current ?? 1);
      } catch (err) {
        console.error("Error loading data", err);
      } finally {
        setLoading(false);
      }
    },
    [replaceStateKey, addNewPage],
  );


  return {
    estadoSolicitud,
    setEstadoSolicitud,
    loading,
    pagination,
    getPage,
    getTotalPages,
    handlePageChange,
    handleTabChange,
    fetchFirstPageAndSetTotalCounts,
    setPagination,
    fetchAllPagesState,
    LIMIT,
  };
}