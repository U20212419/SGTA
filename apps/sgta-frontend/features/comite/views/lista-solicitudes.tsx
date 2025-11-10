"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SolicitudesCambioTemas from "@/features/comite/components/solicitudes-cambio-temas";
import SolicitudesInscripcionTemas from "@/features/comite/components/solicitudes-inscripcion-temas";
import { useWrapperPaginationSolicitudesCambioTemas } from "@/hooks/temas/comite/use-wrapper-pagination-solicitudes-cambio-temas copy";
import { useWrapperPaginationSolicitudesInscripcionTemas } from "@/hooks/temas/comite/use-wrapper-pagination-solicitudes-inscripcion-temas";
import React, { useState } from "react";
import { RolSolicitudTemaEnum } from "../dtos/RolSolicitudTemaDto";



enum TypeView {
  Tema = "tema",
  Solicitud = "solicitud",
}

const texts = {
  [TypeView.Tema]: {
    label: "Aprobación de temas",
    title: "Solicitudes de aprobación de temas",
    description: "Gestión de solicitudes de aprobacion de temas de tesis",
  },
  [TypeView.Solicitud]: {
    label: "Solicitudes de cambios",
    title: "Solicitudes de cambios de temas",
    description: "Gestión de solicitudes de cambios en título, descripción y objetivos de temas de tesis",
  },
};

interface ListaSolicitudesProps {
  rolename: RolSolicitudTemaEnum;
}

const ListaSolicitudesPage: React.FC<ListaSolicitudesProps> = ({rolename})  => {
  // General
  const [selectedTab, setSelectedTab] = useState<TypeView>(TypeView.Tema);

  const onTabChange = (tab: TypeView) => {
    setSelectedTab(tab);
  };

  const paginationSolicitudInscripcionTemas = useWrapperPaginationSolicitudesInscripcionTemas();
  const paginationSolicitudCambioTemas = useWrapperPaginationSolicitudesCambioTemas();

  return (    
    <Tabs
      value={selectedTab}
      onValueChange={(tab) => onTabChange(tab as TypeView)}
      className="w-full"
    >
      {/* Tabs List */}
      <TabsList className="w-full mb-2">
        {Object.entries(texts).map(([tab, { label }]) => (
          <TabsTrigger key={tab} value={tab}>
            <span className="flex items-center gap-2">
              <span>{label}</span>
            </span>
          </TabsTrigger>
        ))}
      </TabsList>

      {/* Título general */}
      <div>
        <h1 className="text-3xl font-bold text-[#042354]">
          {texts[selectedTab].title}
        </h1>
        <p className="text-muted-foreground">
          {texts[selectedTab].description}
        </p>
      </div>

      {/* Content */}
      <TabsContent value={TypeView.Tema}>
        <SolicitudesInscripcionTemas
          fetchAllPagesState={paginationSolicitudInscripcionTemas.fetchAllPagesState}
          estadoTema={paginationSolicitudInscripcionTemas.estadoTema}
          handleTabChange={paginationSolicitudInscripcionTemas.handleTabChange}
          loading={paginationSolicitudInscripcionTemas.loading}
          getPage={paginationSolicitudInscripcionTemas.getPage}
          solicitudesInscripcionTema={paginationSolicitudInscripcionTemas.pagination}
          getTotalPages={paginationSolicitudInscripcionTemas.getTotalPages}
          handlePageChange={paginationSolicitudInscripcionTemas.handlePageChange}
          rolename={rolename}
        />
      </TabsContent>
      <TabsContent value={TypeView.Solicitud}>
        <SolicitudesCambioTemas
          fetchAllPagesState={paginationSolicitudCambioTemas.fetchAllPagesState}
          estadoSolicitud={paginationSolicitudCambioTemas.estadoSolicitud}
          handleTabChange={paginationSolicitudCambioTemas.handleTabChange}
          loading={paginationSolicitudCambioTemas.loading}
          getPage={paginationSolicitudCambioTemas.getPage}
          solicitudesCambioTema={paginationSolicitudCambioTemas.pagination}
          getTotalPages={paginationSolicitudCambioTemas.getTotalPages}
          handlePageChange={paginationSolicitudCambioTemas.handlePageChange}
          rolename={rolename}
        />
      </TabsContent>
    </Tabs>
  );
};

export default ListaSolicitudesPage;

