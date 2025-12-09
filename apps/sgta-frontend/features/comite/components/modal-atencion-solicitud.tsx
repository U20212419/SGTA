"use client";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { SolicitudDetalle, TypeSolicitud } from "@/features/temas/types/solicitudes/entities";
import { DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { ModalContentAprobacionesComiteText } from "../dtos/ModalContentAprobacionesComiteText";
import { AccionKeySolicitudTema } from "../dtos/AccionKeySolicitudTema";
import { EstadoTemaNombre } from "@/features/temas/types/temas/enums";
import { cambiarEstadoTemaPorCoordinador, crearSolicitudCambioResumen, crearSolicitudCambioTitulo } from "@/features/temas/types/solicitudes/data";
import { toast } from "sonner";
import axiosInstance from "@/lib/axios/axios-instance";

interface ModalObservacionInscripcionTemaProps {
  requestType: AccionKeySolicitudTema,
  modalContentCommitteeApprovalText: ModalContentAprobacionesComiteText,
  solicitud: SolicitudDetalle,
  setDialogTypeOpen: (value: AccionKeySolicitudTema | "") => void,
  setBlockForceActionOptions: (value: boolean) => void,
  setUpdateRequest: (value: boolean) => void
}

export const ModalAtencionSolicitud: React.FC<
  ModalObservacionInscripcionTemaProps
> = ({
  requestType,
  modalContentCommitteeApprovalText,
  solicitud,
  setDialogTypeOpen,
  setBlockForceActionOptions,
  setUpdateRequest
}) => {
  const [comment, setComment] = useState("");
  const [errorComment, setErrorComment] = useState("");
  const [selectedObservations, setSelectedObservations] = useState({ titulo: false, resumen: false });
  const [observationRequestType, setObservationRequestType] = useState<TypeSolicitud>("no-enviar");
  const [errorObservationRequestType, setErrorObservationRequestType] = useState("");
  const [loading, setLoading] = useState(false);

  const getObservationRequestType = (selections: { titulo: boolean, resumen: boolean }): TypeSolicitud => {
    if (selections.titulo && selections.resumen) return "titulo y resumen";
    if (selections.titulo) return "titulo";
    if (selections.resumen) return "resumen";
    return "no-enviar";
  };

  useEffect(()=>{
    setErrorComment("");
    setErrorObservationRequestType("");
    setComment("");
    setSelectedObservations({ titulo: false, resumen: false });
    setObservationRequestType("no-enviar");
  }, []);

  useEffect(() => {
    const newType = getObservationRequestType(selectedObservations);
    setObservationRequestType(newType);
  }, [selectedObservations]);

  const getButtonClass = (type: AccionKeySolicitudTema) => {
  if (type === "aprobar tema" || type === "aprobar solicitud")
    return "bg-green-600 hover:bg-green-700";

  if (type === "rechazar tema" || type === "rechazar solicitud")
    return "bg-red-600 hover:bg-red-700";

  if (type === "observar tema")
    return "bg-yellow-600 hover:bg-yellow-700";

    return "";
  };

  const handleAccionSolicitud = async (requestType: AccionKeySolicitudTema) => {
    try {
      setLoading(true);
      if (requestType === "observar tema" || requestType === "aprobar tema" || requestType === "rechazar tema"){
        if (
          [EstadoTemaNombre.INSCRITO].includes(solicitud.estadoTema) ||
          (solicitud.estadoTema === EstadoTemaNombre.OBSERVADO && requestType !== "observar tema")
        ) {
          
          const actionToStateMap: Record<"observar tema" | "aprobar tema" | "rechazar tema", EstadoTemaNombre> = {
            ["observar tema"]: EstadoTemaNombre.OBSERVADO,
            ["aprobar tema"]: EstadoTemaNombre.REGISTRADO,
            ["rechazar tema"]: EstadoTemaNombre.RECHAZADO
          };

          const payload = {
            tema: {
              id: solicitud.temaId,
              estadoTemaNombre: actionToStateMap[requestType],
            },
            usuarioSolicitud: {
              comentario: comment,
              tipoSolicitudNombre: observationRequestType
            },
          };
          await cambiarEstadoTemaPorCoordinador(payload);
        }
        if (requestType === "observar tema"){
          if (observationRequestType === "resumen") {
            await crearSolicitudCambioResumen(solicitud.temaId, comment);
          }
          if (observationRequestType === "titulo") {
            await crearSolicitudCambioTitulo(solicitud.temaId, comment);
          }
          if (observationRequestType === "titulo y resumen") {
            await crearSolicitudCambioTitulo(solicitud.temaId, comment);
            await crearSolicitudCambioResumen(solicitud.temaId, comment);
          }
          
        }
      }
      else if (requestType === "aprobar solicitud" || requestType === "rechazar solicitud"){
        if (requestType === "aprobar solicitud") {
          await axiosInstance.post(`/temas/updatesolicitudesCoordinador?solicitudId=${solicitud.solicitudId}&respuesta=${encodeURIComponent("Aprobada")}`);
        }
        else if (requestType === "rechazar solicitud"){
          await axiosInstance.post(`/temas/rejectSolicitudesCambioTemaCoordinador?solicitudId=${solicitud.solicitudId}&respuesta=${comment}`);
        }
      }

      switch(requestType){
        case "observar tema":
          toast.success("Tema observado exitosamente.");
          break;
        case "aprobar tema":
          toast.success("Tema aprobado exitosamente."
          );
          break;
        case "rechazar tema":
            toast.success("Tema rechazado exitosamente.");
            break;
        case "aprobar solicitud":
          toast.success("Solicitud aprobada exitosamente.");
          break;
        case "rechazar solicitud":
          toast.success("Solicitud rechazada exitosamente.");
          break;
        default:
          toast.success("Solicitud procesada exitosamente.");
          break;
      }
      setBlockForceActionOptions(true);
      setUpdateRequest(true);
    } catch (error) {
      console.error("Error al procesar la solicitud:", error);
      toast.error("Ocurrió un error. Por favor, intente nuevamente.");
    } finally {
      setLoading(false);
      setDialogTypeOpen("");
    }
  };

  useEffect(()=>{
    if (requestType === "observar tema" && observationRequestType === "no-enviar"){
      setErrorObservationRequestType("Debe seleccionar un tipo de solicitud");
    }
    else if (requestType === "observar tema" && observationRequestType !== "no-enviar")
      setErrorObservationRequestType("");
    if (requestType === "observar tema" || requestType === "rechazar tema" || requestType === "rechazar solicitud"){
      if (!comment.trim()){
        if (requestType === "observar tema")
          setErrorComment("Debe registrar la observación por solicitar");
        if (requestType === "rechazar tema" || requestType === "rechazar solicitud")
          setErrorComment("Debe registrar el motivo de rechazo");
      }
    }
  }, [comment, requestType, observationRequestType]);

  return (
    <DialogContent>
    <DialogHeader>
      <DialogTitle>{modalContentCommitteeApprovalText.headerTitle}</DialogTitle>
        <DialogDescription>
          {modalContentCommitteeApprovalText.description}
        </DialogDescription>
      </DialogHeader>
        {requestType === "observar tema" &&
          <>
            <Label className="block">
              Tipo de Observación
            </Label>
            <div className="flex flex-col md:flex-row md:items-center md:space-x-6 space-y-3 md:space-y-0">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="observacion-titulo"
                  checked={selectedObservations.titulo}
                  onCheckedChange={(checked) => 
                    setSelectedObservations(prev => ({ ...prev, titulo: checked === true }))
                  }
                />
                <label
                  htmlFor="observacion-titulo"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                >
                  Título
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="observacion-resumen"
                  checked={selectedObservations.resumen}
                  onCheckedChange={(checked) => 
                    setSelectedObservations(prev => ({ ...prev, resumen: checked === true }))
                  }
                />
                <label
                  htmlFor="observacion-resumen"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                >
                  Resumen
                </label>
              </div>
            </div>
          </>
        }

        {requestType !== "aprobar solicitud" && requestType !== "aprobar tema" && (
          <>
            {modalContentCommitteeApprovalText.commentTitle && (
              <Label htmlFor="comment" className="block">
                {modalContentCommitteeApprovalText.commentTitle}
              </Label>
            )}

            <Textarea
              id="comment"
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
                if (setErrorComment && e.target.value.trim()) {
                  setErrorComment("");
                }
              }}
              className="min-h-[120px]"
              placeholder={modalContentCommitteeApprovalText.placeholder}
            />
          </>
        )}
      
    <DialogFooter>
      <Button
        variant="outline"
        onClick={()=>{setDialogTypeOpen("");}}
      >
        Cancelar
      </Button>
      <Button
        className={getButtonClass(requestType)}
        onClick={() => handleAccionSolicitud(requestType)}
        disabled={loading || errorComment !== "" || errorObservationRequestType !== ""}
      >
        {loading ? "Procesando..." : "Confirmar"}
      </Button>
    </DialogFooter>
  </DialogContent>
    
  );
};