import { Solicitante, SolicitudDetalleAsesor, SolicitudDetalleTesista, User } from "@/features/temas/types/solicitudes/entities";
import { Coasesor, SolicitudInscripcionTemaAsesores, SolicitudInscripcionTemaTesistas, Tesista } from "@/features/temas/types/temas/entidades";

type UserType = Coasesor | Tesista;

export function joinUsers(users: UserType[]): string {
  if (!users || users.length === 0) return "-";
  return users
    .map((user) => `${user.nombres} ${user.primerApellido ?? ""}`.trim())
    .join(", ");
}

export function joinUsersSolicitudesInscripcionTemas(users: SolicitudInscripcionTemaAsesores[]): string {
  if (!users || users.length === 0) return "-";
  return users
    .map((user) => `${user.nombres} ${user.primerApellido ?? ""}`.trim())
    .join(", ");
}

export function joinUsersSolicitudesDetalle(users: SolicitudDetalleAsesor[] | SolicitudDetalleTesista[]): string {
  if (!users || users.length === 0) return "-";
  return users
    .map((user) => `${user.nombres} ${user.primerApellido ?? ""}`.trim())
    .join(", ");
}

export function joinUsersSolicitud(users: User[]): string {
  if (!users || users.length === 0) return "-";
  return users
    .map((user) => `${user.nombres} ${user.primer_apellido ?? ""}`.trim())
    .join(", ");
}

export function usuarioCoincideConBusquedaSolicitudInscripcionTema(
  user: SolicitudInscripcionTemaAsesores | SolicitudInscripcionTemaTesistas,
  searchBar: string,
): boolean {
  const query = searchBar.toLowerCase();

  return !!(
    user?.nombres?.toLowerCase().includes(query) ||
    user?.primerApellido?.toLowerCase().includes(query) ||
    user?.segundoApellido?.toLowerCase().includes(query) ||
    user?.correoElectronico?.toLowerCase().includes(query) ||
    user?.codigoPucp?.toLowerCase?.().includes?.(query)
  );
}


export function usuarioCoincideConBusqueda(
  user: Coasesor | Tesista | Solicitante,
  searchBar: string,
): boolean {
  const query = searchBar.toLowerCase();

  return !!(
    user?.nombres?.toLowerCase().includes(query) ||
    user?.primerApellido?.toLowerCase().includes(query) ||
    user?.segundoApellido?.toLowerCase().includes(query) ||
    user?.correoElectronico?.toLowerCase().includes(query) ||
    user?.codigoPucp?.toLowerCase?.().includes?.(query)
  );
}

