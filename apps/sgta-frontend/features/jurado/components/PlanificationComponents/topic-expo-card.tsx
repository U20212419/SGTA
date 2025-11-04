"use client";
import React, { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { ModalDisponibilidadJurado } from "@/features/jurado/components/modal-disponibilidad-jurado";
import { Tema, Usuario } from "@/features/jurado/types/jurado.types";
import { CalendarClock } from "lucide-react";

interface Props {
  exposicion: Tema;
  exposicionId: number;
}

const TemaExposicionCard: React.FC<Props> = ({ exposicion,exposicionId }) => {
  const [selectedJurado, setSelectedJurado] = useState<{
    id: string;
    nombre: string;
  } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const asesores = useMemo(
    () =>
      (exposicion?.usuarios ?? []).filter(
        (usuario) => usuario.rol?.nombre === "Asesor",
      ),
    [exposicion?.usuarios],
  );

  const jurados = useMemo(
    () =>
      (exposicion?.usuarios ?? []).filter(
        (usuario) => usuario.rol?.nombre === "Jurado",
      ),
    [exposicion?.usuarios],
  );

  const handleOpenModal = (jurado: Usuario) => {
    if (!jurado?.idUsario) {
      return;
    }

    const fullName = `${jurado.nombres ?? ""} ${jurado.apellidos ?? ""}`.trim();

    setSelectedJurado({
      id: jurado.idUsario.toString(),
      nombre: fullName,
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedJurado(null);
  };

  return (
    <Card>
      <CardHeader className="select-none">
        <CardTitle>
          {exposicion.codigo} - {exposicion.titulo}
        </CardTitle>
        <CardDescription className="space-y-3">
          {asesores.length > 0 && (
            <div>
              <strong>Asesores:</strong>
              <ul className="mt-2 list-disc pl-4 text-muted-foreground">
                {asesores.map((asesor) => (
                  <li key={asesor.idUsario}>
                    {asesor.nombres} {asesor.apellidos}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <strong>Miembros de jurado:</strong>
            {jurados.length === 0 ? (
              <p className="mt-2 text-muted-foreground">Sin jurados asignados.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {jurados.map((jurado) => (
                  <li
                    key={jurado.idUsario}
                    className="flex items-center justify-between gap-2 text-muted-foreground"
                  >
                    <span>
                      {jurado.nombres} {jurado.apellidos}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex items-center gap-2"
                      onPointerDown={(event) => {
                        event.stopPropagation();
                      }}
                      onPointerUp={(event) => {
                        event.stopPropagation();
                      }}
                      onClick={(event) => {
                        event.stopPropagation();
                        handleOpenModal(jurado);
                      }}
                    >
                      <CalendarClock className="h-4 w-4" />
                      <span className="text-xs font-medium">
                        Ver disponibilidad
                      </span>
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </CardDescription>
      </CardHeader>

      <ModalDisponibilidadJurado
        open={isModalOpen}
        onClose={handleCloseModal}
        juradoId={selectedJurado?.id ?? null}
        juradoNombre={selectedJurado?.nombre}
        exposicionId={exposicionId}
      />
    </Card>
  );
};

export default React.memo(TemaExposicionCard);