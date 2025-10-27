"use client";

import { ObservacionesAlumnoView } from "@/features/temas/views/observaciones-card-alumno";
import { useParams } from "next/navigation";

export default function ObservacionesDetallePage() {
  const params = useParams();
  if (params.id){
    return <ObservacionesAlumnoView temaId={Number(params.id)}/>;
  }
  
}