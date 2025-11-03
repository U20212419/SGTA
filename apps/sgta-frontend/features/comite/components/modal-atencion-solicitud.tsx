"use client";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SolicitudDetalle, TypeSolicitud } from "@/features/temas/types/solicitudes/entities";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  const defaultObservationRequestType = "no-enviar";
  const [comment, setComment] = useState("");
  const [errorComment, setErrorComment] = useState("");
  const [observationRequestType, setObservationRequestType] = useState<TypeSolicitud>("no-enviar");
  const [errorObservationRequestType, setErrorObservationRequestType] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(()=>{
    setErrorComment("");
    setErrorObservationRequestType("");
    setComment("");
    setObservationRequestType("no-enviar");
  }, []);


  const handleAccionSolicitudInscripcion = async (requestType: AccionKeySolicitudTema) => {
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

      // Show Succes Message
      toast.success(`Solicitud ${requestType.toLowerCase()} exitosamente.`);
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
            {/* Request type selection for observation*/}
            <Label htmlFor="observation-type" className="block">
              Tipo de Observación
            </Label>
            <Select
              defaultValue={defaultObservationRequestType}
              value={observationRequestType}
              onValueChange={(value) => {
                if (setObservationRequestType) setObservationRequestType(value as TypeSolicitud);
              }}
            >
              <SelectTrigger id="observation-type" className="w-full">
                <SelectValue placeholder="Elegir tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="no-enviar">Sin solicitud</SelectItem>
                <SelectItem value="titulo">Cambio de título</SelectItem>
                <SelectItem value="resumen">Cambio de resumen</SelectItem>
                <SelectItem value="titulo y resumen">Cambio de título y resumen</SelectItem>
              </SelectContent>
            </Select>
            {errorObservationRequestType && (
              <p className="text-sm mb-2 text-red-600">{errorObservationRequestType}</p>
            )}
          </>
        }

        {/* Comment */}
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

            {errorComment && (
              <p className="mb-2 text-sm text-red-600">{errorComment}</p>
            )}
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
        onClick={()=>{
          handleAccionSolicitudInscripcion(requestType);
        }}
        disabled={loading || errorComment !== "" || errorObservationRequestType !== ""}
      >
        {loading ? "Procesando..." : "Confirmar"}
      </Button>
    </DialogFooter>
  </DialogContent>
    
  );
};

