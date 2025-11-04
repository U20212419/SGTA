"use client";

import { RolSolicitudTemaEnum } from "@/features/comite/dtos/RolSolicitudTemaDto";
import DetalleSolicitudPage from "@/features/comite/views/detalle-solicitud";
import { useParams } from "next/navigation";
  const Page: React.FC = () => {
  const params = useParams();
  const idSolicitud = Number(params.idSolicitud);
  
  return (
    <DetalleSolicitudPage
      rolename={RolSolicitudTemaEnum.COORDINADOR}
      idSolicitud={idSolicitud}
    />
  );
};

export default Page;

