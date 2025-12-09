"use client";

import { InfoTooltip } from "@/components/custom/info-tooltip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ciclosService } from "@/features/configuracion/services/etapa-formativa-ciclo";
import { getBadgeClass, getTooltipText } from "@/features/temas/components/temas-utils";
import axiosInstance from "@/lib/axios/axios-instance";
import { joinUsers } from "@/lib/temas/lib";
import { titleCase } from "@/lib/utils";
import axios from "axios";
import { ArchiveRestore, Eye, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { fetchCarrerasMiembroComite, listarTemasPorCarrera } from "../types/solicitudes/data";
import { Tema } from "../types/temas/entidades";

const viewTexts = {
  searchbar: {
    placeholder: "Buscar por título, estudiante o asesor...",
  },
};

export default function ThesisTopicManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingRestoreTopic, setLoadingRestoreTopic] = useState(false);
  const [temas, setTemas] = useState<Tema[]>([]);
  const [carrerasIds, setCarrerasIds] = useState<number[]>([]);
  const [ciclos, setCiclos] = useState<{id: number, semestre: string, anio: number, activo: boolean}[]>([]);
  const [selectedCiclo, setSelectedCiclo] = useState<string>("todos");
  const [loadingCiclos, setLoadingCiclos] = useState(true);
  const [openConfirmRestoration, setOpenConfirmRestoration] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(null as Tema | null);

  async function fetchDeletedThesisTopics(
    limit: number = 100,
    offset: number = 0,
  ) {
    try {
      setLoading(true);
      // Get CarrerasIds
      const carreras = await fetchCarrerasMiembroComite();
      const ids = (carreras || []).map((c) => c.id);
      setCarrerasIds(ids);
      if (ids.length > 0) {
        // Fetch temas
        const temasPorEstado = await Promise.all([
          listarTemasPorCarrera(ids[0], null, limit, offset, undefined, undefined, undefined, false),
        ]);
        // Save temas
        const data = temasPorEstado
          .filter(Boolean) // Remove null or undefined
          .flat();
        setTemas(data);
      }
    } catch (error) {
      console.error("Error retrieving deleted topics:", error);
      throw error; 
    } finally {
      setLoading(false);
    }
  }
  
  const fetchCiclos = async () => {
    try {
      const data = await ciclosService.getAllYears();
      // Ordenar por año desc (más reciente primero) y tomar los últimos 5
      const sortedCiclos = data
        .sort((a: {id: number, semestre: string, anio: number, activo: boolean}, b: {id: number, semestre: string, anio: number, activo: boolean}) => {
          if (b.anio !== a.anio) return b.anio - a.anio;
          return b.semestre.localeCompare(a.semestre);
        })
        .slice(0, 5);
      setCiclos(sortedCiclos);
    } catch (error) {
      console.error("Error al cargar ciclos:", error);
      setCiclos([]);
    } finally {
      setLoadingCiclos(false);
    }
  };

  useEffect(() => {
    fetchCiclos();
    fetchDeletedThesisTopics();
  }, []);

  const filtrados = useMemo(() => {
    let f = temas;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      f = f.filter(
        (tema) =>
          tema.coasesores?.[0]?.nombres?.toLowerCase().includes(q) ||
          tema.coasesores?.[0]?.primerApellido?.toLowerCase().includes(q) ||
          tema.coasesores?.[0]?.segundoApellido?.toLowerCase().includes(q) ||
          tema.tesistas?.[0]?.nombres?.toLowerCase().includes(q) ||
          tema.tesistas?.[0]?.primerApellido?.toLowerCase().includes(q) ||
          tema.tesistas?.[0]?.segundoApellido?.toLowerCase().includes(q) ||
          tema.titulo?.toLowerCase().includes(q)
      );
    }
    
    // Filtrar por subareas del área seleccionada (si se proporciona)
    /*if (subareaIds.length > 0) {
      f = f.filter((tema) =>
        tema.subareas?.some((s) => subareaIds.includes(s.id))
      );
    }*/
    if (selectedCiclo !== "todos") {
      f = f.filter((tema) => tema.ciclosId?.includes(Number(selectedCiclo)));
    }
    return f;
  }, [temas, searchQuery, selectedCiclo /*subareasKey*/]);

  async function handleRestoreTopic (tema: Tema): Promise<void> {
    try {
      setLoadingRestoreTopic(true);
      await axiosInstance.post(`/temas/restoreTopic/${tema.id}`);
      setOpenConfirmRestoration(false);
      toast.success("Tema restaurado correctamente.");
      await fetchDeletedThesisTopics();
    } catch (error) {
      let errorMessage = "Error al restaurar el tema.";

      if (axios.isAxiosError(error) && error.response?.data?.message) {
        let msg = error.response.data.message;
        
        // Limpieza del mensaje
        msg = msg
          .replace(/^ERROR:\s*/i, "")
          .replace(/Where:[\s\S]*/, "")
          .trim();

        errorMessage = msg || errorMessage;
      }

      toast.error(errorMessage);
 } finally {
      setLoadingRestoreTopic(false);
    }
  };
  
  const DeletedTopicsTable = () => {

    let tableBodyContent;
    if (loading) {
    tableBodyContent = (
      <TableRow>
        <TableCell
          colSpan={7}
          className="text-center py-8 text-muted-foreground"
        >
          Cargando temas ...
        </TableCell>
      </TableRow>
    );
    } else if (filtrados.length === 0) {
      tableBodyContent = (
        <TableRow>
          <TableCell
            colSpan={7}
            className="text-center py-8 text-muted-foreground"
          >
            No hay temas que mostrar
          </TableCell>
        </TableRow>
      );
    } else {
      tableBodyContent = filtrados.map((tema) => (
        <TableRow key={tema.id}>
          <TableCell className="font-medium min-w-[100px] max-w-[200px] truncate">
            {tema.codigo}
          </TableCell>
          <TableCell className="font-medium min-w-[200px] max-w-[300px] truncate" title={tema.titulo}>
            {tema.titulo}
          </TableCell>
          <TableCell className="min-w-[150px] max-w-[200px] truncate">{tema.subareas?.map(s => s.nombre).join(", ") || "-"}</TableCell>
          <TableCell className="min-w-[120px] max-w-[180px] truncate">{tema.coasesores?.[0]?.nombres || "-"}</TableCell>
          <TableCell className="min-w-[150px] max-w-[250px] truncate">
            {tema.tesistas && tema.tesistas.length > 0
              ? joinUsers(tema.tesistas)
              : "Sin asignar"}
          </TableCell>
          <TableCell>
            <Badge
              variant="outline" 
              className={getBadgeClass(tema.estadoTemaNombre)}
              title={getTooltipText(tema.estadoTemaNombre)}
            >
              {titleCase((tema?.estadoTemaNombre ?? "").replace(/_/g, " "))}
            </Badge>
          </TableCell>
          <TableCell className="text-right min-w-[80px]">
            <div className="flex justify-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link href={`/coordinador/temas/${tema.id}`}>
                    <Button variant="ghost" size="icon" >
                      <Eye className="h-4 w-4" />
                    </Button>
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Ver detalles</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={() => {setSelectedTopic(tema); setOpenConfirmRestoration(true);}} disabled={!tema.tesistas || tema.tesistas.length === 0}>
                      <ArchiveRestore className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Restaurar tema</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </TableCell>
        </TableRow>
      ));
    }


    return (
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[100px] max-w-[200px]">
                <div className="flex items-center">
                  Código
                  <InfoTooltip content="Código asignado al tema"/>
                </div>
              </TableHead>
              <TableHead>Título</TableHead>
              <TableHead className="flex items-center">
                Área
                <InfoTooltip content="Área de conocimiento relacionada al tema"/>
              </TableHead>
              <TableHead>Asesor</TableHead>
              <TableHead>Estudiante(s)</TableHead>
              <TableHead className="flex items-center">
                Estado 
                <InfoTooltip content="Estado en el que se encontraba el tema antes de ser eliminado"/>
              </TableHead>
              <TableHead className="text-center">Acción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>{tableBodyContent}</TableBody>
        </Table>
        <Dialog>
          <DialogContent>
            <div className="p-4">
              <h2 className="text-lg font-semibold mb-4">Restaurar tema</h2>
              <p>¿Estás seguro de que deseas restaurar el tema {/*tema.titulo*/}?</p>
              <div className="mt-6 flex justify-end gap-2">
                <Button variant="outline">Cancelar</Button>
                <Button>Restaurar</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  };

  // Render
  return (
    <div>
      
      {/* Table */}
      <Card className="flex flex-col flex-1">
        {/* Header */}
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">

            {/* Searchbar */}
            <div className="relative w-full md:flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={viewTexts.searchbar.placeholder}
                className="pl-8 w-full"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">
                    {selectedCiclo === "todos" 
                    ? "Todos los ciclos" 
                    : ciclos.find(c => c.id.toString() === selectedCiclo)
                      ? `${ciclos.find(c => c.id.toString() === selectedCiclo)?.anio}-${ciclos.find(c => c.id.toString() === selectedCiclo)?.semestre}`
                      : "Seleccionar ciclo"
                    }
                  </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56">
                  <DropdownMenuLabel>Filtrar por Ciclo</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuRadioGroup
                    value={selectedCiclo}
                    onValueChange={setSelectedCiclo}
                  >
                    <DropdownMenuRadioItem value="todos">
                    Todos los ciclos
                    </DropdownMenuRadioItem>
                    {loadingCiclos ? (
                    <DropdownMenuRadioItem value="loading" disabled>
                      Cargando...
                    </DropdownMenuRadioItem>
                    ) : (
                    ciclos.map((ciclo) => (
                      <DropdownMenuRadioItem 
                      key={ciclo.id} 
                      value={ciclo.id.toString()}
                      >
                      {ciclo.anio}-{ciclo.semestre}
                      {ciclo.activo && " (Activo)"}
                      </DropdownMenuRadioItem>
                    ))
                    )}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>

        {/* Body */}
        <CardContent>
          {DeletedTopicsTable()}
        </CardContent>
      </Card>

      <Dialog
        open={openConfirmRestoration}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar restauración de tema</DialogTitle>
            <DialogDescription>
              ¿Seguro de restaurar el tema <strong>{"\""}{selectedTopic?.titulo}{"\""}</strong>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpenConfirmRestoration(false)}
              disabled={loadingRestoreTopic}
            >
              Cancelar
            </Button>
            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={() => {if (selectedTopic) handleRestoreTopic(selectedTopic);}}
              disabled={loadingRestoreTopic}
            >
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

