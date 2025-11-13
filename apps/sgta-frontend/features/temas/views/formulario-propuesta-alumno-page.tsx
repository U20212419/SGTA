"use client";

import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/features/auth/store/auth-store";
import FormularioPropuesta, {
  Estudiante,
  FormData,
  TemaSimilar,
} from "@/features/temas/components/alumno/formulario-propuesta";
import axiosInstance from "@/lib/axios/axios-instance";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast, Toaster } from "sonner";
import { getIdByCorreo } from "../../asesores/services/perfil-services";

export default function FormularioPropuestaPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (
    data: FormData,
    cotesistas: Estudiante[],
    similares: TemaSimilar[] = [],
    forzarGuardar: boolean = false,
    subareasSeleccionadas: { id: number, nombre: string }[] = []
  ) => {
    setLoading(true);

    const fechaActual = new Date().toISOString();
    const fechaLimiteFinal = data.fechaLimite
      ? new Date(data.fechaLimite + "T10:00:00Z").toISOString()
      : null;

    const tipoPropuesta = data.tipo === "general" ? 0 : 1;

    const { user, idToken} = useAuthStore.getState();
    if (!user || !user.email) {
      console.error("No se pudo identificar el email del usuario.");
      toast.error("Error de autenticación", {
        description: "No se pudo leer su email. Por favor, inicie sesión de nuevo.",
        duration: 3000,
      });
      setLoading(false);
      return;
    }

    let numericId: number | null;
    try {
      // 3. Llamamos a la API para obtener el ID numérico
      numericId = await getIdByCorreo(user.email);
    } catch (error) {
      console.error("Error al obtener el ID numérico por email", error);
      toast.error("Error de servidor", {
        description: "No se pudo verificar tu ID de usuario.",
        duration: 3000,
      });
      setLoading(false);
      return;
    }

    if (numericId === null) {
      console.error(`El usuario con email ${user.email} no fue encontrado en la base de datos.`);
      toast.error("Error de usuario", {
        description: "Su usuario no está registrado en la base de datos.",
        duration: 3000,
      });
      setLoading(false);
      return;
    }

    const tesistaIds = new Set<number>();
    tesistaIds.add(numericId);
    cotesistas.forEach((c) => tesistaIds.add(Number(c.id)));
    const tesistas = Array.from(tesistaIds).map((id) => ({ id }));

    const subareas = subareasSeleccionadas.map(s => ({ id: s.id }));
    const coasesores =
      data.tipo === "directa" && data.asesor
        ? [{ id: Number(data.asesor) }]
        : [];

    const payload = {
      id: null,
      codigo: `TEMA-${Math.floor(Math.random() * 1000)
        .toString()
        .padStart(3, "0")}`,
      titulo: data.titulo,
      resumen: data.descripcion,
      objetivos: data.objetivos,
      etapaProyecto: data.etapaProyecto, // <--- ESTA ES LA LÍNEA QUE AÑADES
      portafolioUrl:
        "https://miuniversidad.edu/repos/" +
        data.titulo.toLowerCase().replace(/ /g, "-"),
      activo: true,
      fechaCreacion: fechaActual,
      fechaModificacion: fechaActual,
      fechaLimite: fechaLimiteFinal,
      subareas,
      coasesores,
      tesistas,
      objetivosEspecificos: data.objetivosEspecificos,
    };

    try {
      const { idToken } = useAuthStore.getState();
      if (!idToken) {
        console.error("No authentication token available");
        return;
      }
      const res = await axiosInstance.post(
        `/temas/createPropuesta?tipoPropuesta=${tipoPropuesta}`,
        payload
      );
      console.log(res);
      if (!res.data) throw new Error("API error");
      const dataRes = res.data;
      const temaId = typeof dataRes === "number" ? dataRes : dataRes.id;

      if (forzarGuardar && similares.length > 0) {
        const similitudesPayload = similares.map((sim) => ({
          tema: { id: temaId },
          temaRelacion: { id: sim.tema.id },
          porcentajeSimilitud: sim.similarityScore,
        }));

        console.log("Payload para guardarSimilitudes:", similitudesPayload);

        await axiosInstance.post(
          "/temas/guardarSimilitudes",
          similitudesPayload
        );
        //if (!resSim.data) throw new Error("Error al guardar similitudes");
      }

      toast.success("Propuesta registrada", {
        description: "Tu propuesta ha sido enviada satisfactoriamente",
        duration: 3000,
      });

      setTimeout(() => {
        router.push("/alumno/temas/temas");
      }, 1000);
    } catch (err) {
      console.error(err);
      toast.error("Error", {
        description: "No se pudo registrar la propuesta",
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="w-full pt-5">
        <h1 className="text-3xl font-bold text-[#042354] mb-5">
          <Button
            variant="outline"
            size="icon"
            onClick={() => router.push("/alumno/temas/temas")}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <span className="ml-3">Nueva Propuesta de Tema</span>
        </h1>
        <FormularioPropuesta loading={loading} onSubmit={handleSubmit} />
      </div>

      <Toaster position="bottom-right" richColors />
    </>
  );
}