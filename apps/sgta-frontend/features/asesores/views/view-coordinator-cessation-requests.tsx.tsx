"use client";
import { Card } from "@/components/ui/card";
import { useCessationRequestSearchCriteriaStore } from "@/features/asesores/store/cessation-request-filters";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import CessationRequestHistoryTable from "@/features/asesores/components/cessation-request/list-approved-rejected-requests";
import PendingAssessorChangeRequestsList from "@/features/asesores/components/cessation-request/list-pending-requests";
import { NotCessationRequestFound } from "@/features/asesores/components/cessation-request/not-cessation-request-found";
import CessationRequestPagination from "@/features/asesores/components/cessation-request/pagination-cessation-request";
import RequestSearchFilters from "@/features/asesores/components/cessation-request/search-filters-request-list";
import { useRequestTerminationList } from "@/features/asesores/queries/cessation-request";
import {
  CessationRequestFrontendStatusFilter,
  ICessationRequestDataTransformed,
  IRequestTerminationConsultancyListSearchCriteria,
} from "@/features/asesores/types/cessation-request";
import { Loader2 } from "lucide-react";

import ApproveCessationModal from "@/features/asesores/components/cessation-request/modals/ApproveCessationModal";
import CessationRequestDetailModal from "@/features/asesores/components/cessation-request/modals/CessationRequestDetailModal";
import RejectCessationModal from "@/features/asesores/components/cessation-request/modals/RejectCessationModal";
import { usePathname, useRouter } from "next/navigation";
import ReassignAdvisorModal from "../components/cessation-request/modals/ReassignAdvisorModal";
import { AreaTematica, SubAreaTematica } from "@/features/asesores/types/perfil/entidades";
import { CicloVigencia } from "@/features/temas/types/solicitudes/entities";
import { listarTodosLosCiclosIndicaVigentes } from "@/features/temas/types/solicitudes/data";
import { getAreasConocimientoAsociadosRol, getSubAreasConocimientoAsociadosRol } from "@/features/asesores/services/cese-tema-services";

type ModalOptionType = "detail" | "denny" | "accept" | "propose_reassign" | null;

interface ModalState {
  id: number | null;
  option: ModalOptionType;
  openModal: boolean;
  requestData?: ICessationRequestDataTransformed;
}

const Page = () => {
  const {
    criterioBusqueda,
    page,
    size,
    status,
    areaConocimientoId,
    subareaConocimientoId,
    cicloId,
    setCriterioBusqueda,
    setPage,
    setSize,
    setStatusTabFilter,
    setAreaConocimientoId,
    setSubareaConocimientoId,
    setCicloId,
    resetFilters,
  } = useCessationRequestSearchCriteriaStore();
  
  const router = useRouter();
  const pathname = usePathname();

  const initialModalState: ModalState = {
    id: null,
    option: null,
    openModal: false,
    requestData: undefined,
  };
  const [modalController, setModalController] = useState<ModalState>(initialModalState);

  const [todasLasAreas, setTodasLasAreas] = useState<AreaTematica[]>([]);
  const [todasLasSubAreas, setTodasLasSubAreas] = useState<SubAreaTematica[]>([]);
  const [todosLosCiclos, setTodosLosCiclos] = useState<CicloVigencia[]>([]);
  const [filtersLoading, setFiltersLoading] = useState(true);
  const [ciclosLoading, setCiclosLoading] = useState(true);

  useEffect(() => {
    const loadCiclos = async () => {
      setCiclosLoading(true);
      try {
        const ciclos = await listarTodosLosCiclosIndicaVigentes();
        setTodosLosCiclos(ciclos);
        const primerCicloVigente = ciclos.find((c) => c.esVigente);
        if (primerCicloVigente) {
          setCicloId(primerCicloVigente.id);
        } else {
          setCicloId(0);
        }
      } catch (error) {
        console.error("Error al cargar ciclos:", error);
        setTodosLosCiclos([]);
        setCicloId(0);
      } finally {
        setCiclosLoading(false);
      }
    };
    loadCiclos();
  }, [setCicloId]);

  useEffect(() => {
    const loadAllFilters = async () => {
      setFiltersLoading(true);
      try {
        const areasTematicas = await getAreasConocimientoAsociadosRol();
        const areasConTodas: AreaTematica[] = [
          { idArea: 0, nombre: "Todas las áreas" },
          ...areasTematicas,
        ];
        setTodasLasAreas(areasConTodas);

        const todasSubAreas = await getSubAreasConocimientoAsociadosRol(0);
        const subareasConTodas: SubAreaTematica[] = [
          { id: 0, nombre: "Todas las subáreas", areaTematicaId: 0 },
          ...todasSubAreas,
        ];
        setTodasLasSubAreas(subareasConTodas);
      } catch (error) {
        console.error("Error al cargar filtros:", error);
        setTodasLasAreas([{ idArea: 0, nombre: "Todas las áreas" }]);
        setTodasLasSubAreas([{ id: 0, nombre: "Todas las subáreas", areaTematicaId: 0 }]);
      } finally {
        setFiltersLoading(false);
      }
    };
    loadAllFilters();
  }, []);

  const subAreasFiltradas = useMemo(() => {
    if (areaConocimientoId === 0) {
      return todasLasSubAreas;
    }
    const subareasFiltradas = todasLasSubAreas.filter(
      (subarea) => subarea.areaTematicaId === areaConocimientoId || subarea.id === 0
    );
    return subareasFiltradas;
  }, [areaConocimientoId, todasLasSubAreas]);

  useEffect(() => {
    if (subareaConocimientoId !== 0) {
      const subAreaExists = subAreasFiltradas.some((sa) => sa.id === subareaConocimientoId);
      if (!subAreaExists) {
        setSubareaConocimientoId(0);
      }
    }
  }, [subAreasFiltradas, subareaConocimientoId, setSubareaConocimientoId]);

  const searchCriteriaForHook: IRequestTerminationConsultancyListSearchCriteria = {
    page,
    size,
    status,
    criterioBusqueda,
    areaConocimientoId,
    subareaConocimientoId,
    cicloId,
  };

  const {
    data: cessationListData,
    isLoading,
    isError,
    error,
    refetch,
  } = useRequestTerminationList(searchCriteriaForHook);

  const handlePageChange = (newPage: number) => {
    setPage(newPage - 1);
  };

  const handleRefetchList = async () => {
    await refetch();
  };

  const selectedRequestDataForModal = useMemo(() => {
    if (!modalController.id || !cessationListData?.requestTermmination) return undefined;
    return cessationListData.requestTermmination.find(
      (req) => req.id === modalController.id
    );
  }, [modalController.id, cessationListData]);

  const openReassignModal = (approvedRequest: ICessationRequestDataTransformed) => {

    setModalController({
      id: approvedRequest.id,
      option: "propose_reassign",
      openModal: true,
      requestData: approvedRequest,
    });
  };

  if (isError) {
    return (
      <div className="p-12 text-center text-red-500">
        <p>Error al cargar las solicitudes: {error?.message || "Error desconocido"}</p>
      </div>
    );
  }

  const isInitialLoading = filtersLoading || ciclosLoading;


  return (
    <div>
      <div className="container mx-auto py-8 px-4 max-w-7xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">
            Solicitudes de Cese de Asesoría
          </h1>
          <p className="text-muted-foreground max-w-3xl">
            Revise y gestione las solicitudes de cese de asesoría enviadas por los profesores.
            Al aprobar una solicitud, deberá reasignar los tesistas afectados a nuevos asesores.
          </p>
        </div>

        <Card className="p-4 shadow-sm">
          <RequestSearchFilters
            criterioBusqueda={criterioBusqueda}
            onCriterioBusquedaChange={setCriterioBusqueda}
            statusValue={status}
            onStatusValueChange={setStatusTabFilter}
            size={size}
            onSizeChange={setSize}
            areaConocimientoId={areaConocimientoId}
            onAreaConocimientoIdChange={setAreaConocimientoId}
            subareaConocimientoId={subareaConocimientoId}
            onSubareaConocimientoIdChange={setSubareaConocimientoId}
            cicloId={cicloId}
            onCicloIdChange={setCicloId}
            areas={todasLasAreas}
            subAreas={subAreasFiltradas}
            ciclos={todosLosCiclos}
            filtersLoading={isInitialLoading}
            ciclosLoading={ciclosLoading}
          />
        </Card>
        

        {(() => {
          if (isLoading || isInitialLoading) {
            return (
              <div className="p-12 text-center flex flex-col items-center justify-center text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" />
                <p className="mt-4">Cargando solicitudes...</p>
              </div>
            );
          }
          
          if (!cessationListData || cessationListData.requestTermmination.length === 0) {
            return (
              <NotCessationRequestFound
                statusFilter={status}
                appliedFilters={criterioBusqueda !== ""}
              />
            );
          }
          
          if (status === "pending") {
            return (
              <PendingAssessorChangeRequestsList
                requests={cessationListData.requestTermmination}
                onApprove={(requestId) => setModalController({ id: requestId, option: "accept", openModal: true, requestData: undefined })}
                onReject={(requestId) => setModalController({ id: requestId, option: "denny", openModal: true, requestData: undefined })}
                onViewDetails={(requestId) => { router.push(`${pathname}/${requestId}`); }}
              />
            );
          } else {
            return (
              <CessationRequestHistoryTable
                requests={cessationListData.requestTermmination}
                onViewDetails={(requestId) => { router.push(`${pathname}/${requestId}`); }}
              />
            );
          }
        })()}

        <br />
        {!isLoading && !isInitialLoading && cessationListData && cessationListData.requestTermmination.length > 0 && (
          <CessationRequestPagination
            currentPage={page + 1}
            totalPages={cessationListData.totalPages ?? 1}
            onPageChange={handlePageChange}
          />
        )}
        
        {modalController.id !== null && selectedRequestDataForModal && (
            <CessationRequestDetailModal
              isOpen={modalController.openModal && modalController.option === "detail"}
              onClose={() => setModalController(initialModalState)}
              requestId={modalController.id}
            />
        )}

        {modalController.id !== null && selectedRequestDataForModal && (
            <RejectCessationModal
              isOpen={modalController.openModal && modalController.option === "denny"}
              onClose={() => setModalController(initialModalState)}
              requestId={modalController.id}
              requestDetails={selectedRequestDataForModal}
              refetchList={handleRefetchList}
            />
        )}

        {modalController.id !== null && selectedRequestDataForModal && (
            <ApproveCessationModal
                isOpen={modalController.openModal && modalController.option === "accept"}
                onClose={() => setModalController(initialModalState)}
                request={selectedRequestDataForModal}
                onApprovalSuccess={openReassignModal}
            />
        )}
        
        {modalController.option === "propose_reassign" && modalController.requestData && (
          <ReassignAdvisorModal 
            isOpen={modalController.openModal}
            onClose={() => setModalController(initialModalState)}
            requestData={modalController.requestData} 
            refetchMainList={handleRefetchList}
          />
        )}
      </div>
    </div>
  );
};

export default Page;