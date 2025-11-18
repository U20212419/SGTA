export interface Cronograma {
  id: number;
  carreraId: number;
  carreraNombre?: string;
  titulo: string;
  descripcion?: string;
  rutaArchivo: string;
  version: number;
  esActual?: boolean;
  activo?: boolean;
  fechaCreacion: string;
  fechaModificacion?: string;
  usuarioCreadorId: number;
  usuarioCreadorNombre: string;
  etapaFormativaNombre: string;
  cicloNombre?: string;
  cicloAnio: number;
  cicloSemestre: string;
}
