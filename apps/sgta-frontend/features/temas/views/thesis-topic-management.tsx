"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { fetchDeletedTopics } from "@/features/temas/types/temas/data";
import { DialogContent } from "@radix-ui/react-dialog";
import { ArchiveRestore, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { TemaEliminado } from "../types/temas/entidades";

const viewTexts = {
  searchbar: {
    placeholder: "Buscar por nombre de tema o tesista...",
  },
};

export default function ThesisTopicManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [deletedTopics, setDeletedTopics] = useState<TemaEliminado[]>([]);

  async function fetchDeletedThesisTopics(
    offset: number = 0,
    limit: number = 100,
  ) {
    try {
      setLoading(true);
      const data = await fetchDeletedTopics(offset, limit);
      setDeletedTopics(data);
    } catch (error) {
      console.error("Error retrieving deleted topics:", error);
      throw error; 
    } finally {
      setLoading(false);
    }
  }
  
  useEffect(() => {
    fetchDeletedThesisTopics();
  }, []);

  const filtrados = useMemo(() => {
    let f = deletedTopics;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      f = f.filter(
        (tema) =>
          tema.nombres?.toLowerCase().includes(q) ||
          tema.primerApellido?.toLowerCase().includes(q) ||
          tema.segundoApellido?.toLowerCase().includes(q) ||
          tema.titulo?.toLowerCase().includes(q)
      );
    }
  
    return f;
  }, [deletedTopics, searchQuery]);
  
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
          <TableCell className="font-medium min-w-[200px] max-w-[300px] truncate" title={tema.titulo}>
            {tema.titulo}
          </TableCell>
          <TableCell className="min-w-[150px] max-w-[250px] truncate">
            {[tema.nombres?.trim(), tema.primerApellido?.trim(), tema.segundoApellido?.trim()].filter(Boolean).join(" ")}
          </TableCell>
          <TableCell className="text-right min-w-[80px]">
            <div className="flex justify-center gap-2">
              <Dialog>
                <DialogTrigger asChild>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <ArchiveRestore className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Restaurar tema</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </DialogTrigger>
                <DialogContent>
                  <div className="p-4">
                    <h2 className="text-lg font-semibold mb-4">Restaurar tema</h2>
                    <p>¿Estás seguro de que deseas restaurar el tema {tema.titulo}?</p>
                    <div className="mt-6 flex justify-end gap-2">
                      <Button variant="outline">Cancelar</Button>
                      <Button>Restaurar</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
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
              <TableHead>Tema</TableHead>
              <TableHead>Tesista</TableHead>
              <TableHead className="text-center">Acción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>{tableBodyContent}</TableBody>
        </Table>
      </div>
    );
  };

  // Render
  return (
    <div className="space-y-8 mt-4 flex flex-col overflow-auto">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">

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
      </div>

      {/* Table */}
      <Card className="flex flex-col flex-1">
        {/* Header */}
        <CardHeader className="flex justify-between items-center">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">Temas eliminados</h2>
            <p className="text-sm text-muted-foreground">
              Restaura temas de tesis eliminados
            </p>
          </div>
        </CardHeader>

        {/* Body */}
        <CardContent>
          {DeletedTopicsTable()}
        </CardContent>
      </Card>
    </div>
  );
}

