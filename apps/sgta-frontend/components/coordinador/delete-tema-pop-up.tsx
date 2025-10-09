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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from "@/components/ui/tooltip";

export interface DeleteTemaPopUpProps {
  temaName: string;
  onConfirmar: () => void;
  trigger: React.ReactNode;
}

const DeleteTemaPopUp: React.FC<DeleteTemaPopUpProps> = ({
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
        <TooltipContent>Eliminar</TooltipContent>
      </Tooltip>
      
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar tema?</AlertDialogTitle>
          <AlertDialogDescription>
            ¿Estás seguro de que deseas eliminar el tema:{" "}
            <strong>{temaName}</strong>? Esta acción desactiva el tema, se libera al asesor y a los tesistas. No se envían solicitudes de cambios ni se puede deshacer. 
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirmar}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            Eliminar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteTemaPopUp;

