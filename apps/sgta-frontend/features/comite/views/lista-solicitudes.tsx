"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SolicitudesCambioTemas from "@/features/comite/components/solicitudes-cambio-temas";
import SolicitudesInscripcionTemas from "@/features/comite/components/solicitudes-inscripcion-temas";
import ThesisTopicManagement from "@/features/temas/views/thesis-topic-management";
import { useWrapperPaginationSolicitudesInscripcionTemas } from "@/hooks/temas/comite/use-wrapper-pagination-solicitudes-inscripcion-temas";
import React, { useState } from "react";
import { rolSolicitudTema } from "../dtos/RolSolicitudTemaDto";

enum TypeView {
  Tema = "tema",
  Solicitud = "solicitud",
  TemasEliminados = "temas-eliminados",
}

const texts = {
  [TypeView.Tema]: {
    label: "Aprobación de temas",
    title: "Aprobaciones",
    description: "Gestión de solicitudes de aprobacion de temas",
  },
  [TypeView.Solicitud]: {
    label: "Solicitudes de cambios",
    title: "Solicitudes de cambios de tesis",
    description: "Gestión de solicitudes de cambios en tesis",
  },
  [TypeView.TemasEliminados]: {
    label: "Temas eliminados",
    title: "Gestión de temas eliminados",
    description: "Visualiza y restaura temas de tesis eliminados",
  },
};


interface ListaSolicitudesProps {
  rolename: rolSolicitudTema;
}

const ListaSolicitudes: React.FC<ListaSolicitudesProps> = ({rolename})  => {
  // General
  const [selectedTab, setSelectedTab] = useState<TypeView>(TypeView.Tema);

  const onTabChange = (tab: TypeView) => {
    setSelectedTab(tab);
  };

  // Solicitudes de inscripcion de temas
  const paginationTemas = useWrapperPaginationSolicitudesInscripcionTemas();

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
          fetchAllPagesState={paginationTemas.fetchAllPagesState}
          estadoTema={paginationTemas.estadoTema}
          handleTabChange={paginationTemas.handleTabChange}
          loading={paginationTemas.loading}
          getPage={paginationTemas.getPage}
          solicitudesInscripcionTema={paginationTemas.solicitudesInscripcionTemas}
          getTotalPages={paginationTemas.getTotalPages}
          handlePageChange={paginationTemas.handlePageChange}
          limit={paginationTemas.LIMIT}
          rolename={rolename}
        />
      </TabsContent>
      <TabsContent value={TypeView.Solicitud}>
        <SolicitudesCambioTemas
          roleName={rolename}
        />
      </TabsContent>
      <TabsContent value={TypeView.TemasEliminados}>
        <ThesisTopicManagement/>
      </TabsContent>
    </Tabs>
  );
};

export default ListaSolicitudes;

