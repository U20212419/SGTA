"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { fetchTodasSolicitudesPendientes } from "@/features/temas/types/solicitudes/data";
import {
  SolicitudGeneral,
  SolicitudState,
} from "@/features/temas/types/solicitudes/entities";
import SolicitudesInscripcionTemas from "@/features/temas/views/solicitudes-pendientes-pagination";
import SolicitudesPendientesGeneral from "@/features/temas/views/solicitudes-pendientes-pagination-general";
import { usePaginationSolicitudesInscripcionTemas } from "@/hooks/temas/coordinador/use-pagination-solicitudes-inscripcion-temas";
import React, { useEffect, useState } from "react";

enum TypeView {
  Tema = "tema",
  Solicitud = "solicitud",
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
};

const Page: React.FC = () => {
  // General
  const [selectedTab, setSelectedTab] = useState<TypeView>(TypeView.Tema);

  const onTabChange = (tab: TypeView) => {
    setSelectedTab(tab as TypeView);
  };

  // Solicitudes de inscripcion de temas
  const paginationTemas = usePaginationSolicitudesInscripcionTemas();

  // General Solicitudes
  const [stateGeneral, setStateGeneral] = useState<SolicitudState>("PENDIENTE");
  const [solicitudesGenerales, setSolicitudesGenerales] = useState<
    SolicitudGeneral[]
  >([]);



  useEffect(() => {
    if (selectedTab === TypeView.Solicitud) {
      
    }
  }, [selectedTab]);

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
        />
      </TabsContent>
      <TabsContent value={TypeView.Solicitud}>
        <SolicitudesPendientesGeneral
          solicitudes={solicitudesGenerales}
          state={stateGeneral}
          setState={setStateGeneral}
          roleName={"coordinador"}
        />
      </TabsContent>
    </Tabs>
  );
};

export default Page;

