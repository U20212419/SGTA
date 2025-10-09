import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export interface DeleteTemaPopUpProps {
  temaName: string;
  onConfirmar: () => void;
  trigger: React.ReactNode;
}

const DeleteSolicitudTemaPopUp: React.FC<DeleteTemaPopUpProps> = ({
  temaName,
  onConfirmar,
  trigger,
}) => {
  return (
    <AlertDialog>
      <Tooltip>
        <TooltipTrigger asChild>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      </TooltipTrigger>
      <TooltipContent>Solicitar Eliminación</TooltipContent>
      </Tooltip>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Solicitar la eliminación del tema?</AlertDialogTitle>
          <AlertDialogDescription>
            ¿Estás seguro de que desea solicitar la eliminación del tema:{" "}
            <strong>{temaName}</strong>? Esta acción no se puede deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirmar}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            Solicitar eliminación
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteSolicitudTemaPopUp;

