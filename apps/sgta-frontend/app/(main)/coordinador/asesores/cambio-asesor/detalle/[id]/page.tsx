"use client";

import SolicitudDetalle from "@/features/asesores/views/detalle-solicitud-cambio-asesor";
import { TipoSolicitudAsesorDetalle } from "@/features/comite/dtos/SolicitudAsesorDetalle";
import { useParams } from "next/navigation";

const Page: React.FC = () => {
  const params = useParams();
  const id = params?.id ? Number(params.id) : null;

  return <SolicitudDetalle rol="coordinador" idSolicitud={id} tipoSolicitud={TipoSolicitudAsesorDetalle.CAMBIO_ASESOR}/>;
};

export default Page;
