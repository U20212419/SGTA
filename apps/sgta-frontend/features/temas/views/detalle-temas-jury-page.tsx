"use client";

import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import React from "react";
import { Tema } from "../types/temas/entidades";

import { TemasDetalleExposiciones } from "@/features/jurado/components/temas-detalle-exposiciones";
import { DetalleTema } from "../components/asesor/detalle-tema-card";
import HistorialTemaCard from "../components/asesor/historial-tema-card";
import { EstadoTemaNombre } from "../types/temas/enums";
import { Button } from "@/components/ui/button";


interface DetalleTemasJuryPageProps {
  tema: Tema | null;
  setTema: React.Dispatch<React.SetStateAction<Tema | null>>;
  loading: boolean;
}


const DetalleTemasJuryPage: React.FC<
  DetalleTemasJuryPageProps
> = ({ tema, setTema, loading }) => {
  const [position, setPosition] = React.useState("bottom");

  return (
    <div className="space-y-8 mt-4">
      <div>
        <h1 className="text-3xl font-bold text-[#042354]">Detalles del tema</h1>
      </div>

          <Card>
            <CardContent>
              {tema ? (
                <DetalleTema tema={tema} />
              ) : (
                <p className="text-sm text-muted-foreground">
                  No hay tema seleccionado.
                </p>
              )}
            </CardContent>
            <CardFooter className="pt-0">
              <Button
                className="ml-auto"
                aria-label="Postular como Jurado"
                disabled={!tema || loading}
              >
                Postular como Jurado
              </Button>
            </CardFooter>
          </Card>
    </div>
  );
};

export default DetalleTemasJuryPage;

