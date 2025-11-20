"use client";

import DirectorioAsesoresCoordinadorView from "@/features/asesores/views/directorio-asesores-coordinador";
import { RolSolicitudTemaEnum } from "@/features/comite/dtos/RolSolicitudTemaDto";
import React from "react";

const Page: React.FC = () => {

  return <DirectorioAsesoresCoordinadorView rolename={RolSolicitudTemaEnum.COORDINADOR}/>;
};

export default Page;
