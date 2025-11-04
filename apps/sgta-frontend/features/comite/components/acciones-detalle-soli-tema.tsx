import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SolicitudDetalle, SolicitudType } from "@/features/temas/types/solicitudes/entities";
import { Check, Eye, Info, X } from "lucide-react";
import { useState } from "react";
import { ModalAtencionSolicitud } from "./modal-atencion-solicitud";
import { AccionKeySolicitudTema } from "../dtos/AccionKeySolicitudTema";
import { ModalContentAprobacionesComiteText } from "../dtos/ModalContentAprobacionesComiteText";

interface AccionesDetalleSoliTemaProps {
  solicitud: SolicitudDetalle;
  setUpdateRequest: (value: boolean) => void;
  setBlockForceActionOptions: (value: boolean) => void;
}

const tooltipsSolicitudTema: Record<AccionKeySolicitudTema, string> = {
  ["observar tema"]:
    "Para observar el tema debe crear una solicitud de cambio de título o resumen.",
  ["aprobar tema"]:
    "Aprueba la solicitud y el tema será registrado. No debe haber solicitudes de cambios pendientes.",
  ["rechazar tema"]:
    "Rechaza la solicitud. No debe haber otras solicitudes pendientes.",
  ["aprobar solicitud"]:
    "Aprueba la solicitud y el cambio en el tema será efectuado.",
  ["rechazar solicitud"]:
    "Rechaza la solicitud e indica el motivo de rechazo de la solicitud.",
};



const modalContentAprobacionesTemaComiteText: Record<AccionKeySolicitudTema, ModalContentAprobacionesComiteText> = {
  ["observar tema"]: {
    headerTitle: "Confirmar Observación",
    description: "Ingrese el tipo de observación y un comentario para el tema de tesis",
    commentTitle: "Observación por registrar",
    placeholder: "Ej: Debe definir un mejor alcance del título/resumen",
  }
  ,
  ["aprobar tema"]: {
    headerTitle: "Confirmar Aprobación",
    description: "¿Seguro de aprobar esta solicitud?",
    commentTitle: "",
    placeholder: ""
  }
  ,
  ["rechazar tema"]: {
    headerTitle: "Rechazar Tema",
    description: "Ingrese el motivo de rechazo de la solicitud",
    commentTitle: "",
    placeholder: "Ej: El alcance no es suficiente para poder definirse como un proyecto de fin de carrera"
  }
  ,
  ["aprobar solicitud"]: {
      headerTitle: "Confirmar Aprobación",
      description: "¿Seguro que desea aprobar esta solicitud?",
      commentTitle: "",
      placeholder: ""
    }
  ,
  ["rechazar solicitud"]: {
      headerTitle: "Rechazar Solicitud",
      description: "Ingrese el motivo de rechazo de la solicitud",
      commentTitle: "",
      placeholder: "Ej: El alcance replanteado no es suficiente para poder definirse como un proyecto de fin de carrera"
    }
};

export const AccionesDetalleSoliTema: React.FC<
  AccionesDetalleSoliTemaProps
> = ({
  solicitud,
  setBlockForceActionOptions,
  setUpdateRequest
}) => {  
  const [dialogTypeOpen, setDialogTypeOpen] = useState<AccionKeySolicitudTema | "">("");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Acciones Disponibles</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <TooltipProvider>
          {solicitud.tipoSolicitud === SolicitudType.APROBACION_TEMA &&(
          <>
            {/* Observar solicitud de inscripcion de tema*/}
            <Dialog
              open={dialogTypeOpen === "observar tema"}
              onOpenChange={(o) => setDialogTypeOpen(o ? "observar tema" : "")}
            >
              <div className="flex items-center gap-2">
                <DialogTrigger asChild>
                  <Button
                    className="flex-1 bg-yellow-600 hover:bg-yellow-700"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                      Observar Tema
                  </Button>
                </DialogTrigger>
                <Tooltip>
                <TooltipTrigger asChild>
                  <span
                    tabIndex={-1}
                    className="inline-flex items-center justify-center rounded-md p-1"
                  >
                    <Info className="w-4 h-4 text-muted-foreground" />
                  </span>
                </TooltipTrigger>
                <TooltipContent>{tooltipsSolicitudTema["observar tema"]}</TooltipContent>
                </Tooltip>
              </div>
              <ModalAtencionSolicitud
                requestType={"observar tema"}
                modalContentCommitteeApprovalText={modalContentAprobacionesTemaComiteText["observar tema"]}
                solicitud={solicitud}
                setDialogTypeOpen={setDialogTypeOpen}
                setUpdateRequest={setUpdateRequest}
                setBlockForceActionOptions={setBlockForceActionOptions}
              />
            </Dialog>

            {/* Aprobar solicitud de inscripcion de tema*/}
            {(
            <Dialog
                open={dialogTypeOpen === "aprobar tema"}
                onOpenChange={(o) => setDialogTypeOpen(o ? "aprobar tema" : "")}
            >
                <div className="flex items-center gap-2">
                  <DialogTrigger asChild>
                    <Button
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Aprobar Tema
                    </Button>
                  </DialogTrigger>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span
                        tabIndex={-1}
                        className="inline-flex items-center justify-center rounded-md p-1"
                      >
                        <Info className="w-4 h-4 text-muted-foreground" />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>{tooltipsSolicitudTema["aprobar tema"]}</TooltipContent>
                  </Tooltip>
                </div>
                <ModalAtencionSolicitud
                  requestType={"aprobar tema"}
                  modalContentCommitteeApprovalText={modalContentAprobacionesTemaComiteText["aprobar tema"]}
                  solicitud={solicitud}
                  setDialogTypeOpen={setDialogTypeOpen}
                  setUpdateRequest={setUpdateRequest}
                  setBlockForceActionOptions={setBlockForceActionOptions}
                />
            </Dialog>
            )}

            {/* Rechazar solicitud de inscripcion de tema*/}
            {(
              <Dialog
                open={dialogTypeOpen === "rechazar tema"}
                onOpenChange={(o) => setDialogTypeOpen(o ? "rechazar tema" : "")}
              >
                <div className="flex items-center gap-2">
                  <DialogTrigger asChild>
                    <Button
                      variant="destructive"
                      className="flex-1"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Rechazar Tema
                    </Button>
                  </DialogTrigger>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span
                        tabIndex={-1}
                        className="inline-flex items-center justify-center rounded-md p-1"
                      >
                        <Info className="w-4 h-4 text-muted-foreground" />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>{tooltipsSolicitudTema["rechazar tema"]}</TooltipContent>
                  </Tooltip>
                </div>
                <ModalAtencionSolicitud
                  requestType={"rechazar tema"}
                  modalContentCommitteeApprovalText={modalContentAprobacionesTemaComiteText["rechazar tema"]}
                  solicitud={solicitud}
                  setDialogTypeOpen={setDialogTypeOpen}
                  setUpdateRequest={setUpdateRequest}
                  setBlockForceActionOptions={setBlockForceActionOptions}
                />
              </Dialog>
            )}
          </>
          )}

          {[SolicitudType.CAMBIO_TITULO, SolicitudType.CAMBIO_RESUMEN, SolicitudType.CAMBIO_OBJETIVOS, SolicitudType.CAMBIO_AREAS, SolicitudType.CAMBIO_SUBAREAS].includes(solicitud.tipoSolicitud) &&(
          <>
            {/* Aprobar solicitud de cambio de tema*/}
            {(
              <Dialog
                open={dialogTypeOpen === "aprobar solicitud"}
                onOpenChange={(o) => setDialogTypeOpen(o ? "aprobar solicitud" : "")}
              >
                <div className="flex items-center gap-2">
                  <DialogTrigger asChild>
                    <Button
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Aprobar Solicitud
                    </Button>
                  </DialogTrigger>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span
                        tabIndex={-1}
                        className="inline-flex items-center justify-center rounded-md p-1"
                      >
                        <Info className="w-4 h-4 text-muted-foreground" />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>{tooltipsSolicitudTema["aprobar solicitud"]}</TooltipContent>
                  </Tooltip>
                </div>
                <ModalAtencionSolicitud
                  requestType={"aprobar solicitud"}
                  modalContentCommitteeApprovalText={modalContentAprobacionesTemaComiteText["aprobar solicitud"]}
                  solicitud={solicitud}
                  setDialogTypeOpen={setDialogTypeOpen}
                  setUpdateRequest={setUpdateRequest}
                  setBlockForceActionOptions={setBlockForceActionOptions}
              />
              </Dialog>
            )}
              

            {/* Rechazar solicitud de cambio de tema*/}
            
              <Dialog
                open={dialogTypeOpen === "rechazar solicitud"}
                onOpenChange={(o) => setDialogTypeOpen(o ? "rechazar solicitud" : "")}
              >
                <div className="flex items-center gap-2">
                  <DialogTrigger asChild>
                    <Button
                      variant="destructive"
                      className="flex-1"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Rechazar Solicitud
                    </Button>
                  </DialogTrigger>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span
                        tabIndex={-1}
                        className="inline-flex items-center justify-center rounded-md p-1"
                      >
                        <Info className="w-4 h-4 text-muted-foreground" />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>{tooltipsSolicitudTema["rechazar solicitud"]}</TooltipContent>
                  </Tooltip>
                </div>
                <ModalAtencionSolicitud
                  requestType={"rechazar solicitud"}
                  modalContentCommitteeApprovalText={modalContentAprobacionesTemaComiteText["rechazar solicitud"]}
                  solicitud={solicitud}
                  setDialogTypeOpen={setDialogTypeOpen}
                  setUpdateRequest={setUpdateRequest}
                  setBlockForceActionOptions={setBlockForceActionOptions}
              />
              </Dialog>

          </>)}
        </TooltipProvider>
      </CardContent>
    </Card>
  );
};

