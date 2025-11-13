"use client";

import { InfoTooltip } from "@/components/custom/info-tooltip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ContactoModal } from "@/features/temas/components/asesor/contacto-modal";
import { PropuestasModal } from "@/features/temas/components/asesor/propuesta-modal";
import {
  enlazarTesistasATemaPropuestoDirecta,
  fetchTemasPropuestosAlAsesor,
  fetchTemasPropuestosPorSubAreaConocimiento,
  postularTemaPropuestoGeneral,
  rechazarTema,
} from "@/features/temas/types/propuestas/data";
import {
  Area,
  Proyecto_M,
  SubAreaConocimiento,
} from "@/features/temas/types/propuestas/entidades";
import axiosInstance from "@/lib/axios/axios-instance";
import { CheckCircle, Eye, FileSearch2, Mail, Send, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast, Toaster } from "sonner";
import { buscarTemasSimilaresALaPropuesta } from "../../types/propuestas/data";
import { TemaSimilar } from "../../types/propuestas/entidades";
import { TemasSimilaresModal } from "./temas-similares-modal";

// Obtener todas las áreas únicas para el filtro

interface PropuestasTableProps {
  propuestasData?: Proyecto_M[];
  setPropuestasData?: (propuestasData: Proyecto_M[]) => void;
  areasData?: Area[];
  searchTerm?: string;
  setSearchTerm?: (searchTerm: string) => void;
  subAreasData?: SubAreaConocimiento[];
  isLoading?: boolean;
};

export function PropuestasTable({
  propuestasData,
  setPropuestasData,
  areasData,
  searchTerm,
  setSearchTerm,
  subAreasData,
  isLoading,
}: PropuestasTableProps) {
  const [areaFilter, setAreaFilter] = useState<string | null>(null);
  const [selectedPropuesta, setSelectedPropuesta] = useState<Proyecto_M | null>(
    null,
  );
  // Estados para los modales existentes
  const [comentario, setComentario] = useState("");
  const [aceptarPropuesta, setAceptarPropuesta] = useState(false);
  const [postularPropuesta, setPostularPropuesta] = useState(false);
  const [rechazarPropuesta, setRechazarPropuesta] = useState(false);
  const [tipoRechazo, setTipoRechazo] = useState(0);

  // Estados para el modal de contacto
  const [isContactoModalOpen, setIsContactoModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openSimilarDialog, setOpenSimilarDialog] = useState(false);
  const [temasSimilares, setTemasSimilares] = useState<TemaSimilar[]>([]);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const propuestasFiltradas = propuestasData?.filter((propuesta) => {
    // Filtrar por área si hay un filtro de área seleccionado
    if (
      areaFilter &&
      !propuesta.subareas.some(
        (subArea) => subArea.areaConocimiento.nombre === areaFilter,
      )
    ) {
      return false;
    }
    return true;
  });

  // Lógica de la API para enviar correo
  const handleEnviarConsulta = async (comentarioModal: string) => {
    if (!selectedPropuesta || !selectedPropuesta.id) {
      toast.error("No se pudo identificar la propuesta para enviar el correo.");
      return;
    }

    setIsSubmitting(true);
    const toastId = toast.loading("Enviando correo a los participantes...");

    try {
      const params = new URLSearchParams();
      params.append("propuestaId", selectedPropuesta.id.toString());
      if (comentarioModal) {
          params.append("comentario", comentarioModal);
      }
      await axiosInstance.post(`/notifications/enviar-consulta-propuesta?${params.toString()}`);
      
      toast.success("Correo enviado exitosamente.", { id: toastId });
      setIsContactoModalOpen(false); // Cerramos el modal en caso de éxito
    } catch (error) {
      console.error("Error al enviar el correo de consulta:", error);
      toast.error("Hubo un error al enviar el correo.", { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Función para abrir el modal de contacto
  const handleOpenContactoModal = (propuesta: Proyecto_M) => {
    setSelectedPropuesta(propuesta);
    setIsContactoModalOpen(true);
  };

  const handleOpenDialog = (propuesta: Proyecto_M) => {
    console.log("abriendo detalle ...");
    console.log({ propuesta });
    setSelectedPropuesta(propuesta);
    setRechazarPropuesta(false);
    setAceptarPropuesta(false);
    setPostularPropuesta(false);
  };

  const submitPostulacion = async () => {
    console.log({ comentario });
    console.log({ selectedPropuesta });
    if (selectedPropuesta) {
      try {
        await postularTemaPropuestoGeneral(
          selectedPropuesta?.estudiantes[0]?.id,
          selectedPropuesta?.id,
          comentario,
        );

        toast.success("¡La postulación al tema se registró correctamente!");
      } catch (error) {
        console.error("Error al postular el tema:", error);
        toast.error("Hubo un error al postular al tema. Intentelo de nuevo.");
      }
    }
    if (subAreasData) {
      const propuestasGenerales =
        await fetchTemasPropuestosPorSubAreaConocimiento(
          subAreasData,
          "",
          50,
          0,
        );
      setPropuestasData?.(propuestasGenerales);
    }
    router.refresh();
  };

  const submitAceptacion = async () => {
    console.log("Ingresando a aceptación...");
    console.log({ comentario });
    console.log({ selectedPropuesta });
    if (selectedPropuesta) {
      try {
        await enlazarTesistasATemaPropuestoDirecta(
          selectedPropuesta?.estudiantes?.map((item) => item.id),
          selectedPropuesta?.id,
          comentario,
        );

        toast.success("¡La inscripción al tema se registró correctamente!");
      } catch (error) {
        console.error("Error al inscribirse el tema:", error);
        toast.error(
          "Hubo un error al inscribirse al tema. Intentelo de nuevo.",
        );
      }
    }
    const propuestasDirectas = await fetchTemasPropuestosAlAsesor("", 50, 0);
    setPropuestasData?.(propuestasDirectas);
    router.refresh();
  };

  const submitRechazo = async () => {
    console.log({ comentario });
    console.log({ selectedPropuesta });
    console.log({ tipoRechazo });
    if (selectedPropuesta) {
      try {
        if (selectedPropuesta) {
          await rechazarTema(
            selectedPropuesta?.estudiantes[0]?.id,
            selectedPropuesta?.id,
            comentario,
          );
        }

        toast.success("¡El rechazo al tema se registró correctamente!");
      } catch (error) {
        console.error("Error al rechazar el tema:", error);
        toast.error("Hubo un error al rechazar al tema. Intentelo de nuevo.");
      }
    }

    const propuestasDirectas = await fetchTemasPropuestosAlAsesor("", 50, 0);
    setPropuestasData?.(propuestasDirectas);
    router.refresh();
  };

  const handlerAceptarPropuesta = (propuesta: Proyecto_M) => {
    setPostularPropuesta(false);
    setRechazarPropuesta(false);
    setAceptarPropuesta(true);
    setSelectedPropuesta(propuesta);
  };

  const handlerPostularPropuesta = (propuesta: Proyecto_M) => {
    setAceptarPropuesta(false);
    setRechazarPropuesta(false);
    setPostularPropuesta(true);
    setSelectedPropuesta(propuesta);
  };

  const handlerRechazarPropuesta = (propuesta: Proyecto_M) => {
    setAceptarPropuesta(false);
    setRechazarPropuesta(true);
    setPostularPropuesta(false);
    setSelectedPropuesta(propuesta);
  };

  const handleListarTemasSimilares = async (data : Proyecto_M) => {
    if (!data || !data.id) return;
    try {
      setLoading(true);
      const ts = await buscarTemasSimilaresALaPropuesta(data?.id);
      setTemasSimilares(ts);
      setOpenSimilarDialog(true);
    } catch (error) {
      console.error("Error al listar temas similares:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toaster position="bottom-right" richColors />
      <div>
        <div className="mb-6 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Input
              type="search"
              placeholder="Buscar por título o estudiante..."
              value={searchTerm}
              onChange={(e) => setSearchTerm?.(e.target.value)}
              className="w-full"
            />
          </div>
          <div className="w-full md:w-64">
            <Select
              value={areaFilter || "all"}
              onValueChange={(value) =>
                setAreaFilter(value === "all" ? null : value)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Filtrar por área" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las áreas</SelectItem>
                {areasData?.map((area) => (
                  <SelectItem key={area.id} value={area.nombre}>
                    {area.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        {isLoading && propuestasData ? (
          <p className="text-sm text-muted-foreground">
            Cargando propuestas...
          </p>
        ) : (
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
                  <TableHead>Estudiante(s)</TableHead>
                  {propuestasData && propuestasData.length > 0 && propuestasData[0].tipo === "general" ? (
                    <TableHead>
                      <div className="flex items-center gap-1">
                        Postulaciones
                        <InfoTooltip content="Cantidad de postulaciones de asesores" />
                      </div>
                    </TableHead>
                  ) : (
                    <></>
                  )}
                  <TableHead>
                    <div className="flex items-center gap-1">
                      Fecha Límite
                      <InfoTooltip content="Fecha hasta la que se puede postular al tema" />
                    </div>
                  </TableHead>
                  {/*<TableHead>Tipo</TableHead>*/}
                  <TableHead className="text-center">Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {propuestasFiltradas?.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center py-8 text-muted-foreground"
                    >
                      No hay propuestas disponibles
                    </TableCell>
                  </TableRow>
                ) : (
                  propuestasFiltradas?.map((propuesta) => (
                    <TableRow key={propuesta.id}>
                      <TableCell className="font-medium min-w-[100px] max-w-[200px] truncate">
                        {propuesta.codigo}
                      </TableCell>
                      <TableCell className="font-medium max-w-xs truncate" title={propuesta.titulo}>
                        {propuesta.titulo}
                      </TableCell>
                      <TableCell>
                        {Array.from(
                          new Set(
                            propuesta.subareas
                              .map(
                                (subArea) => subArea?.areaConocimiento?.nombre,
                              )
                              .filter(Boolean), // Filtra los valores null o undefined
                          ),
                        ).join(", ")}
                      </TableCell>
                      <TableCell>
                        {propuesta.estudiantes
                          .map(
                            (estudiante) =>
                              `${estudiante.nombres} ${estudiante.primerApellido} ${estudiante.segundoApellido}`,
                          )
                          .join(", ")}
                      </TableCell>
                      {propuestasData && propuestasData.length > 0 && propuestasData[0].tipo === "general" ? (
                      <TableCell>
                        {" "}
                        {/*Se necesita ver la cantidad de asesores postulando (Pendiente)*/}
                        {propuesta.cantPostulaciones &&
                        propuesta.cantPostulaciones > 0 ? (
                          <Badge
                            variant="outline"
                            className="bg-blue-100 text-blue-800 hover:bg-blue-100"
                          >
                            {propuesta.cantPostulaciones}
                          </Badge>
                        ) : (
                          <span>-</span>
                        )}
                      </TableCell>)
                      : (<></>)
                      }
                      <TableCell>
                        {propuesta.fechaLimite ? (
                          new Date(propuesta.fechaLimite).toLocaleDateString()
                        ) : (
                          <p className="text-gray-500">Sin fecha</p>
                        )}
                      </TableCell>
                      {/*<TableCell>
                        <Badge
                          variant="outline"
                          className={
                            propuesta.tipo === "directa"
                              ? "bg-purple-100 text-purple-800 hover:bg-purple-100"
                              : "bg-green-100 text-green-800 hover:bg-green-100"
                          }
                        >
                          {propuesta.tipo === "directa" ? "Directa" : "General"}
                        </Badge>
                      </TableCell>*/}
                      <TableCell className="text-right">
                        <div className="flex justify-center gap-2">
                          {/* Botón para Ver Detalles */}
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleOpenDialog(propuesta)}
                                title="Ver detalles"
                              >
                                <Eye className="h-4 w-4" />
                                <span className="sr-only">Ver detalles</span>
                              </Button>
                            </DialogTrigger>
                            {selectedPropuesta &&
                              !aceptarPropuesta &&
                              !postularPropuesta &&
                              !rechazarPropuesta && (
                                <PropuestasModal
                                  data={selectedPropuesta}
                                  setSelectedPropuesta={setSelectedPropuesta}
                                  setComentario={setComentario}
                                  submitPostulacion={submitPostulacion}
                                  submitAceptacion={submitAceptacion}
                                  submitRechazo={submitRechazo}
                                  aceptarPropuesta={aceptarPropuesta}
                                  setAceptarPropuesta={setAceptarPropuesta}
                                  postularPropuesta={postularPropuesta}
                                  setPostularPropuesta={setPostularPropuesta}
                                  rechazarPropuesta={rechazarPropuesta}
                                  setRechazarPropuesta={setRechazarPropuesta}
                                  setTipoRechazo={setTipoRechazo}
                                />
                              )}
                          </Dialog>

                          {/* Botón para Enviar Correo */}
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Enviar consulta por correo"
                            onClick={() => handleOpenContactoModal(propuesta)}
                          >
                            <Mail className="h-4 w-4 text-gray-600" />
                            <span className="sr-only">Enviar Correo</span>
                          </Button>
                            
                          {/* Botón para Buscar temas similares */}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleListarTemasSimilares(propuesta)}
                            title="Ver temas similares"
                            disabled={loading}
                          >
                            <FileSearch2 className="h-4 w-4"/>
                          </Button>

                          {/* Botones Condicionales */}
                          {propuesta.tipo === "general" && (
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-[#042354]"
                                  onClick={() =>
                                    handlerPostularPropuesta(propuesta)
                                  }
                                  title="Postular"
                                >
                                  <Send className="h-4 w-4" />
                                  <span className="sr-only">Postular</span>
                                </Button>
                              </DialogTrigger>
                              {selectedPropuesta && postularPropuesta && (
                                <PropuestasModal
                                  data={selectedPropuesta}
                                  setSelectedPropuesta={setSelectedPropuesta}
                                  setComentario={setComentario}
                                  submitPostulacion={submitPostulacion}
                                  submitAceptacion={submitAceptacion}
                                  submitRechazo={submitRechazo}
                                  aceptarPropuesta={aceptarPropuesta}
                                  setAceptarPropuesta={setAceptarPropuesta}
                                  postularPropuesta={postularPropuesta}
                                  setPostularPropuesta={setPostularPropuesta}
                                  rechazarPropuesta={rechazarPropuesta}
                                  setRechazarPropuesta={setRechazarPropuesta}
                                  setTipoRechazo={setTipoRechazo}
                                />
                              )}
                            </Dialog>
                          )}
                          {propuesta.tipo === "directa" && (
                            <>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-red-500"
                                    onClick={() =>
                                      handlerRechazarPropuesta(propuesta)
                                    }
                                    title="Rechazar"
                                  >
                                    <X className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                                {selectedPropuesta && rechazarPropuesta && (
                                  <PropuestasModal
                                    data={selectedPropuesta}
                                    setSelectedPropuesta={setSelectedPropuesta}
                                    setComentario={setComentario}
                                    submitPostulacion={submitPostulacion}
                                    submitAceptacion={submitAceptacion}
                                    submitRechazo={submitRechazo}
                                    aceptarPropuesta={aceptarPropuesta}
                                    setAceptarPropuesta={setAceptarPropuesta}
                                    postularPropuesta={postularPropuesta}
                                    setPostularPropuesta={setPostularPropuesta}
                                    rechazarPropuesta={rechazarPropuesta}
                                    setRechazarPropuesta={setRechazarPropuesta}
                                    setTipoRechazo={setTipoRechazo}
                                  />
                                )}
                              </Dialog>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-green-500"
                                    onClick={() =>
                                      handlerAceptarPropuesta(propuesta)
                                    }
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                                {selectedPropuesta && aceptarPropuesta && (
                                  <PropuestasModal
                                    data={selectedPropuesta}
                                    setSelectedPropuesta={setSelectedPropuesta}
                                    setComentario={setComentario}
                                    submitPostulacion={submitPostulacion}
                                    submitAceptacion={submitAceptacion}
                                    submitRechazo={submitRechazo}
                                    aceptarPropuesta={aceptarPropuesta}
                                    setAceptarPropuesta={setAceptarPropuesta}
                                    postularPropuesta={postularPropuesta}
                                    setPostularPropuesta={setPostularPropuesta}
                                    rechazarPropuesta={rechazarPropuesta}
                                    setRechazarPropuesta={setRechazarPropuesta}
                                    setTipoRechazo={setTipoRechazo}
                                  />
                                )}
                              </Dialog>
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
        )}
      </div>

      <Dialog
        open={openSimilarDialog}
        onOpenChange={setOpenSimilarDialog}
      >
        <DialogContent className="max-w-xl p-0">
          {temasSimilares.length === 0 ? (
            <div className="w-full max-w-xl mx-auto p-6 bg-white rounded-sm">
              <div className="flex items-center text-green-600 gap-2 font-semibold text-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
                <DialogTitle>No se han encontrado temas similares</DialogTitle>
              </div>
              <p className="text-sm text-muted-foreground mt-1 mb-4">
                Hemos detectado que la propuesta no tiene similitudes con
                ningún proyectos de fin de carrera existentes.
              </p>
            </div>
          ) : (
            <TemasSimilaresModal temasSilimares={temasSimilares} />
          )}
        </DialogContent>
      </Dialog>  

      <ContactoModal
        isOpen={isContactoModalOpen}
        onClose={() => setIsContactoModalOpen(false)}
        onSubmit={handleEnviarConsulta}
        propuesta={selectedPropuesta}
        isLoading={isSubmitting}
      />
    </>
  );
}
          