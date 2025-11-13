"use client";

import { InfoTooltip } from "@/components/custom/info-tooltip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FiltrosPostulacionModal } from "@/features/temas/components/asesor/filtros-postulacion-modal";
import { PostulacionModal } from "@/features/temas/components/asesor/postulacion-modal";
import {
  aceptarPostulacionDeAlumno,
  contarPostulacionesAlAsesor,
  fetchPostulacionesAlAsesor,
  rechazarPostulacionDeAlumno,
} from "@/features/temas/types/postulaciones/data";
import { TemaDto } from "@/features/temas/types/postulaciones/entidades";
import { CheckCircle, Eye, Filter, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast, Toaster } from "sonner";
import { Postulacion } from "../../types/postulaciones/entidades";
import { AceptarPostulacionModal } from "./aceptar-postulacion-modal";
import PaginatedList from "./paginacion";
import { RechazarPostulacionModal } from "./rechazar-postulacion-modal";

export function PostulacionesTable() {
  const [selectedPostulacion, setSelectedPostulacion] =
    useState<Postulacion | null>(null);
  const [feedbackText, setFeedbackText] = useState("");
  const [showAcceptDialog, setShowAcceptDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showFilterDialog, setShowFilterDialog] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState<string>("");
  const [fechaFin, setFechaFin] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
  const [abrirModal, setAbrirModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [postulacionesData, setPostulacionesData] = useState<
    Postulacion[] | null
  >();
  const [debounceFechaFin, setDebounceFechaFin] = useState<string>("");
  const [debounceEstado, setDebounceEstado] = useState<string>("");
  const [page, setPage] = useState(1);
  const [itemsPerPage] = useState(10); // Puedes ajustar el número de items por página
  const [totalItems, setTotalItems] = useState(0); // Total de items para la paginación

  const fetchPostulaciones = async (
    debouncedSearchTerm: string,
    debounceEstado: string,
    debounceFechaFin: string,
    page: number,
    itemsPerPage: number,
  ) => {
    try {
      setLoading(true);
      const offset = (page - 1) * itemsPerPage;
      console.log({ debounceEstado });
      console.log({ debounceFechaFin });
      const data = await fetchPostulacionesAlAsesor(
        debouncedSearchTerm,
        debounceEstado,
        debounceFechaFin,
        itemsPerPage,
        offset,
      );
      setPostulacionesData(data);
    } catch {
      console.log("No se logró listar las postulaciones");
    } finally {
      setLoading(false);
    }
  };

  const fetchTotalItems = async (
    debouncedSearchTerm: string,
    debounceEstado: string,
    debounceFechaFin: string,
  ) => {
    try {
      const total = await contarPostulacionesAlAsesor(
        debouncedSearchTerm,
        debounceEstado,
        debounceFechaFin,
      );
      setTotalItems(total);
      console.log("Total de postulaciones:", total);
    } catch (error) {
      console.error("Error al contar las postulaciones:", error);
      setTotalItems(0);
    }
  };

  useEffect(() => {
    fetchTotalItems(debouncedSearchTerm, debounceEstado, debounceFechaFin);
  }, [debouncedSearchTerm, debounceEstado, debounceFechaFin]);

  useEffect(() => {
    fetchPostulaciones(
      debouncedSearchTerm,
      debounceEstado,
      debounceFechaFin,
      page,
      itemsPerPage,
    );
  }, [
    debouncedSearchTerm,
    debounceEstado,
    debounceFechaFin,
    page,
    itemsPerPage,
  ]);

  const handleOpenDialog = (postulacion: Postulacion) => {
    setAbrirModal(true);
    setSelectedPostulacion(postulacion);
    setFeedbackText("");
  };

  const handleOpenAcceptDialog = (postulacion: Postulacion) => {
    setAbrirModal(false);
    setSelectedPostulacion(postulacion);
    setFeedbackText("");
    setShowAcceptDialog(true);
  };

  const handleOpenRejectDialog = (postulacion: Postulacion) => {
    setAbrirModal(false);
    setSelectedPostulacion(postulacion);
    setFeedbackText("");
    setShowRejectDialog(true);
  };

  const handleApprove = async () => {
    // Aquí iría la lógica para aprobar la postulación
    console.log(
      "Aprobando postulación:",
      selectedPostulacion?.id,
      "Feedback:",
      feedbackText,
    );
    if (!selectedPostulacion) return;

    const temaDto: TemaDto = {
      usuarioId: selectedPostulacion.tesistas[0].id,
      temaId: selectedPostulacion?.id,
      comentario: `${selectedPostulacion.tesistas[0].comentario}|@@|${feedbackText}`,
    };

    try {
      await aceptarPostulacionDeAlumno(temaDto);
      toast.success("La postulación del alumno(a) fue aprobada.");
    } catch (error) {
      console.error("Error al aprobar la postulación del alumno:", error);
      toast.error(
        "Hubo un error al aprobar la postulación del alumno(a). Intentelo de nuevo.",
      );
    }

    setSelectedPostulacion(null);
    setAbrirModal(false);
    setFeedbackText("");
    setShowAcceptDialog(false);
    fetchPostulaciones(
      debouncedSearchTerm,
      debounceEstado,
      debounceFechaFin,
      page,
      itemsPerPage,
    );
  };

  const handleReject = async () => {
    // Aquí iría la lógica para rechazar la postulación
    console.log(
      "Rechazando postulación:",
      selectedPostulacion?.id,
      "Feedback:",
      feedbackText,
    );
    if (!selectedPostulacion) return;

    const temaDto: TemaDto = {
      usuarioId: selectedPostulacion.tesistas[0].id,
      temaId: selectedPostulacion?.id,
      comentario: `${selectedPostulacion.tesistas[0].comentario}|@@|${feedbackText}`,
    };

    try {
      await rechazarPostulacionDeAlumno(temaDto);
      toast.success("La postulación del alumno(a) fue rechazada.");
    } catch (error) {
      console.error("Error al rechazar la postulación del alumno:", error);
      toast.error(
        "Hubo un error al rechazar la postulación del alumno(a). Intentelo de nuevo.",
      );
    }

    setSelectedPostulacion(null);
    setAbrirModal(false);
    setFeedbackText("");
    setShowRejectDialog(false);
    fetchPostulaciones(
      debouncedSearchTerm,
      debounceEstado,
      debounceFechaFin,
      page,
      itemsPerPage,
    );
  };

  const handleClearFilters = () => {
    setFiltroEstado("");
    setFechaFin("");
    setShowFilterDialog(false);
    filtrarLosCampos();
  };

  useEffect(() => {
    console.log({ searchTerm });
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 1500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleChangeText = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const filtrarLosCampos = () => {
    setShowFilterDialog(false);
    setDebounceEstado(filtroEstado);
    setDebounceFechaFin(fechaFin);
  };

  console.log({ postulacionesData });
  console.log({ searchTerm });
  return (
    <div>
      <Toaster position="bottom-right" richColors />
      <div className="mb-6 flex flex-wrap gap-4 items-center">
        <div className="relative flex-1">
          <Input
            type="search"
            placeholder="Buscar por título o estudiante..."
            value={searchTerm}
            onChange={handleChangeText}
            className="w-full"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => setShowFilterDialog(true)}
          className="flex items-center gap-2"
        >
          <Filter className="h-4 w-4" />
          Filtros
          {(filtroEstado || fechaFin) && (
            <Badge variant="secondary" className="ml-1">
              {[filtroEstado ? 1 : 0, fechaFin ? 1 : 0].reduce(
                (a, b) => a + b,
                0,
              )}
            </Badge>
          )}
        </Button>
      </div>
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
              <TableHead>
                <div className="flex items-center gap-1">
                  Área
                  <InfoTooltip content="Área de conocimiento relacionada al tema" />
                </div>
              </TableHead>
              <TableHead>
                <div className="flex items-center gap-1">
                  Código(s)
                  <InfoTooltip content="Códigos de los estudiantes" />
                </div>
              </TableHead>
              <TableHead>Estudiante(s)</TableHead>
              <TableHead className="flex items-center gap-1">
                Estado
                <InfoTooltip content="Estado actual del tema"/>
              </TableHead>
              <TableHead>
                <div className="flex items-center gap-1">
                  Fecha Límite
                  <InfoTooltip content="Fecha hasta la que se puede postular al tema" />
                </div>
              </TableHead>
              <TableHead className="text-center">Acción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center py-8 text-muted-foreground"
                >
                  Cargando...
                </TableCell>
              </TableRow>
            ) : postulacionesData?.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center py-8 text-muted-foreground"
                >
                  No hay postulaciones disponibles
                </TableCell>
              </TableRow>
            ) : (
              postulacionesData?.map((postulacion) => (
                <TableRow
                  key={`${postulacion.id}-${postulacion.tesistas[0].id}`}
                >
                  <TableCell className="font-medium min-w-[100px] max-w-[200px] truncate">
                    {postulacion.codigo}
                  </TableCell>
                  <TableCell className="font-medium max-w-xs truncate">
                    {postulacion.titulo}
                  </TableCell>
                  <TableCell>
                    {postulacion.subareas[0].areaConocimiento.nombre}
                  </TableCell>
                  <TableCell>
                    {postulacion.tesistas
                      .map((tesista) => tesista.codigoPucp)
                      .join(", ")}
                  </TableCell>
                  <TableCell>
                    {postulacion.tesistas
                      .map(
                        (tesista) =>
                          `${tesista.nombres} ${tesista.primerApellido}`,
                      )
                      .join(", ")}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        postulacion.estadoUsuarioTema === "Aprobado"
                          ? "bg-green-100 text-green-800 hover:bg-green-100"
                          : postulacion.estadoUsuarioTema === "Rechazado"
                            ? "bg-red-100 text-red-800 hover:bg-red-100"
                            : "bg-yellow-100 text-yellow-800 hover:bg-yellow-100"
                      }
                    >
                      {postulacion.estadoUsuarioTema === "Aprobado"
                        ? "Aprobado"
                        : postulacion.estadoUsuarioTema === "Rechazado"
                          ? "Rechazado"
                          : "Pendiente"}
                    </Badge>
                  </TableCell>
                  <TableCell>{postulacion.fechaLimite.split("T")[0]}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-center gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenDialog(postulacion)}
                          >
                            <Eye className="h-4 w-4" />
                            <span className="sr-only">Ver detalles</span>
                          </Button>
                        </DialogTrigger>
                        {selectedPostulacion && abrirModal && (
                          <PostulacionModal
                            selectedPostulacion={selectedPostulacion}
                            setSelectedPostulacion={setSelectedPostulacion}
                            feedbackText={feedbackText}
                            setFeedbackText={setFeedbackText}
                            handleOpenRejectDialog={handleOpenRejectDialog}
                            handleOpenAcceptDialog={handleOpenAcceptDialog}
                          />
                        )}
                      </Dialog>
                      {postulacion.estadoUsuarioTema === "Pendiente" && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-500"
                            onClick={() => handleOpenRejectDialog(postulacion)}
                          >
                            <X className="h-4 w-4" />
                            <span className="sr-only">Rechazar</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-green-500"
                            onClick={() => handleOpenAcceptDialog(postulacion)}
                          >
                            <CheckCircle className="h-4 w-4" />
                            <span className="sr-only">Aprobar</span>
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      {/* Modal para aceptar postulación */}
      <Dialog open={showAcceptDialog} onOpenChange={setShowAcceptDialog}>
        <AceptarPostulacionModal
          selectedPostulacion={selectedPostulacion}
          feedbackText={feedbackText}
          setFeedbackText={setFeedbackText}
          setShowAcceptDialog={setShowAcceptDialog}
          handleApprove={handleApprove}
        />
      </Dialog>
      {/* Modal para rechazar postulación */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <RechazarPostulacionModal
          selectedPostulacion={selectedPostulacion}
          feedbackText={feedbackText}
          setFeedbackText={setFeedbackText}
          setShowRejectDialog={setShowRejectDialog}
          handleReject={handleReject}
        />
      </Dialog>
      {/* Modal para filtros */}
      <Dialog open={showFilterDialog} onOpenChange={setShowFilterDialog}>
        <FiltrosPostulacionModal
          filtroEstado={filtroEstado}
          setFiltroEstado={setFiltroEstado}
          fechaFin={fechaFin}
          setFechaFin={setFechaFin}
          handleClearFilters={handleClearFilters}
          filtrarLosCampos={filtrarLosCampos}
        />
      </Dialog>
      {/*Paginación*/}
      <div className="mt-6">
        <PaginatedList
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          page={page}
          setPage={setPage}
        />
      </div>
    </div>
  );
}
