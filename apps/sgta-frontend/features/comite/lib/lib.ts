import { SolicitudDetalleAsesor, SolicitudDetalleTesista, SolicitudInscripcionTemaAsesores, SolicitudInscripcionTemaTesistas } from "@/features/temas/types/solicitudes/entities";

export function joinUsersSolicitudesInscripcionTemas(users: SolicitudInscripcionTemaAsesores[] | SolicitudDetalleTesista[]): string {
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