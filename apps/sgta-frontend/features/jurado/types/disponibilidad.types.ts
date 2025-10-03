export interface DisponibilidadJurado {
  id: number;
  exposicionId: number;
  juradoId: number;
  juradoNombre: string;
  juradoCorreo: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  estado: string;
  activa: boolean;
}

export interface RegistrarDisponibilidadJuradoPayload {
  exposicionId: number;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  disponibilidadId?: number | null;
  eliminar?: boolean;
}