"use client";

import DeleteTemaPopUp from "@/components/coordinador/delete-tema-pop-up";
import { InfoTooltip } from "@/components/custom/info-tooltip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getBadgeClass, getTooltipText } from "@/features/temas/components/temas-utils";
import { EliminarTema } from "@/features/temas/types/temas/data";
import { joinUsers } from "@/lib/temas/lib";
import { titleCase } from "@/lib/utils";
import { Eye, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  fetchCarrerasMiembroComite,
  listarTemasPorCarrera,
} from "../../types/solicitudes/data";
import { Tema } from "../../types/temas/entidades";
import { EstadoTemaNombre } from "../../types/temas/enums";

interface PropuestasTableProps {
  readonly filter?: string;
  readonly showPostulaciones?: boolean;
  readonly showEstado?: boolean;
  readonly showTipo?: boolean;
  readonly showCiclo?: boolean;
  readonly searchQuery?: string;
  readonly cicloId?: number;
  readonly subareaIds?: number[];
}

export function ProyectosTableCoordinador({
  filter,
  showPostulaciones = true,
  showEstado = true,
  showTipo = true,
  searchQuery = "",
  cicloId,
  subareaIds = [],
}: PropuestasTableProps) {
  const [temas, setTemas] = useState<Tema[]>([]);
  const [loading, setLoading] = useState(true);
  const [carrerasIds, setCarrerasIds] = useState<number[]>([]);

  const fetchTemas = async () => {
    try {
      setLoading(true);
      // Get CarrerasIds
      const carreras = await fetchCarrerasMiembroComite();
      const ids = (carreras || []).map((c) => c.id);
      setCarrerasIds(ids);

      if (ids.length > 0) {
        // Fetch temas
        const temasPorEstado = await Promise.all([
          listarTemasPorCarrera(ids[0], EstadoTemaNombre.EN_PROGRESO, 200, 0)
        ]);
        // Save temas
        const data = temasPorEstado
          .filter(Boolean) // Remove null or undefined
          .flat();
        setTemas(data);
      }
    } catch (error) {
      console.error("Error At Fetching Registrados: " + error);
      setTemas([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemas();
  }, [cicloId, subareaIds]);

  const deleteTema = async (temaId: number) => {
    try {
      await EliminarTema(temaId);
      toast.success("Proyecto eliminado correctamente");
    } catch (error) {
      console.error("Error al eliminar el proyecto:", error);
      toast.error("Error al eliminar el proyecto");
    } finally {
      fetchTemas();
    }
  };

  // Filtrar por búsqueda y ciclo
  let filtrados = temas;
  
  // Filtrar por búsqueda
  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    filtrados = filtrados.filter(
      (tema) =>
        tema.coasesores?.[0]?.nombres?.toLowerCase().includes(query) ||
        tema.coasesores?.[0]?.primerApellido?.toLowerCase().includes(query) ||
        tema.coasesores?.[0]?.segundoApellido?.toLowerCase().includes(query) ||
        tema.tesistas?.[0]?.nombres?.toLowerCase().includes(query) ||
        tema.tesistas?.[0]?.primerApellido?.toLowerCase().includes(query) ||
        tema.tesistas?.[0]?.segundoApellido?.toLowerCase().includes(query) ||
        tema.titulo?.toLowerCase().includes(query),
    );
  }
  
  // Filtrar por subareas del área seleccionada (si se proporciona)
  if (subareaIds.length > 0) {
    filtrados = filtrados.filter((tema) => 
      tema.subareas?.some(subarea => subareaIds.includes(subarea.id))
    );
  }

  let tableContent;
  if (loading) {
    tableContent = (
      <TableRow>
        <TableCell
          colSpan={8}
          className="text-center py-8 text-muted-foreground"
        >
          Cargando temas ...
        </TableCell>
      </TableRow>
    );
  } else if (filtrados.length === 0) {
    tableContent = (
      <TableRow>
        <TableCell
          colSpan={8}
          className="text-center py-8 text-muted-foreground"
        >
          No hay propuestas disponibles
        </TableCell>
      </TableRow>
    );
  } else {
    // aca puse un cambio tema.coasesores?.[0]?.nombres prque no necesariamente hay coasesores
    // salia un error porque buscaba tema.coasesores?.[0].nombres y trataba de acceder nombres vacios
    tableContent = filtrados.map((tema) => (
      <TableRow key={tema.id}>
        <TableCell className="font-medium min-w-[100px] max-w-[200px] truncate">
          {tema.codigo}
        </TableCell>
        <TableCell className="font-medium min-w-[200px] max-w-[300px] truncate">
          {tema.titulo}
        </TableCell>
        <TableCell className="min-w-[150px] max-w-[200px] truncate">{tema.subareas?.map(s => s.nombre).join(", ") || "-"}</TableCell>
        <TableCell className="min-w-[120px] max-w-[180px] truncate">{tema.coasesores?.[0]?.nombres || "-"}</TableCell>
        <TableCell className="min-w-[150px] max-w-[250px] truncate">
          {tema.tesistas && tema.tesistas.length > 0
            ? joinUsers(tema.tesistas)
            : "Sin asignar"}
        </TableCell>
        {/* {showPostulaciones && (
          <TableCell>{tema.postulaciones ?? "-"}</TableCell>
        )} // TODO */}
        {showEstado && (
          <TableCell>
            <Badge
              variant="outline" 
              className={getBadgeClass(tema.estadoTemaNombre)}
              title={getTooltipText(tema.estadoTemaNombre)}
            >
              {titleCase((tema?.estadoTemaNombre ?? "").replace(/_/g, " "))}
            </Badge>
          </TableCell>
        )}
        {/* <TableCell>{tema.ciclo || "-"}</TableCell> */}
        <TableCell className="text-right min-w-[80px]">
          <div className="flex justify-end gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Link href={`/coordinador/temas/${tema.id}`} passHref>
                        <Button variant="ghost" size="icon">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Ver detalles</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </DialogTrigger>
            </Dialog>
            <DeleteTemaPopUp
                temaName={tema.titulo}
                onConfirmar={() => deleteTema(tema.id)}
                trigger={
                  <Button variant="ghost" size="icon" className="cursor-pointer text-red-500">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                }
              />
          </div>
        </TableCell>
      </TableRow>
    ));
  }

  return (
    <div className="w-full">
      <div className="rounded-md border overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="min-w-full">
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[100px] max-w-[200px]">
                <div className="flex items-center">
                  Código
                  <InfoTooltip content="Código asignado al tema"/>
                </div>
              </TableHead>
              <TableHead className="min-w-[200px] max-w-[300px]">Título</TableHead>
              <TableHead className="min-w-[150px] max-w-[200px]">
                <div className="flex items-center gap-1">
                  Área
                  <InfoTooltip content="Área de conocimiento relacionada al tema" />
                </div>
              </TableHead>
              <TableHead className="min-w-[120px] max-w-[180px]">Asesor</TableHead>
              <TableHead className="min-w-[150px] max-w-[250px]">Estudiante(s)</TableHead>
              {/* {showPostulaciones && <TableHead>Postulaciones</TableHead>} // TODO */}
              {showEstado && <TableHead className="min-w-[100px]">
                  <div className="flex items-center gap-1">
                    Estado
                    <InfoTooltip content="Estado actual del tema" />
                  </div>
                </TableHead>}
              {/* {showTipo && <TableHead>Tipo</TableHead>}
              <TableHead>Ciclo</TableHead> */}
              <TableHead className="text-right min-w-[80px]">Acción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>{tableContent}</TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

