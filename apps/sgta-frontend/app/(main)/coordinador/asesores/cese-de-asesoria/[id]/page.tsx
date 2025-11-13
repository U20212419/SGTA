"use client";

import Page from "@/features/asesores/views/cessation-advising-details";
import { useParams } from "next/navigation";

export default function CeseDeAsesoriaDetallePage() {
  const params = useParams();
  if (params.id){
    return <Page id={Number(params.id)}/>;
  }
}