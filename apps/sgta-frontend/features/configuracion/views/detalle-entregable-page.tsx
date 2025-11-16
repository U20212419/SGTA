import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, PenLine, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { CriterioEntregableCard } from "../components/entregable/criterio-entregable-card";
import { EntregableModal } from "../components/entregable/entregable-modal";
import { Entregable } from "../dtos/entregable";
import {
  CriterioEntregableFormData,
  CriterioEntregableModal,
} from "../components/entregable/criterio-entregable-modal";
import axiosInstance from "@/lib/axios/axios-instance";
import { CriterioEntregable } from "../dtos/criterio-entregable";
import { NuevoCriterioEntregableModal } from "../components/entregable/nuevo-criterio-entregable-modal";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EtapaFormativaXCiclo } from "../dtos/etapa-formativa-x-ciclo";
import { toast } from "sonner";
import AppLoading from "@/components/loading/app-loading";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";


interface DetalleEntregablePageProps {
  etapaId: string;
  entregableId: string;
}

interface PonderacionEntregable {
  id?: number;
  rolId: number;
  rolNombre: string;
  prioridad: number;
  peso: number;
}

const DetalleEntregablePage: React.FC<DetalleEntregablePageProps> = ({
  etapaId,
  entregableId,
}) => {
  const [loadingEtapa, setLoadingEtapa] = useState(true);
  const [loadingEntregable, setLoadingEntregable] = useState(true);
  const router = useRouter();
  const [etapaFormativaXCiclo, setEtapaFormativaXCiclo] =
    useState<EtapaFormativaXCiclo>();
  const [isCriterioModalOpen, setIsCriterioModalOpen] = useState(false);
  const [isNuevoCriterioModalOpen, setIsNuevoCriterioModalOpen] =
    useState(false);
  const [isEntregableModalOpen, setIsEntregableModalOpen] = useState(false);
  const [criterioSeleccionado, setCriterioSeleccionado] =
    useState<CriterioEntregableFormData | null>(null);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [criterioAEliminar, setCriterioAEliminar] =
    useState<CriterioEntregable | null>(null);

  const [entregable, setEntregable] = useState<Entregable>({
    id: "",
    nombre: "",
    fechaInicio: "",
    fechaFin: "",
    esEvaluable: true,
    descripcion: "",
    maximoDocumentos: 0,
    extensionesPermitidas: "",
    pesoMaximoDocumento: 0,
  });

  const [criterios, setCriterios] = useState<CriterioEntregable[]>([]);
  const [ponderaciones, setPonderaciones] = useState<PonderacionEntregable[]>([]);
  const [isSavingPonderaciones, setIsSavingPonderaciones] = useState(false);
  const [ponderacionError, setPonderacionError] = useState<string | null>(null);

  const totalPonderacion = ponderaciones.reduce(
    (acumulado, item) => acumulado + (item.peso ?? 0),
    0,
  );

  const buildParticipanteLabel = (ponderacion: PonderacionEntregable) => {
    const nombre = ponderacion.rolNombre || "Participante";
    if (nombre.toLowerCase() === "jurado") {
      return ponderacion.prioridad > 0
        ? `Jurado ${ponderacion.prioridad}`
        : "Jurado";
    }
    return nombre;
  };

  const handlePesoChange = (index: number, value: string) => {
    const parsed = Number(value);
    const sanitized = Number.isFinite(parsed)
      ? Math.min(Math.max(parsed, 0), 1)
      : 0;

    setPonderaciones((prev) =>
      prev.map((ponderacion, idx) =>
        idx === index
          ? {
              ...ponderacion,
              peso: Number(sanitized.toFixed(4)),
            }
          : ponderacion,
      ),
    );
    setPonderacionError(null);
  };

  const handleGuardarPonderaciones = async () => {
    setPonderacionError(null);
    const total = ponderaciones.reduce(
      (acumulado, item) => acumulado + (item.peso ?? 0),
      0,
    );

    if (Math.abs(total - 1) > 0.001) {
      setPonderacionError(
        "La suma de las ponderaciones debe ser exactamente 1.00.",
      );
      return;
    }

    setIsSavingPonderaciones(true);
    try {
      const payload = ponderaciones.map((item) => ({
        ...item,
        peso: Number((item.peso ?? 0).toFixed(4)),
      }));

      await axiosInstance.put(
        `/entregable/${entregableId}/ponderaciones`,
        payload,
      );

      toast.success("Ponderaciones actualizadas correctamente.");

      const response = await axiosInstance.get(
        `/entregable/${entregableId}/ponderaciones`,
      );
      const data = (response.data ?? []) as PonderacionEntregable[];
      setPonderaciones(
        data.map((item) => ({
          ...item,
          peso: item.peso ?? 0,
        })),
      );
    } catch (error) {
      console.error("Error al actualizar las ponderaciones:", error);
      const message =
        (error as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ??
        "No se pudieron guardar las ponderaciones. Verifique los valores e inténtelo nuevamente.";
      setPonderacionError(message);
      toast.error(message);
    } finally {
      setIsSavingPonderaciones(false);
    }
  };

  useEffect(() => {
    const fetchEtapaFormativaXCiclo = async () => {
      try {
        const response = await axiosInstance.get(
          `/etapa-formativa-x-ciclo/etapaXCiclo/${etapaId}`,
        );
        setEtapaFormativaXCiclo(response.data);
      } catch (error) {
        console.error("Error al cargar la etapa formativa por ciclo:", error);
      } finally {
        setLoadingEtapa(false);
      }
    };
    fetchEtapaFormativaXCiclo();
  }, [etapaId]);

  useEffect(() => {
    const fetchEntregable = async () => {
      try {
        const response = await axiosInstance.get(`/entregable/${entregableId}`);
        setEntregable(response.data);
      } catch (error) {
        console.error("Error al cargar el entregable:", error);
      } finally {
        setLoadingEntregable(false);
      }
    };

    fetchEntregable();
  }, [entregableId]);

  useEffect(() => {
    const fetchCriterios = async () => {
      try {
        const response = await axiosInstance.get(
          `/criterio-entregable/entregable/${entregableId}`,
        );
        setCriterios(response.data);
      } catch (error) {
        console.error("Error al cargar los criterios:", error);
      }
    };

    fetchCriterios();
  }, [entregableId]);

  useEffect(() => {
    const fetchPonderaciones = async () => {
      try {
        const response = await axiosInstance.get(
          `/entregable/${entregableId}/ponderaciones`,
        );
        const data = (response.data ?? []) as PonderacionEntregable[];
        setPonderaciones(
          data.map((item) => ({
            ...item,
            peso: item.peso ?? 0,
          })),
        );
      } catch (error) {
        console.error("Error al cargar las ponderaciones:", error);
      }
    };

    fetchPonderaciones();
  }, [entregableId]);

  const createCriterio = async (nuevoCriterio: CriterioEntregable) => {
    try {
      const response = await axiosInstance.post(
        `/criterio-entregable/entregable/${entregableId}`,
        nuevoCriterio,
      );
      console.log("Criterio creado exitosamente:", response.data);
      return response.data; // Devuelve el criterio creado si es necesario
    } catch (error) {
      console.error("Error al crear el criterio:", error);
      throw error; // Lanza el error para manejarlo en el lugar donde se llame
    }
  };

  const handleCreateCriterio = async (nuevoCriterio: CriterioEntregable) => {
    try {
      const idCriterio = await createCriterio(nuevoCriterio);
      const nuevoCriterioConId: CriterioEntregable = {
        ...nuevoCriterio,
        id: idCriterio, // Asignar el ID devuelto por la API
      };

      // Actualizar el estado local con el criterio creado
      setCriterios((prev) => [...prev, nuevoCriterioConId]);

      // Cerrar el modal
      setIsCriterioModalOpen(false);
    } catch (error) {
      console.error("Error al crear el criterio:", error);
    }
  };

  const handleNuevoCriterio = () => {
    setCriterioSeleccionado(null);
    setModalMode("create");
    setIsCriterioModalOpen(true);
  };

  const handleCreateCriterios = async (
    nuevosCriterios: CriterioEntregable[],
  ) => {
    try {
      const criteriosCreados = await Promise.all(
        nuevosCriterios.map(async (criterio) => {
          const idCriterio = await createCriterio(criterio);
          return { ...criterio, id: idCriterio }; // Agregar el ID devuelto por la API
        }),
      );

      // Actualizar el estado local con los criterios creados
      setCriterios((prev) => [...prev, ...criteriosCreados]);

      // Cerrar el modal
      setIsNuevoCriterioModalOpen(false);
    } catch (error) {
      console.error("Error al crear los criterios:", error);
    }
  };

  const updateCriterio = async (updatedCriterio: CriterioEntregable) => {
    try {
      const response = await axiosInstance.put(
        "/criterio-entregable/update",
        updatedCriterio,
      );
      console.log("Criterio actualizado exitosamente:", response.data);
      return response.data; // Devuelve el criterio actualizado si es necesario
    } catch (error) {
      console.error("Error al actualizar el criterio:", error);
      throw error; // Lanza el error para manejarlo en el lugar donde se llame
    }
  };

  const handleUpdateCriterio = async (updatedCriterio: CriterioEntregable) => {
    try {
      await updateCriterio(updatedCriterio);
      setCriterios((prev) =>
        prev.map((c) =>
          c.id === updatedCriterio.id
            ? {
                ...updatedCriterio,
                id: updatedCriterio.id,
              } // Asegurar que id sea un string
            : c,
        ),
      );

      // Cerrar el modal
      setIsCriterioModalOpen(false);
    } catch (error) {
      console.error("Error al actualizar el criterio:", error);
    }
  };

  const handleEditCriterio = (id: string) => {
    const criterio = criterios.find((c) => c.id === id);
    if (criterio) {
      setCriterioSeleccionado(criterio);
      setModalMode("edit");
      setIsCriterioModalOpen(true);
    }
  };

  const handleDeleteCriterio = (id: string) => {
    const criterio = criterios.find((c) => c.id === id);
    if (criterio) {
      setCriterioAEliminar(criterio);
      setIsDeleteModalOpen(true);
    }
  };

  const deleteCriterio = async () => {
    if (!criterioAEliminar) return;

    try {
      await axiosInstance.put(
        "/criterio-entregable/delete",
        criterioAEliminar.id,
      );
      setCriterios((prev) => prev.filter((c) => c.id !== criterioAEliminar.id));
      setIsDeleteModalOpen(false);
      setCriterioAEliminar(null);
      toast.success(
        `Criterio de calificación ${criterioAEliminar.nombre} eliminado exitosamente`,);
    } catch (error) {
      console.error("Error al eliminar el criterio:", error);
      toast.error(
        `Error al eliminar el criterio de calificación ${criterioAEliminar.nombre}.`,
      );
    }
  };

  const cancelDeleteCriterio = () => {
    setIsDeleteModalOpen(false);
    setCriterioAEliminar(null);
  };

  const updateEntregable = async (updatedEntregable: Entregable) => {
    try {
      const response = await axiosInstance.put(
        "/entregable/update",
        updatedEntregable,
      );
      console.log("Entregable actualizado exitosamente:", response.data);
      return response.data; // Devuelve el criterio actualizado si es necesario
    } catch (error) {
      console.error("Error al actualizar el Entregable:", error);
      throw error; // Lanza el error para manejarlo en el lugar donde se llame
    }
  };

  const handleUpdateEntregable = async (updatedEntregable: Entregable) => {
    try {
      await updateEntregable(updatedEntregable);
      setEntregable(updatedEntregable);
      // Cerrar el modal
      setIsEntregableModalOpen(false);
    } catch (error) {
      console.error("Error al actualizar el Entregable:", error);
    }
  };

  if (loadingEtapa || loadingEntregable) {
    return <AppLoading />;
  }


  return (
    <div className="w-full px-6 py-6">
      {/* Header con botón de regreso */}
      <div className="flex items-center mb-6">
        <Button
          id="btnBack"
          variant="ghost"
          size="icon"
          className="mr-2"
          onClick={() => router.back()}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-semibold">Detalles del Entregable</h1>
      </div>

      {/* Información del entregable */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <h2 className="text-xl font-semibold">{entregable.nombre}</h2>
            <Button
              id="btnEditEntregable"
              variant="outline"
              size="sm"
              className="h-8"
              onClick={() => setIsEntregableModalOpen(true)}
            >
              <PenLine className="h-4 w-4 mr-1" />
              Editar
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            {/* Primera línea */}
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">
                Etapa
              </h3>
              <p>{etapaFormativaXCiclo?.nombreEtapaFormativa}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">
                Fecha de apertura
              </h3>
              <p>
                {new Date(entregable.fechaInicio).toLocaleString("es-ES", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">
                Fecha de cierre
              </h3>
              <p>
                {new Date(entregable.fechaFin).toLocaleString("es-ES", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            {/* Segunda línea */}
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">
                Extensiones Permitidas
              </h3>
              <p>{entregable.extensionesPermitidas ?? "Cualquier tipo de archivo"}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">
                Máximo de Documentos
              </h3>
              <p>{entregable.maximoDocumentos ?? "Sin límite"}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">
                Peso Máximo por Documento
              </h3>
              <p>
                {entregable.pesoMaximoDocumento
                  ? `${entregable.pesoMaximoDocumento} MB`
                  : "Sin límite"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            {/* Tercera línea */}
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">
                Descripción
              </h3>
              <p>{entregable.descripcion}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">
                Tipo de entrega
              </h3>
              <Badge
                variant="outline"
                className={entregable.esEvaluable
                  ? "bg-blue-100 text-blue-800 hover:bg-blue-100"
                  : "bg-gray-100 text-gray-800 hover:bg-gray-100"
                }
              >
                {entregable.esEvaluable ? "Evaluable" : "No evaluable"}
              </Badge>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">
                Estado del Entregable
              </h3>
              <Badge
                variant="outline"
                className={entregable.activo ?? true
                  ? "bg-green-100 text-green-800 hover:bg-green-100"
                  : "bg-gray-100 text-gray-800 hover:bg-gray-100"
                }
              >
                {entregable.activo ?? true ? "Activo" : "No Activo"}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardContent className="space-y-5 p-6">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-semibold">Ponderaciones de evaluación</h2>
              <p className="text-sm text-muted-foreground">
                Define el peso que tendrá cada participante al calcular la nota final.
              </p>
            </div>
            <Button
              type="button"
              onClick={handleGuardarPonderaciones}
              disabled={isSavingPonderaciones || ponderaciones.length === 0}
            >
              {isSavingPonderaciones ? "Guardando..." : "Guardar ponderaciones"}
            </Button>
          </div>

          <div className="space-y-4">
            {ponderaciones.map((ponderacion, index) => {
              const pesoValue = ponderacion.peso ?? 0;
              return (
                <div
                  key={`${ponderacion.rolId}-${ponderacion.prioridad}`}
                  className="grid gap-2 md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
                >
                  <Label className="text-sm font-medium text-muted-foreground">
                    {buildParticipanteLabel(ponderacion)}
                  </Label>
                  <div className="flex items-center gap-3">
                    <Input
                      type="number"
                      min="0"
                      max="1"
                      step="0.01"
                      value={pesoValue}
                      onChange={(event) => handlePesoChange(index, event.target.value)}
                      className="w-24"
                    />
                    <span className="text-sm text-muted-foreground">
                      {(pesoValue * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Total</span>
            <span
              className={`font-semibold ${
                Math.abs(totalPonderacion - 1) > 0.001 ? "text-destructive" : ""
              }`}
            >
              {totalPonderacion.toFixed(2)}
            </span>
          </div>

          {ponderacionError && (
            <p className="text-sm text-destructive">{ponderacionError}</p>
          )}
        </CardContent>
      </Card>

      {/* Contenidos Esperados */}

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <h2 className="text-lg font-semibold">Criterios de calificación</h2>
          {criterios.reduce((acc, criterio) => acc + criterio.notaMaxima, 0) <
            20 && (
            <p className="text-sm text-orange-500">
              La suma de los criterios debe ser 20
            </p>
          )}
        </div>
        <div className="flex items-center space-x-2">
          {/* Botón para abrir el modal de criterios predefinidos */}
          <Button
            id="btnPredefinedCriterios"
            className="bg-gray-700 hover:bg-gray-800 text-white"
            onClick={() => setIsNuevoCriterioModalOpen(true)} // Abrir el modal de criterios predefinidos
          >
            <Plus className="h-4 w-4 mr-1" />
            Criterios predefinidos
          </Button>

          {/* Botón para abrir el modal de nuevo criterio */}
          <Button
            id="btnNewCriterio"
            className="bg-black hover:bg-gray-800 text-white"
            onClick={handleNuevoCriterio} // Abrir el modal de nuevo criterio
          >
            <Plus className="h-4 w-4 mr-1" />
            Nuevo Criterio
          </Button>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        Suma total de criterios:{" "}
        {criterios.reduce((acc, criterio) => acc + criterio.notaMaxima, 0)}{" "}
        puntos
      </p>

      <div className="space-y-4">
        {criterios.map((criterio) => (
          <CriterioEntregableCard
            key={criterio.id}
            id={criterio.id ?? ""}
            nombre={criterio.nombre}
            descripcion={criterio.descripcion}
            notaMaxima={criterio.notaMaxima}
            onEdit={handleEditCriterio}
            onDelete={handleDeleteCriterio}
          />
        ))}
      </div>

      {/* Modal para Nuevo Contenido */}
      <CriterioEntregableModal
        isOpen={isCriterioModalOpen}
        onClose={() => setIsCriterioModalOpen(false)}
        onSubmit={
          modalMode === "edit" ? handleUpdateCriterio : handleCreateCriterio
        }
        criterio={criterioSeleccionado}
        mode={modalMode}
        criteriosExistentes={criterios}
      />

      {/* Modal para Editar Entregable */}
      <EntregableModal
        isOpen={isEntregableModalOpen}
        onClose={() => setIsEntregableModalOpen(false)}
        onSubmit={handleUpdateEntregable}
        entregable={entregable}
        mode="edit"
      />

      <NuevoCriterioEntregableModal
        isOpen={isNuevoCriterioModalOpen}
        onClose={() => setIsNuevoCriterioModalOpen(false)} // Cerrar el modal
        onSubmit={(criteriosSeleccionados) => {
          handleCreateCriterios(criteriosSeleccionados); // Enviar los criterios seleccionados al backend
        }}
        criteriosExistentes={criterios} // Pasar los criterios ya agregados
      />

      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Eliminar Criterio</DialogTitle>
            <DialogDescription>
              ¿Estás seguro de que deseas eliminar el criterio{" "}
              <strong>{criterioAEliminar?.nombre}</strong>? Esta acción no se
              puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={cancelDeleteCriterio}>
              No
            </Button>
            <Button variant="destructive" onClick={deleteCriterio}>
              Sí, eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DetalleEntregablePage;