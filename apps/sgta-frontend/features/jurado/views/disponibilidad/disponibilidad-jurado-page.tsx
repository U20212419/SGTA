"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { listarDisponibilidadesJurado, registrarDisponibilidadJurado } from "@/features/jurado/services/disponibilidad-service";
import { getExposicionesJurado } from "@/features/jurado/services/jurado-service";
import { DisponibilidadJurado } from "@/features/jurado/types/disponibilidad.types";
import { ExposicionJurado } from "@/features/jurado/types/jurado.types";

const formSchema = z
  .object({
    exposicionId: z.string().min(1, "Seleccione una exposición"),
    fecha: z.string().min(1, "Seleccione una fecha"),
    horaInicio: z.string().min(1, "Ingrese la hora de inicio"),
    horaFin: z.string().min(1, "Ingrese la hora de fin"),
  })
  .refine((data) => data.horaFin > data.horaInicio, {
    path: ["horaFin"],
    message: "La hora fin debe ser posterior a la hora de inicio",
  });

type FormValues = z.infer<typeof formSchema>;

const DisponibilidadJuradoPage = () => {
  const [exposiciones, setExposiciones] = useState<ExposicionJurado[]>([]);
  const [disponibilidades, setDisponibilidades] = useState<
    DisponibilidadJurado[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const idToken = useAuthStore((state) => state.idToken);

  const {
    control,
    handleSubmit,
    register,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      exposicionId: "",
      fecha: "",
      horaInicio: "",
      horaFin: "",
    },
  });

  const fetchDisponibilidades = useCallback(async () => {
    const data = await listarDisponibilidadesJurado();
    setDisponibilidades(data);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [exposicionesData] = await Promise.all([
          idToken ? getExposicionesJurado(idToken) : Promise.resolve([]),
        ]);

        setExposiciones(exposicionesData);
        await fetchDisponibilidades();
      } catch (error) {
        console.error("Error al cargar datos de disponibilidad del jurado:", error);
        toast({
          title: "No se pudieron cargar los datos",
          description:
            "Ocurrió un problema al cargar la información. Inténtalo nuevamente.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [fetchDisponibilidades, idToken, toast]);

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      await registrarDisponibilidadJurado({
        exposicionId: Number(values.exposicionId),
        fecha: values.fecha,
        horaInicio: values.horaInicio,
        horaFin: values.horaFin,
      });

      toast({
        title: "Disponibilidad registrada",
        description: "Se registró tu disponibilidad en estado TENTATIVA.",
      });

      reset();
      await fetchDisponibilidades();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo registrar la disponibilidad.";
      toast({
        title: "No se pudo registrar",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const exposicionesOrdenadas = useMemo(() => {
    return [...exposiciones].sort(
      (a, b) => a.fechahora.getTime() - b.fechahora.getTime(),
    );
  }, [exposiciones]);

  const exposicionPorId = useMemo(() => {
    const map = new Map<number, ExposicionJurado>();
    exposiciones.forEach((expo) => {
      map.set(expo.id_exposicion, expo);
    });
    return map;
  }, [exposiciones]);

  const formatFecha = (value: string) => {
    if (!value) return "-";
    try {
      return format(parseISO(value), "dd 'de' MMMM 'de' yyyy", { locale: es });
    } catch (error) {
      return value;
    }
  };

  const formatHora = (value: string) => {
    if (!value) return "-";
    return value.length >= 5 ? value.slice(0, 5) : value;
  };

  return (
    <div className="flex-1 space-y-6 overflow-y-auto p-4 md:p-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold" style={{ color: "#042354" }}>
          Disponibilidad como jurado
        </h1>
        <p className="text-muted-foreground">
          Registra tus horarios disponibles para las exposiciones asignadas.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Nueva disponibilidad</CardTitle>
          <CardDescription>
            Selecciona la exposición y el rango horario en el que estarás disponible.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-4 md:grid-cols-2"
            onSubmit={handleSubmit(onSubmit)}
          >
            <div className="md:col-span-2">
              <Label htmlFor="exposicionId">Exposición</Label>
              <Controller
                control={control}
                name="exposicionId"
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={isLoading || exposicionesOrdenadas.length === 0}
                  >
                    <SelectTrigger id="exposicionId">
                      <SelectValue placeholder="Selecciona una exposición" />
                    </SelectTrigger>
                    <SelectContent>
                      {exposicionesOrdenadas.map((expo) => (
                        <SelectItem
                          key={expo.id_exposicion}
                          value={String(expo.id_exposicion)}
                        >
                          {expo.nombre_exposicion || expo.titulo}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.exposicionId && (
                <p className="mt-1 text-sm text-destructive">
                  {errors.exposicionId.message}
                </p>
              )}
              {exposicionesOrdenadas.length === 0 && !isLoading && (
                <p className="mt-2 text-sm text-muted-foreground">
                  No tienes exposiciones disponibles para registrar disponibilidad.
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="fecha">Fecha</Label>
              <Input
                id="fecha"
                type="date"
                disabled={isLoading}
                {...register("fecha")}
              />
              {errors.fecha && (
                <p className="mt-1 text-sm text-destructive">
                  {errors.fecha.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="horaInicio">Hora de inicio</Label>
              <Input
                id="horaInicio"
                type="time"
                disabled={isLoading}
                {...register("horaInicio")}
              />
              {errors.horaInicio && (
                <p className="mt-1 text-sm text-destructive">
                  {errors.horaInicio.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="horaFin">Hora de fin</Label>
              <Input
                id="horaFin"
                type="time"
                disabled={isLoading}
                {...register("horaFin")}
              />
              {errors.horaFin && (
                <p className="mt-1 text-sm text-destructive">
                  {errors.horaFin.message}
                </p>
              )}
            </div>

            <div className="md:col-span-2 flex justify-end">
              <Button
                type="submit"
                disabled={
                  isSubmitting ||
                  isLoading ||
                  exposicionesOrdenadas.length === 0
                }
              >
                {isSubmitting ? "Registrando..." : "Registrar disponibilidad"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Mis disponibilidades</CardTitle>
          <CardDescription>
            Visualiza tus disponibilidades registradas para cada exposición.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">
              Cargando disponibilidades...
            </p>
          ) : disponibilidades.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Aún no registras disponibilidades.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Exposición</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Hora inicio</TableHead>
                  <TableHead>Hora fin</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {disponibilidades.map((disponibilidad) => {
                  const expo =
                    disponibilidad.exposicionId !== null
                      ? exposicionPorId.get(disponibilidad.exposicionId)
                      : undefined;

                  return (
                    <TableRow key={disponibilidad.id}>
                      <TableCell>
                        {expo?.nombre_exposicion || expo?.titulo || "-"}
                      </TableCell>
                      <TableCell>{formatFecha(disponibilidad.fecha)}</TableCell>
                      <TableCell>{formatHora(disponibilidad.horaInicio)}</TableCell>
                      <TableCell>{formatHora(disponibilidad.horaFin)}</TableCell>
                      <TableCell className="capitalize">
                        {disponibilidad.estado?.toLowerCase()}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DisponibilidadJuradoPage;