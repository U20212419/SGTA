"use client";

import { InfoTooltip } from "@/components/custom/info-tooltip";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogTitle
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useAuthStore } from "@/features/auth/store/auth-store";
import PropuestasSimilaresCard from "@/features/temas/components/alumno/similitud-temas";
import { Usuario } from "@/features/temas/types/propuestas/entidades";

import { Plus, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import axiosInstance from "@/lib/axios/axios-instance";
import React, { useEffect, useState } from "react";

import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";

export interface Estudiante {
  id: string;
  codigo: string;
  nombre: string;
}

export interface FormData {
  titulo: string;
  descripcion: string;
  areaGeneral: number; 
  area: number;
  etapaProyecto: string; // <--- CAMBIO: Nuevo campo agregado
  objetivos: string;
  tipo: "general" | "directa";
  asesor: string;
  fechaLimite: string;
  objetivosEspecificos: string;
}

export interface TemaSimilar {
  tema: {
    id: number;
    codigo?: string;
    titulo: string;
    resumen: string;
    fechaCreacion?: string;
    portafolioUrl?: string;
    tesistas?: Array<{
      nombres?: string;
      primerApellido?: string;
    }>;
    coasesores?: Array<{
      nombres?: string;
      primerApellido?: string;
    }>;
    area?: {
      id: number;
      nombre: string;
    };
  };
  similarityScore: number;
  comparedFields?: string;
}

interface Props {
  loading: boolean;
  onSubmit: (
    data: FormData,
    cotesistas: Estudiante[],
    similares?: TemaSimilar[],
    forzarGuardar?: boolean,
    subareasSeleccionadas?: { id: number, nombre: string }[]
  ) => Promise<void>;
}

type TranslationObject = {
  [key: string]: string | TranslationObject;
};

export default function FormularioPropuesta({ loading, onSubmit }: Props) {
  const router = useRouter();
  const today = new Date().toISOString().split("T")[0];
  const [openSimilarDialog, setOpenSimilarDialog] = useState(false);
  const [similares, setSimilares] = useState<TemaSimilar[]>([]);
  const [checkingSimilitud, setCheckingSimilitud] = useState(false);

  const [areasGenerales, setAreasGenerales] = useState<{ id: number; nombre: string }[]>([]);
  const [subareas, setSubareas] = useState<{ id: number; nombre: string }[]>([]);
  const [asesores, setAsesores] = useState<{ id: string; nombre: string }[]>([]);
  const [formData, setFormData] = useState<FormData>({
    titulo: "",
    descripcion: "",
    areaGeneral: 0,
    area: 0,
    etapaProyecto: "", // <--- CAMBIO: Estado inicial para el nuevo campo
    objetivos: "",
    tipo: "general",
    asesor: "",
    fechaLimite: "",
    objetivosEspecificos: "",
  });
  const [cotesistas, setCotesistas] = useState<Estudiante[]>([]);
  const [codigoCotesista, setCodigoCotesista] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [subareaSearch, setSubareaSearch] = useState(""); 
  const [subareasSeleccionadas, setSubareasSeleccionadas] = useState<{ id: number, nombre: string }[]>([]);
  const [subareaSeleccionada, setSubareaSeleccionada] = useState<string>("");
  const [areaSearch, setAreaSearch] = useState(""); 
  const [areaSeleccionada, setAreaSeleccionada] = useState<string>("");
  const [areasSeleccionadas, setAreasSeleccionadas] = useState<{ id: number, nombre: string }[]>([]);

  const formNewTopicProposal = {
    es: {
      subtitle: "Información de la Propuesta",
      description: "Complete la información requerida para proponer un tema",
      form: {
        titleLabel: "Título de la Propuesta",
        titlePlaceholder: "Ejm: Aplicación de Inteligencia Artificial para la Automatización de Procesos en Entornos Empresariales",
        areaLabel: "Área de Investigación",
        areaPlaceholder: "Seleccione un área de investigación",
        subareaLabel: "Subáreas de Investigación",
        subareaPlaceholder: "Seleccione un subárea de investigación",
        etapaProyectoLabel: "Etapa del Proyecto", // <--- CAMBIO: Nueva etiqueta
        etapaProyectoPlaceholder: "Seleccione una etapa del proyecto", // <--- CAMBIO: Nuevo placeholder
        descriptionLabel: "Descripción",
        descriptionPlaceholder: "Ejm: Esta tesis estudia el uso de inteligencia artificial para automatizar procesos empresariales repetitivos y mejorar la eficiencia operativa...",
        objectivesLabel: "Objetivos Generales Preliminares",
        objectivesPlaceholder: "Ejm: El objetivo general de esta tesis es diseñar e implementar una solución basada en inteligencia artificial que permita automatizar uno o más procesos clave dentro de un entorno empresarial...",
        proposalTypeLabel: "Tipo de Propuesta",
        specificObjectivesLabel: "Objetivos Específicos Preliminares",
        specificObjectivesPlaceholder: 
        `Ejm:  1) Analizar los procesos empresariales susceptibles de automatización. 
          2) Desarrollar un modelo de IA que optimice dichos procesos. 
          3) Evaluar el impacto de la automatización en la productividad.`,
      }
    }
  };

  const t = (key: string): string => {
    const keys = key.split(".");
    let result: TranslationObject | string = formNewTopicProposal.es;

    for (const k of keys) {
      if (typeof result === "string") {
        console.warn(`La clave "${key}" no se encontró.`);
        return key;
      }
      result = result[k] as TranslationObject | string;
      if (result === undefined) {
        console.warn(`La clave "${key}" no se encontró.`);
        return key; 
      }
    }

    return typeof result === "string" ? result : key;
  };


  useEffect(() => {
    async function fetchAreasGenerales() {
      try {
        const { idToken } = useAuthStore.getState();
        if (!idToken) {
          console.error("No authentication token available");
          return;
        }
        const res = await axiosInstance.get(
          "/areaConocimiento/listarPorUsuarioSub"
        );
        if (!res.data) throw new Error("Error loading áreas generales");
        const data: Array<{ id: number; nombre: string }> = res.data;
        setAreasGenerales(data.map((a) => ({ id: a.id, nombre: a.nombre })));
      } catch (err) {
        console.error("Error cargando áreas generales:", err);
      }
    }

    fetchAreasGenerales();
  }, []);

  
  useEffect(() => {
    async function fetchAreas() {
      try {
        if (!areasSeleccionadas.length) {
          setSubareas([]);
          return;
        }
        const res = await axiosInstance.get(
          `/subAreaConocimiento/listMultiple/${areasSeleccionadas.map(a => a.id).join(",")}`
        );
        if (!res.data) throw new Error("Error loading subáreas");
        const data: Array<{ id: number; nombre: string }> = res.data;
        if (Array.isArray(data)) {
          const subareasUnicas = Array.from(
          new Map(data.map(item => [item.id, item])).values()
        );
        setSubareas(subareasUnicas);
        } else {
          setSubareas([]);
          console.error("La respuesta de subáreas no es un array:", data);
        }
      } catch (err) {
        setSubareas([]);
        console.error("Error cargando subáreas:", err);
      }
    }
    if (areasSeleccionadas.length) {
      fetchAreas();
    } else {
      setSubareas([]);
    }
  }, [areasSeleccionadas]);

  
  useEffect(() => {
    const fetchAsesores = async () => {
      if (formData.tipo !== "directa" || subareasSeleccionadas.length === 0) {
        setAsesores([]);
        setFormData((f) => ({ ...f, asesor: "" })); 
        return;
      }
      try {
        const { idToken } = useAuthStore.getState();
        const res = await axiosInstance.post(
          "/temas/profesores-por-subareas",
          subareasSeleccionadas.map(s => s.id)
        );
        if (!res.data) throw new Error("Error cargando asesores");
        const data: Array<{ id: number; codigoPucp: string; nombres: string; primerApellido: string }> = res.data;
        setAsesores(
          data.map((u) => ({
            id: String(u.id),
            nombre: `${u.nombres} ${u.primerApellido} (${u.codigoPucp || ""})`.trim(),
          }))
        );
      } catch (err) {
        setAsesores([]);
        setFormData((f) => ({ ...f, asesor: "" }));
        console.error("Error cargando asesores:", err);
      }
    };
    fetchAsesores();
     
  }, [formData.tipo, subareasSeleccionadas]);

  const handleChange =
    (field: keyof FormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFormData((f) => ({ ...f, [field]: e.target.value }));
      setErrors((e) => ({ ...e, [field]: undefined }));
    };

  const handleSelectNumGeneral =
    (field: keyof FormData) =>
    (value: string) => {
      const areaId = Number(value);

      setFormData((f) => ({
        ...f,
        [field]: areaId,
        area: 0, 
        asesor: "",
      }));

      setSubareasSeleccionadas([]); 
      setErrors((e) => ({
        ...e,
        [field]: undefined,
        area: undefined, 
        asesor: undefined,
      }));
    };

  const handleSelectNum =
  (field: keyof FormData) =>
  (value: string) => {
    if (value === "__clear__") {
      setFormData(f => ({ ...f, area: 0, asesor: "" }));
      setErrors(e => ({ ...e, area: undefined, asesor: undefined }));
      return;
    }
    const areaId = Number(value);
    setFormData((f) => ({
      ...f,
      [field]: areaId,
      ...(field === "area" ? { asesor: "" } : {}),
    }));
    setErrors((e) => ({
      ...e,
      [field]: undefined,
      ...(field === "area" ? { asesor: undefined } : {}),
    }));
  };


  const handleSelectStr =
    (field: keyof FormData) =>
    (value: string) => {
      setFormData((f) => ({ ...f, [field]: value }));
      setErrors((e) => ({ ...e, [field]: undefined }));
    };

  const handleRemoveCotesista = (id: string) => {
    setCotesistas((cs) => cs.filter((c) => c.id !== id));
  };

  const handleAddCotesista = async () => {
    if (!codigoCotesista.trim()) return;

    try {
      const res = await axiosInstance.get(
        "/usuario/findByCodigo",
        {
          params: { codigo: codigoCotesista.trim() }
        }
      );
      if (!res.data) {
        toast.error("Error", { description: "No se encontró al estudiante",
                                  duration: 5000,
                                });
        return;
      }
      const data: Usuario = res.data;
      const nuevo: Estudiante = {
        id: String(data.id),
        codigo: data.codigoPucp,
        nombre: `${data.nombres} ${data.primerApellido}`.trim(),
      };

      if (cotesistas.some((c) => c.id === nuevo.id)) {
        toast.error("Ya agregaste a este estudiante");
        return;
      }
      setCotesistas((cs) => [...cs, nuevo]);
      setCodigoCotesista("");
    } catch (err) {
      toast.error("Error al buscar el estudiante");
      console.error(err);
    }
  };

  const validate = (): boolean => {
    const e: typeof errors = {};
    if (!/[a-zA-Z]/.test(formData.titulo))
      e.titulo = "Título obligatorio y debe contener letras.";
    if (!/[a-zA-Z]/.test(formData.descripcion))
      e.descripcion = "Descripción obligatoria y debe contener letras.";
    if (!/[a-zA-Z]/.test(formData.objetivos))
      e.objetivos = "Objetivos generales obligatorios y deben contener letras.";
    if (!/[a-zA-Z]/.test(formData.objetivosEspecificos))
      e.objetivosEspecificos = "Objetivos específicos obligatorios y deben contener letras.";
    if (!areasSeleccionadas.length) e.areaGeneral = "Debe seleccionar un área de investigación.";
    if (!subareasSeleccionadas.length) e.area = "Debe seleccionar al menos una subárea de interés.";
    if (!formData.etapaProyecto) e.etapaProyecto = "Debe seleccionar una etapa del proyecto."; // <--- CAMBIO: Regla de validación
    if (formData.tipo === "directa" && !formData.asesor)
      e.asesor = "Debe seleccionar un asesor.";
    if (formData.titulo.length > 255) e.titulo = "Máximo 255 caracteres.";
    if (formData.descripcion.length > 4000)
      e.descripcion = "Máximo 4000 caracteres.";
    if (formData.objetivos.length > 4000)
      e.objetivos = "Máximo 4000 caracteres.";
    if (formData.objetivosEspecificos.length > 4000)
      e.objetivosEspecificos = "Máximo 4000 caracteres.";
    if (formData.fechaLimite && formData.fechaLimite <= today)
      e.fechaLimite = "Fecha límite debe ser futura.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLocalSubmit = async () => {
    if (!validate()) return;
    setCheckingSimilitud(true);

    const body = {
      id: 999999,
      titulo: formData.titulo,
      resumen: formData.descripcion,
      objetivos: formData.objetivos,
      palabrasClaves: [],
      estadoTemaNombre: "Activo",
    };

    try {
      const res = await axiosInstance.post(
        "/temas/findSimilar?threshold=75.0",
        body
      );
      const data = res.data;

      if (Array.isArray(data) && data.length > 0) {
        setSimilares(data);
        setOpenSimilarDialog(true);
      } else {
        console.log("Subáreas seleccionadas:", subareasSeleccionadas);
        await onSubmit(formData, cotesistas, undefined, false, subareasSeleccionadas);
      }
    } catch (err) {
      toast.error("Error al verificar similitud o guardar propuesta");
    } finally {
      setCheckingSimilitud(false);
    }
  };

  const handleGuardarForzado = async () => {
    setCheckingSimilitud(true);
    try {
      await onSubmit(formData, cotesistas, similares, true, subareasSeleccionadas);
      setOpenSimilarDialog(false);
    } catch (err) {
      toast.error("Error al guardar propuesta o similitudes");
      console.error(err);
    } finally {
      setCheckingSimilitud(false);
    }
  };

  return (
    <Card>
      <form onSubmit={(e) => e.preventDefault()}>
        <CardHeader>
          <CardTitle>{t("subtitle")}</CardTitle>
          <CardDescription>
            {t("description")}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-6 px-6 py-6">
          {/* TÍTULO */}
          <div>
            <Label htmlFor="titulo" className="mb-2">
              {t("form.titleLabel")}
            </Label>
            <Input
              id="titulo"
              value={formData.titulo}
              onChange={handleChange("titulo")}
              maxLength={255}
              className={errors.titulo ? "border-red-500" : ""}
              placeholder={t("form.titlePlaceholder")}
            />
            <p className="text-xs text-muted-foreground mt-0.5">
              {formData.titulo.length}/255
            </p>
            {errors.titulo && (
              <p className="text-sm text-red-500">{errors.titulo}</p>
            )}
          </div>
          
          {/* ÁREA DE INVESTIGACIÓN */}
          {/*<div>
            <Label className="mb-2">{t("form.areaLabel")}</Label>
            <Select
              value={Boolean(formData.areaGeneral) ? String(formData.areaGeneral) : ""}
              onValueChange={handleSelectNumGeneral("areaGeneral")}
            >
              <SelectTrigger className={`min-w-88 ${errors.areaGeneral ? "border-red-500" : ""}`}>
                <SelectValue placeholder={t("form.areaPlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                {areasGenerales.map((a) => (
                  <SelectItem key={a.id} value={String(a.id)}>
                    {a.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.areaGeneral && (
              <p className="text-sm text-red-500">{errors.areaGeneral}</p>
            )}
          </div>*/}
          {/*<MultiSelect
            items={areasGenerales.map((a) => ({ id: a.id, label: a.nombre }))}
            value={areasSeleccionadas.map((a) => a.id)}
            onChange={(newIds) => {
              const nuevosObjetos = areasGenerales.filter((a) =>
                newIds.includes(a.id)
              );
              setAreasSeleccionadas(nuevosObjetos);
            }}
            placeholder="Selecciona áreas"
          />*/}

          {/* ÁREAS DE INVESTIGACIÓN */}
          <div>
            <Label className="mb-2">{t("form.areaLabel")}</Label>

            {/* Selector + botón agregar */}
            <div className="flex gap-2 items-center">
              <Select
                value={areaSeleccionada}
                onValueChange={setAreaSeleccionada}
                disabled={areasGenerales.length === 0}
              >
                <SelectTrigger className="w-88">
                  <SelectValue placeholder={t("form.areaPlaceholder")} />
                </SelectTrigger>

                <SelectContent side="bottom" align="start">
                  
                  {/* Buscador dentro del dropdown */}
                  <div className="px-2 py-1">
                    <Input
                      placeholder="Buscar área..."
                      value={areaSearch}
                      onChange={(e) => setAreaSearch(e.target.value)}
                      onKeyDown={(e) => e.stopPropagation()}
                      className="w-full"
                    />
                  </div>

                  {/* Ítems filtrados y removiendo los ya seleccionados */}
                  {areasGenerales
                    .filter(
                      (a) =>
                        a.nombre.toLowerCase().includes(areaSearch.toLowerCase()) &&
                        !areasSeleccionadas.some((s) => s.id === a.id)
                    )
                    .map((a) => (
                      <SelectItem key={a.id} value={String(a.id)}>
                        {a.nombre}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>

              {/* Botón agregar */}
              <Button
                type="button"
                onClick={() => {
                  const areaObj = areasGenerales.find((a) => String(a.id) === areaSeleccionada);
                  if (areaObj && !areasSeleccionadas.some((s) => s.id === areaObj.id)) {
                    setAreasSeleccionadas([...areasSeleccionadas, areaObj]);
                    setAreaSeleccionada("");
                  }
                }}
                disabled={!areaSeleccionada}
              >
                Agregar
              </Button>
            </div>

            {/* Badges de áreas seleccionadas */}
            <div className="flex flex-wrap gap-2 mt-2">
              {areasSeleccionadas.map((area) => (
                <span
                  key={area.id}
                  className="bg-blue-600 text-white rounded-full px-4 py-1 flex items-center"
                >
                  {area.nombre}
                  <button
                    type="button"
                    className="ml-2"
                    onClick={() => {
                      setAreasSeleccionadas(
                        areasSeleccionadas.filter((s) => s.id !== area.id)
                      );
                    }}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            {errors.areaGeneral && (
              <p className="text-sm text-red-500">{errors.areaGeneral}</p>
            )}
          </div>


          {/* SUBÁREAS DE INVESTIGACIÓN */}
          <div>
            <Label className="mb-2">{t("form.subareaLabel")}</Label>
            <div className="flex gap-2 items-center">
              <Select
                value={subareaSeleccionada}
                onValueChange={setSubareaSeleccionada}
                disabled={!areasSeleccionadas.length || subareas.length === 0}
              >
                <SelectTrigger className="w-88">
                  <SelectValue placeholder={t("form.subareaPlaceholder")} />
                </SelectTrigger>
                <SelectContent side="bottom">
                  <div className="px-2 py-1">
                    <Input
                      placeholder="Buscar subárea..."
                      value={subareaSearch}
                      onChange={e => setSubareaSearch(e.target.value)}
                      onKeyDown={e => e.stopPropagation()}
                      className="w-full"
                    />
                  </div>
                  {subareas
                    .filter(
                      a =>
                        a.nombre.toLowerCase().includes(subareaSearch.toLowerCase()) &&
                        !subareasSeleccionadas.some(s => s.id === a.id)
                    )
                    .map(a => (
                      <SelectItem key={a.id} value={String(a.id)}>
                        {a.nombre}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <Button
                type="button"
                onClick={() => {
                  const areaObj = subareas.find(a => String(a.id) === subareaSeleccionada);
                  if (areaObj && !subareasSeleccionadas.some(s => s.id === areaObj.id)) {
                    setSubareasSeleccionadas([...subareasSeleccionadas, areaObj]);
                    setSubareaSeleccionada("");
                  }
                }}
                disabled={!subareaSeleccionada}
              >
                Agregar
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {subareasSeleccionadas.map((sub) => (
                <span
                  key={sub.id}
                  className="bg-blue-600 text-white rounded-full px-4 py-1 flex items-center"
                >
                  {sub.nombre}
                  <button
                    type="button"
                    className="ml-2"
                    onClick={() => {
                      setSubareasSeleccionadas(subareasSeleccionadas.filter(s => s.id !== sub.id));
                      setFormData(f => ({ ...f, asesor: "" }));
                    }}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            {errors.area && (
              <p className="text-sm text-red-500">{errors.area}</p>
            )}
          </div>

          {/* ----- INICIO DEL NUEVO CÓDIGO AGREGADO ----- */}
          <div>
            <Label htmlFor="etapa-proyecto" className="mb-2">{t("form.etapaProyectoLabel")}</Label>
            <Select
              value={formData.etapaProyecto}
              onValueChange={handleSelectStr("etapaProyecto")}
            >
              <SelectTrigger id="etapa-proyecto" className={errors.etapaProyecto ? "border-red-500" : "w-88"}>
                <SelectValue placeholder={t("form.etapaProyectoPlaceholder")} />
              </SelectTrigger>
              <SelectContent className="w-88">
                <SelectItem value="FORMULACION_DE_PROYECTO_DE_FIN_DE_CARRERA">
                  FORMULACIÓN DE PROYECTO DE FIN DE CARRERA
                </SelectItem>
                <SelectItem value="PROYECTO_DE_FIN_DE_CARRERA_1">
                  PROYECTO DE FIN DE CARRERA 1
                </SelectItem>
                <SelectItem value="PROYECTO_DE_FIN_DE_CARRERA_2">
                  PROYECTO DE FIN DE CARRERA 2
                </SelectItem>
              </SelectContent>
            </Select>
            {errors.etapaProyecto && (
              <p className="text-sm text-red-500">{errors.etapaProyecto}</p>
            )}
          </div>
          {/* ----- FIN DEL NUEVO CÓDIGO AGREGADO ----- */}

          {/* DESCRIPCIÓN */}
          <div>
            <Label htmlFor="descripcion" className="mb-2">
              {t("form.descriptionLabel")}
            </Label>
            <Textarea
              id="descripcion"
              value={formData.descripcion}
              onChange={handleChange("descripcion")}
              maxLength={4000}
              className={errors.descripcion ? "border-red-500" : ""}
              placeholder={t("form.descriptionPlaceholder")}
            />
            <p className="text-xs text-muted-foreground mt-0.5">
              {formData.descripcion.length}/4000
            </p>
            {errors.descripcion && (
              <p className="text-sm text-red-500">{errors.descripcion}</p>
            )}
          </div>

          {/* OBJETIVOS */}
          <div>
            <Label htmlFor="objetivos" className="mb-2">
              {t("form.objectivesLabel")}
            </Label>
            <Textarea
              id="objetivos"
              value={formData.objetivos}
              onChange={handleChange("objetivos")}
              maxLength={4000}
              className={errors.objetivos ? "border-red-500" : ""}
              placeholder={t("form.objectivesPlaceholder")}
            />
            <p className="text-xs text-muted-foreground mt-0.5">
              {formData.objetivos.length}/4000
            </p>
            {errors.objetivos && (
              <p className="text-sm text-red-500">{errors.objetivos}</p>
            )}
          </div>

          {/* OBJETIVOS ESPECÍFICOS*/}
          <div>
            <Label htmlFor="objetivos" className="mb-2">
              {t("form.specificObjectivesLabel")}
            </Label>
            <Textarea
              id="objetivosEspecificos"
              value={formData.objetivosEspecificos}
              onChange={handleChange("objetivosEspecificos")}
              maxLength={4000}
              className={errors.objetivosEspecificos ? "border-red-500" : ""}
              placeholder={t("form.specificObjectivesPlaceholder")}
            />
            <p className="text-xs text-muted-foreground mt-0.5">
              {formData.objetivosEspecificos.length}/4000
            </p>
            {errors.objetivosEspecificos && (
              <p className="text-sm text-red-500">{errors.objetivosEspecificos}</p>
            )}
          </div>

          <Separator />

          {/* TIPO */}
          <div>
            <Label className="mb-3">{t("form.proposalTypeLabel")}</Label>
            <RadioGroup
              value={formData.tipo}
              onValueChange={(v: "general" | "directa") =>
                handleSelectStr("tipo")(v)
              }
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="general" id="general" />
                <Label htmlFor="general">General</Label>
                <InfoTooltip content="Asesores podrán ver y postular al tema"/>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="directa" id="directa" />
                <Label htmlFor="directa">Directa</Label>
                <InfoTooltip content="El tema se propondrá solo al asesor indicado"/>
              </div>
            </RadioGroup>
          </div>

          {/* ASESOR (solo directa) */}
          {formData.tipo === "directa" && (
            <div>
              <Label className="mb-2">
                Asesor
                <InfoTooltip content="Asesor relacionado a las subáreas seleccionadas"/>
              </Label>
              <Select
                value={formData.asesor}
                onValueChange={handleSelectStr("asesor")}
                disabled={
                  formData.tipo !== "directa" ||
                  subareasSeleccionadas.length === 0 ||
                  asesores.length === 0
                }
              >
                <SelectTrigger
                  className={
                    formData.tipo !== "directa" || subareasSeleccionadas.length === 0
                      ? "opacity-50 cursor-not-allowed w-88"
                      : errors.asesor
                      ? "border-red-500"
                      : "min-w-88"
                  }
                >
                  <SelectValue
                    placeholder={
                      formData.tipo !== "directa"
                        ? "Elige tipo directa"
                        : subareasSeleccionadas.length === 0
                        ? "Seleccione una subárea primero"
                        : "Seleccione un asesor"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {asesores.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.asesor && (
                <p className="text-sm text-red-500">{errors.asesor}</p>
              )}
            </div>
          )}

          {/* FECHA LÍMITE */}
          <div>
            <Label htmlFor="fechaLimite" className="mb-2">
              Fecha Límite (Opcional)
              <InfoTooltip content="Fecha hasta la que se podrá postular al tema"/>
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={`w-full justify-start text-left font-normal ${
                    !formData.fechaLimite && "text-muted-foreground"
                  } ${errors.fechaLimite ? "border-red-500" : "w-88"}`}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {formData.fechaLimite 
                    ? format(new Date(formData.fechaLimite + "T00:00:00"), "dd/MM/yyyy", { locale: es }) 
                    : "Seleccione una fecha"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={
                    formData.fechaLimite
                      ? new Date(formData.fechaLimite + "T00:00:00")
                      : undefined
                  }
                  onSelect={(date) => {
                    if (date) {
                      const formattedDate = format(date, "yyyy-MM-dd");
                      console.log("Fecha seleccionada:", formattedDate);
                      handleChange("fechaLimite")({
                        target: { value: formattedDate }
                      } as React.ChangeEvent<HTMLInputElement>);
                    } else {
                      handleChange("fechaLimite")({
                        target: { value: "" }
                      } as React.ChangeEvent<HTMLInputElement>);
                    }
                  }}
                  disabled={(date) => date < new Date(today)}
                  initialFocus
                  locale={es}
                />
              </PopoverContent>
            </Popover>
            {errors.fechaLimite && (
              <p className="text-sm text-red-500">{errors.fechaLimite}</p>
            )}
          </div>

          <Separator />

          {/* COTESISTAS */}
          <div>
            <Label className="mb-2">Cotesistas (Opcional)</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Ingrese el código del estudiante"
                value={codigoCotesista}
                onChange={(e) => setCodigoCotesista(e.target.value)}
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddCotesista}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {cotesistas.length > 0 && (
              <ul className="mt-2 space-y-1 text-sm">
                {cotesistas.map((c) => (
                  <li
                    key={c.id}
                    className="border rounded-md p-2 flex justify-between items-center"
                  >
                    <div>
                      <span className="font-medium">{c.nombre}</span>
                      <span className="ml-2 text-muted-foreground">
                        ({c.codigo})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveCotesista(c.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

        </CardContent>
        <Dialog open={openSimilarDialog} onOpenChange={setOpenSimilarDialog}>
          <DialogContent className="max-w-xl p-0">
            <DialogTitle>
      <span className="sr-only">Temas similares encontrados</span>
    </DialogTitle>
    <PropuestasSimilaresCard
      propuestas={similares}
      onCancel={() => setOpenSimilarDialog(false)}
      onContinue={handleGuardarForzado}
      checkingSimilitud={checkingSimilitud}
/>
          </DialogContent>
        </Dialog>
        <CardFooter className="flex justify-between px-6 py-4">
          <Button
            variant="outline"
            onClick={() => router.push("/alumno/temas")}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleLocalSubmit}
            className="bg-[#042354] text-white"
            disabled={loading || checkingSimilitud}
          >
            <Save className="mr-2 h-4 w-4" />
            {checkingSimilitud
              ? "Consultando Similitud..."
              : loading
              ? "Guardando..."
              : "Guardar Propuesta"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
  
}