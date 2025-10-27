import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";

interface InfoTooltipProps {
  content: string | React.ReactNode;
  className?: string;
  iconClassName?: string;
}

export function InfoTooltip({ 
  content, 
  className, 
  iconClassName 
}: InfoTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          tabIndex={-1}
          className={`inline-flex items-center justify-center rounded-md p-1 ${className || ""}`}
        >
          <Info className={`w-4 h-4 text-muted-foreground ${iconClassName || ""}`} />
        </span>
      </TooltipTrigger>
      <TooltipContent>{content}</TooltipContent>
    </Tooltip>
  );
}