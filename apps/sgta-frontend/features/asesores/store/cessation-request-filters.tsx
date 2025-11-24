import { create } from "zustand";
import {
  ICessationRequestSearchStore, // Tipo combinado de estado y acciones
  CessationRequestFrontendStatusFilter, // Tipo para el filtro de pestañas de la UI
} from "@/features/asesores/types/cessation-request"; // Ajusta la ruta


interface CessationRequestSearchCriteriaState {
  criterioBusqueda: string;
  page: number;
  size: number;
  status: CessationRequestFrontendStatusFilter;
  areaConocimientoId: number;
  subareaConocimientoId: number;
  cicloId: number;
  
  setCriterioBusqueda: (value: string) => void;
  setPage: (value: number) => void;
  setSize: (value: number) => void;
  setStatusTabFilter: (value: CessationRequestFrontendStatusFilter) => void;
  setAreaConocimientoId: (value: number) => void;
  setSubareaConocimientoId: (value: number) => void;
  setCicloId: (value: number) => void;
  resetFilters: () => void;
}

export const useCessationRequestSearchCriteriaStore = create<CessationRequestSearchCriteriaState>((set) => ({
  criterioBusqueda: "",
  page: 0,
  size: 10,
  status: "pending",
  areaConocimientoId: 0,
  subareaConocimientoId: 0,
  cicloId: 0,

  setCriterioBusqueda: (value) => set({ criterioBusqueda: value, page: 0 }),
  setPage: (value) => set({ page: value }),
  setSize: (value) => set({ size: value, page: 0 }),
  setStatusTabFilter: (value) => set({ status: value, page: 0 }),
  setAreaConocimientoId: (value) => set({ areaConocimientoId: value, subareaConocimientoId: 0, page: 0 }),
  setSubareaConocimientoId: (value) => set({ subareaConocimientoId: value, page: 0 }),
  setCicloId: (value) => set({ cicloId: value, page: 0 }),
  resetFilters: () => set({
    criterioBusqueda: "",
    page: 0,
    areaConocimientoId: 0,
    subareaConocimientoId: 0,
    cicloId: 0,
  }),
}));