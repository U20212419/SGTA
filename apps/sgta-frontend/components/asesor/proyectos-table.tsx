"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Coasesor, Tesista } from "@/features/temas/types/inscripcion/entities";
import { Tipo } from "@/features/temas/types/inscripcion/enums";
import { Tema } from "@/features/temas/types/temas/entidades";
import { EstadoTemaNombre } from "@/features/temas/types/temas/enums";
import { titleCase } from "@/lib/utils";
import { FileText, MessageSquare, Trash2 } from "lucide-react";

import { Carrera } from "@/features/temas/types/inscripcion/entities";
import { AreaConocimiento } from "@/features/temas/types/postulaciones/entidades";
import { SolicitarEliminarTema } from "@/features/temas/types/temas/data";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { InfoTooltip } from "../custom/info-tooltip";
import DeleteSolicitudTemaPopUp from "./delete-solicitud-tema-pop-up";
import { TemaDetailsDialog } from "./tema-details-modal";

interface PropuestasTableProps {
  temasData: Tema[];
  filter?: string[];
  isLoading?: boolean;
  error?: string | null;
  asesor?: Coasesor;
  onTemaInscrito?: () => void;
  areasDisponibles: AreaConocimiento[];
  carreras?: Carrera[];
}

/**
 * Muestra en una tabla la lista de temas dado un filtro inicial
 * @argument filter Permite filtrar los temas
 * @returns Tabla de temas filtrados
 */
export function ProyectosTable({
  temasData,
  isLoading,
  error,
  asesor,
  onTemaInscrito,
  areasDisponibles,
  carreras,
}: Readonly<PropuestasTableProps>) {
  const router = useRouter();
  const [temaSeleccionado, setTemaSeleccionado] = useState<Tema | null>(null);
    useState(false);

  const solicitarEliminarTema = async (temaId: number) => {
    try {
      await SolicitarEliminarTema(temaId);
      toast.success("Solicitud enviada correctamente");
    } catch (error) {
      console.error("Error al solicitar la eliminación del tema:", error);
      toast.error("Error al solicitar la eliminación del tema");
    } finally {
      onTemaInscrito?.();
    }
  };

  let tableBodyContent;
  if (isLoading) {
    tableBodyContent = (
      <TableRow>
        <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
          Cargando temas...
        </TableCell>
      </TableRow>
    );
  } else if (error) {
    tableBodyContent = (
      <TableRow>
        <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
          {error}
        </TableCell>
      </TableRow>
    );
  } else if (temasData.length === 0) {
    tableBodyContent = (
      <TableRow>
        <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
          No hay temas disponibles
        </TableCell>
      </TableRow>
    );
  } else {
    tableBodyContent = temasData.map((tema) => (
      <TableRow key={tema.id}>
        {/* Title */}
        <TableCell className="font-medium max-w-xs truncate">
          {tema.titulo}
        </TableCell>

        {/* Area */}
        <TableCell>{tema.area?.[0]?.nombre ?? "-"}</TableCell>

        {/* Asesor */}
        <TableCell>
          {tema.coasesores && tema.coasesores.length > 1 ? (
            tema.coasesores
              .filter((c) => c.nombres && c.rol === "Coasesor")
              .map((c) => <div key={c.nombres}>{c.nombres}</div>)
          ) : (
            <p className="text-gray-500">Sin asignar</p>
          )}
        </TableCell>

        {/* Tesistas */}
        <TableCell>
          {!tema.tesistas || tema.tesistas.length === 0 ? (
            <p className="text-gray-400">Sin asignar</p>
          ) : (
            (() => {
              const tesistasAsignados = tema.tesistas.filter(
                (e: Tesista) => e.asignado !== false
              );
              return tesistasAsignados.length === 0 ? (
                <p className="text-gray-400">Sin asignar</p>
              ) : (
                tesistasAsignados.map((e: Tesista, index) => (
                  <p key={index}>{e.nombres}</p>
                ))
              );
            })()
          )}
        </TableCell>

        {/* Tipo */}
        <TableCell>
          {(() => {
            let badgeClass = "";
            if (tema.estadoTemaNombre === Tipo.LIBRE) {
              badgeClass = "bg-purple-100 text-purple-800 hover:bg-purple-100";
            } else if (tema.estadoTemaNombre === Tipo.PREINSCRITO) {
              badgeClass = "bg-orange-100 text-orange-800 hover:bg-orange-100";
            } else if (tema.estadoTemaNombre === Tipo.INTERESADO) {
              badgeClass = "bg-blue-100 text-blue-800 hover:bg-blue-100";
            } else if (tema.estadoTemaNombre === Tipo.PENDIENTE_ELIMINACION) {
              badgeClass = "bg-red-100 text-red-800 hover:bg-red-100";
            } else if (tema.estadoTemaNombre === EstadoTemaNombre.EN_PROGRESO) {
              badgeClass = "bg-white-100 text-white-800 hover:bg-white-100";
            } else if (tema.estadoTemaNombre === EstadoTemaNombre.REGISTRADO) {
              badgeClass = "bg-green-100 text-green-800 hover:bg-green-100";
            } else if (tema.estadoTemaNombre === EstadoTemaNombre.INSCRITO) {
              badgeClass = "bg-purple-100 text-purple-800 hover:bg-purple-100";
            } else if (tema.estadoTemaNombre === EstadoTemaNombre.RECHAZADO) {
              badgeClass = "bg-red-100 text-red-800 hover:bg-red-100";
            } else {
              badgeClass = "bg-green-100 text-green-800 hover:bg-green-100";
            }
            return (
              <Badge variant="outline" className={badgeClass}>
                {titleCase((tema?.estadoTemaNombre ?? "").replace(/_/g, " "))}
              </Badge>
            );
          })()}
        </TableCell>
        
        {/* Actions */}
        <TableCell className="text-right">
          <div className="flex justify-center gap-2">
            {/* View Details */}
            <TemaDetailsDialog
              tema={tema}
              asesor={asesor}
              onTemaInscrito={onTemaInscrito}
            />

            {/* Exposiciones */}
            <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="cursor-pointer text-pucp-blue"
                    onClick={() => {
                      setTemaSeleccionado(tema);
                      router.push(`/asesor/proyectos/exposiciones/${tema.id}`);
                    }}
                  >
                    <MessageSquare className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Exposiciones</TooltipContent>
              </Tooltip>
            
            {/* Entregables */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="cursor-pointer text-pucp-blue"
                  onClick={() => {
                    setTemaSeleccionado(tema);
                    router.push(`/asesor/proyectos/entregables/${tema.id}`);
                  }}
                >
                  <FileText className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Entregables</TooltipContent>
            </Tooltip>

            {/* Solicitar eliminación */}
            <DeleteSolicitudTemaPopUp
              temaName={tema.titulo}
              onConfirmar={() => {solicitarEliminarTema(tema.id);}}
              trigger={
                <Button variant="ghost" size="icon" className="text-red-500">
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
    <TooltipProvider delayDuration={200}>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Título</TableHead>
              <TableHead>
                <div className="flex items-center gap-1">
                  Área
                  <InfoTooltip content="Área de conocimiento relacionada al tema" />
                </div>
              </TableHead>
              <TableHead>Coasesor(es)</TableHead>
              <TableHead>Estudiante(s)</TableHead>
              <TableHead>
                <div className="flex items-center gap-1">
                  Estado
                  <InfoTooltip content="Estado actual del tema" />
                </div>
              </TableHead>
              <TableHead className="text-center">Acción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>{tableBodyContent}</TableBody>
        </Table>
      </div>
    </TooltipProvider>
  );
}
