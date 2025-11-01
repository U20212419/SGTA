import { pageSolicitudesInscripcionTemaTexts } from "@/features/temas/types/solicitudes/constants";
import {
  fetchCarrerasMiembroComite,
  listarSolicitudesInscripcionTemasPorCarrera,
} from "@/features/temas/types/solicitudes/data";
import { EstadoTemaNombre } from "@/features/temas/types/temas/enums";
import { useCallback, useState } from "react";
import { usePaginationSolicitudInscripcionTemas } from "../../../features/comite/hooks/use-pagination-solicitud-inscripcion-tema";

const LIMIT = 8;
const FETCH_ALL_PAGES = true;

export function useWrapperPaginationSolicitudesInscripcionTemas() {
  const [estadoTema, setEstadoTema] = useState<EstadoTemaNombre>(
    EstadoTemaNombre.INSCRITO,
  );
  const [loading, setLoading] = useState(false);
  const [carrerasIds, setCarrerasIds] = useState<number[]>([]);
  const {
    pagination: solicitudesInscripcionTemas,
    setPagination,
    replaceStateKey,
    addNewPage,
    getPage,
    getTotalPages,
  } = usePaginationSolicitudInscripcionTemas(pageSolicitudesInscripcionTemaTexts.initialPagesList, LIMIT);

  // Cargar carreras y la primera página de cada estado
  const fetchFirstPageAndSetTotalCounts = useCallback(async () => {
    setLoading(true);
    try {
      const carreras = await fetchCarrerasMiembroComite();
      const ids = (carreras || []).map((c) => c.id);
      setCarrerasIds(ids);

      if (ids.length > 0) {
        await fetchTotalCountsAndFirstPages(ids);
      }
    } catch (error) {
      console.error("No se pudo cargar las carreras del usuario: " + error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Cargar una página específica
  const fetchPage = useCallback(
    async (
      state: EstadoTemaNombre,
      page: number,
      carrerasIdsParam?: number[],
    ) => {
      setLoading(true);
      try {
        const ids = carrerasIdsParam || carrerasIds;
        if (ids && ids.length > 0) {
          const data = await listarSolicitudesInscripcionTemasPorCarrera(
            ids[0], // TODO: Validar si se debe usar solo el primero
            state,
            LIMIT,
            (page - 1) * LIMIT, // Offset
          );
          addNewPage(state, page, data);
        }
      } catch (err) {
        console.error("Error loading data", err);
      } finally {
        setLoading(false);
      }
    },
    [carrerasIds, addNewPage],
  );


  const getOrFetchCarrerasIds = useCallback(
    async () => {
      try {
        let ids = carrerasIds;
        if (!ids?.length) {
          const carreras = await fetchCarrerasMiembroComite();
          ids = (carreras || []).map((c) => c.id);
          setCarrerasIds(ids);
        }
        return ids;
      } catch (err) {
        console.error("Error loading carreras: ", err);
      }
    }, [carrerasIds]
  );


  // Cargar los conteos y la primera página de cada estado
  const fetchTotalCountsAndFirstPages = useCallback(
    async (ids: number[]) => {
      setLoading(true);
      try {
        const estadosConPages: EstadoTemaNombre[] = Object.keys(
          solicitudesInscripcionTemas,
        ) as EstadoTemaNombre[];

        const temasLists = await Promise.all(
          estadosConPages.map((state) =>
            listarSolicitudesInscripcionTemasPorCarrera(ids[0], state, 2000, 0),
          ),
        );

        estadosConPages.forEach((state, idx) => {
          // Set Count
          const countList = temasLists[idx].length;
          replaceStateKey(state, "totalCounts", countList);

          // Set First Status Page
          addNewPage(state, 1, temasLists[idx].slice(0, LIMIT));
        });
      } catch (err) {
        console.error("Error loading total counts and First pages: ", err);
      } finally {
        setLoading(false);
      }
    },
    [solicitudesInscripcionTemas, replaceStateKey, addNewPage],
  );

  // Cambiar de página
  const handlePageChange = useCallback(
    (newPage: number) => {
      replaceStateKey(estadoTema, "current", newPage);
      const existingPage = solicitudesInscripcionTemas[estadoTema]?.pages?.[newPage];
      if (!existingPage?.length) {
        if (FETCH_ALL_PAGES) fetchAllPagesState(estadoTema, newPage);
        else fetchPage(estadoTema, newPage);
      }
    },
    [estadoTema, solicitudesInscripcionTemas, fetchPage, replaceStateKey],
  );

  // Cambiar de tab/estado
  const handleTabChange = useCallback(
    (state: EstadoTemaNombre) => {
      setEstadoTema(state);
      if (!solicitudesInscripcionTemas[state]) return;
      const currentPage = solicitudesInscripcionTemas[state].current;
      const existingPage = solicitudesInscripcionTemas[state]?.pages?.[currentPage];
      if (!existingPage?.length) {
        if (FETCH_ALL_PAGES) fetchAllPagesState(state, currentPage);
        else fetchPage(state, currentPage);
      }
    },
    [solicitudesInscripcionTemas, fetchPage],
  );
  


  const fetchAllPagesState = useCallback(
    async (
      state: EstadoTemaNombre,
      current?: number
    ) => {
      setLoading(true);
      try {
        // Get Carrera Id
        const ids = await getOrFetchCarrerasIds();

        // Fetch all pages per State
        if (ids && ids.length > 0) {
          const data = await listarSolicitudesInscripcionTemasPorCarrera(ids[0], state, 2000, 0);
          // Set TotalCounts
          replaceStateKey(state, "totalCounts", data.length);

          // Set Pages
          let page = 1;
          while (true) {
            const offset = (page - 1) * LIMIT;
            const newPage = data.slice(offset, offset + LIMIT);
            if (!newPage || newPage.length === 0) break;
            addNewPage(state, page, newPage);
            page++;
          }
          // Set current page
          replaceStateKey(state, "current", current ?? 1);
        }
      } catch (err) {
        console.error("Error loading data", err);
      } finally {
        setLoading(false);
      }
    },
    [getOrFetchCarrerasIds, replaceStateKey, addNewPage],
  );

  return {
    estadoTema,
    setEstadoTema,
    loading,
    carrerasIds,
    solicitudesInscripcionTemas,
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

