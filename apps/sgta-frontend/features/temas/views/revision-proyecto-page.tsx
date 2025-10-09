"use client";

import BackButton from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { DocumentoAgrupado } from "@/features/revision/dtos/DocumentoAgrupado";
import { RevisionDocumentoAsesorDto } from "@/features/revision/dtos/RevisionDocumentoAsesorDto";
import "@/features/revision/types/colors.css";
import { RevisionesCardsAsesor } from "@/features/temas/components/asesor/revisiones-cards-proyecto";
import { RevisionesTableAsesor } from "@/features/temas/components/asesor/revisiones-table-proyecto";
import axiosInstance from "@/lib/axios/axios-instance";
import { LayoutGrid, LayoutList } from "lucide-react";
import { useEffect, useState } from "react";

function agruparPorDocumento(data: RevisionDocumentoAsesorDto[]): DocumentoAgrupado[] {
  const mapa = new Map<number, DocumentoAgrupado>();

  data.forEach((item) => {
    if (!mapa.has(item.id)) {
      mapa.set(item.id, {
        id: item.id,
        titulo: item.titulo,
        entregable: item.entregable,
        curso: item.curso,
        porcentajeSimilitud: item.porcentajeSimilitud,
        porcentajeGenIA: item.porcentajeGenIA,
        fechaEntrega: item.fechaEntrega,
        fechaLimiteEntrega: item.fechaLimiteEntrega,
        fechaRevision: item.fechaRevision,
        fechaLimiteRevision: item.fechaLimiteRevision,
        ultimoCiclo: item.ultimoCiclo,
        estado: item.estado,
        formatoValido: item.formatoValido,
        citadoCorrecto: item.citadoCorrecto,
        urlDescarga: item.urlDescarga,
        estudiantes: [],
      });
    }

    mapa.get(item.id)!.estudiantes.push({
      nombre: item.estudiante,
      codigo: item.codigo,
    });
  });

  return Array.from(mapa.values());
}

const RevisionProyectoPage = ({ 
  params 
} : {
  readonly params: string;
}) => {
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [searchQuery, setSearchQuery] = useState("");
  const [cursoFilter, setCursoFilter] = useState("todos");
  const [documentos, setDocumentos] = useState<DocumentoAgrupado[]>([]);


  //DIALOG
  const [showRubricaDialog, setShowRubricaDialog] = useState(false);

  useEffect(() => {
    const fetchDocumentos = async () => {
      try {
        const { idToken } = useAuthStore.getState();
        console.log(idToken);
        if (!idToken) {
          console.error("No authentication token available");
          return;
        }
        const response = await axiosInstance.get(`/revision/asesor/${params}`, {
          headers: {
            Authorization: `Bearer ${idToken}`
          }
        });

        const agrupados = agruparPorDocumento(response.data);
        // Filtrar solo los estados permitidos
        const estadosPermitidos = ["aprobado", "revisado", "por_aprobar"];
        setDocumentos(agrupados.filter(doc => estadosPermitidos.includes(doc.estado)));
      } catch (error) {
        console.error("Error al cargar los documentos:", error);
      }
    };
    fetchDocumentos();
  }, []);

  const cursosUnicos = Array.from(new Set(documentos.map(doc => doc.curso))).filter(Boolean);

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <BackButton backUrl="/asesor/proyectos"/>
          <div className="block">
            <h1 className="text-3xl font-bold " style={{ color: "#042354" }}>
              Revisión de entregables
            </h1>
            <p className="text-muted-foreground">
              Detección de similitud de contenido y revision de entregables
            </p>
          </div>
        </div>
      </div>
      
      <Tabs defaultValue="por_aprobar" className="w-full">
        <div className="flex justify-between items-center mb-2">
          <TabsList>
            <TabsTrigger value="por_aprobar">Por Aprobar</TabsTrigger>
            <TabsTrigger value="aprobados">Aprobados</TabsTrigger>
            <TabsTrigger value="rechazados">Rechazados</TabsTrigger>
            <TabsTrigger value="revisados">Revisados</TabsTrigger>
            <TabsTrigger value="todas">Todas</TabsTrigger>
          </TabsList>

          <div className="flex items-center border rounded-md overflow-hidden">
            <Button
              variant={viewMode === "table" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("table")}
              className={
                viewMode === "table" ? "bg-pucp-blue hover:bg-pucp-light" : ""
              }
            >
              <LayoutList className="h-4 w-4" />
              <span className="sr-only">Vista de tabla</span>
            </Button>
            <Button
              variant={viewMode === "cards" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("cards")}
              className={
                viewMode === "cards" ? "bg-pucp-blue hover:bg-pucp-light" : ""
              }
            >
              <LayoutGrid className="h-4 w-4" />
              <span className="sr-only">Vista de tarjetas</span>
            </Button>
          </div>
        </div>

        <TabsContent value="por_aprobar">
          <Card>
            <CardHeader>
              <CardTitle>Documentos Por Aprobar</CardTitle>
              <CardDescription>
                Documentos que están pendientes de aprobación
              </CardDescription>
            </CardHeader>
            <CardContent>
              {viewMode === "table" ? (
                <RevisionesTableAsesor
                  data={documentos}
                  filter="por_aprobar"
                  searchQuery={searchQuery}
                  cursoFilter={cursoFilter}
                />
              ) : (
                <RevisionesCardsAsesor
                  data={documentos}
                  filter="por_aprobar"
                  searchQuery={searchQuery}
                  cursoFilter={cursoFilter}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="aprobados">
          <Card>
            <CardHeader>
              <CardTitle>Documentos Aprobados</CardTitle>
              <CardDescription>
                Documentos que han sido aprobados por el asesor
              </CardDescription>
            </CardHeader>
            <CardContent>
              {viewMode === "table" ? (
                <RevisionesTableAsesor
                  data={documentos}
                  filter="aprobado"
                  searchQuery={searchQuery}
                  cursoFilter={cursoFilter}
                />
              ) : (
                <RevisionesCardsAsesor
                  data={documentos}
                  filter="aprobado"
                  searchQuery={searchQuery}
                  cursoFilter={cursoFilter}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="rechazados">
          <Card>
            <CardHeader>
              <CardTitle>Documentos Rechazados</CardTitle>
              <CardDescription>
                Documentos que han sido rechazados por el asesor
              </CardDescription>
            </CardHeader>
            <CardContent>
              {viewMode === "table" ? (
                <RevisionesTableAsesor
                  data={documentos}
                  filter="rechazado"
                  searchQuery={searchQuery}
                  cursoFilter={cursoFilter}
                />
              ) : (
                <RevisionesCardsAsesor
                  data={documentos}
                  filter="rechazado"
                  searchQuery={searchQuery}
                  cursoFilter={cursoFilter}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="revisados">
          <Card>
            <CardHeader>
              <CardTitle>Documentos Revisados</CardTitle>
              <CardDescription>
                Documentos que ya han sido revisados
              </CardDescription>
            </CardHeader>
            <CardContent>
              {viewMode === "table" ? (
                <RevisionesTableAsesor
                  data={documentos}
                  filter="revisado"
                  searchQuery={searchQuery}
                  cursoFilter={cursoFilter}
                />
              ) : (
                <RevisionesCardsAsesor
                  data={documentos}
                  filter="revisado"
                  searchQuery={searchQuery}
                  cursoFilter={cursoFilter}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="todas">
          <Card>
            <CardHeader>
              <CardTitle>Todos los Documentos</CardTitle>
              <CardDescription>Lista completa de documentos</CardDescription>
            </CardHeader>
            <CardContent>
              {viewMode === "table" ? (
                <RevisionesTableAsesor
                  data={documentos}
                  searchQuery={searchQuery}
                  cursoFilter={cursoFilter}
                />
              ) : (
                <RevisionesCardsAsesor
                  data={documentos}
                  searchQuery={searchQuery}
                  cursoFilter={cursoFilter}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default RevisionProyectoPage;