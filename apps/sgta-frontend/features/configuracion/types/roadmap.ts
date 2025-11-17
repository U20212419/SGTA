export interface Roadmap {
  id: number;
  carreraId: number;
  carreraNombre: string;
  etapaFormativaXCicloId: number;
  etapaFormativaNombre: string;
  cicloNombre: string;
  cicloAnio: number;
  cicloSemestre: string;
  usuarioCreadorId: number;
  usuarioCreadorNombre: string;
  titulo: string;
  descripcion?: string;
  rutaImagen: string;
  version: number;
  esActual: boolean;
  activo: boolean;
  fechaCreacion: string;
  fechaModificacion?: string;
}

export interface RoadmapCreateDto {
  etapaFormativaXCicloId: number;
  titulo: string;
  descripcion?: string;
  archivo: File;
}
