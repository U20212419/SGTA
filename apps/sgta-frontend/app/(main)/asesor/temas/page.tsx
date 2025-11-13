"use client";

import NuevoTemaDialog from "@/components/asesor/tema-nuevo-modal";
import { TemasTable } from "@/components/asesor/temas-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PaginatedList from "@/features/temas/components/asesor/paginacion";
import { getBadgeClass, getTooltipText } from "@/features/temas/components/temas-utils";
import {
  pageTexts,
  tableTexts,
} from "@/features/temas/types/inscripcion/constants";
import {
  fetchCantidadTemas,
  fetchTemasAPI,
  obtenerAreasDelUsuario,
  obtenerCarrerasPorUsuario,
} from "@/features/temas/types/inscripcion/data";
import { Carrera, Coasesor } from "@/features/temas/types/inscripcion/entities";
import { AreaConocimiento } from "@/features/temas/types/postulaciones/entidades";
import { buscarUsuarioPorToken } from "@/features/temas/types/propuestas/data";
import { fetchUsuariosFindById } from "@/features/temas/types/temas/data";
import { Tema, Usuario } from "@/features/temas/types/temas/entidades";
import { EstadoTemaNombre } from "@/features/temas/types/temas/enums";
import { titleCase } from "@/lib/utils";
import { Info, Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

/**
 * Rol: Asesor
 * Muestra lista de temas y permite inscribir nuevos temas.
 * @returns Vista Temas
 */
const Page = () => {
  const [isNuevoTemaDialogOpen, setIsNuevoTemaDialogOpen] = useState(false);
  const [asesorData, setAsesorData] = useState<Coasesor>();
  const [areasDisponibles, setAreasDisponibles] = useState<AreaConocimiento[]>(
    [],
  );
  const [temasData, setTemasData] = useState<Tema[]>([]);
  const [carrera, setCarrera] = useState<Carrera[]>();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [usuarioLoggeado, setUsuarioLoggeado] = useState<Usuario>();
  const [estadoTema, setEstadoTema] = useState<EstadoTemaNombre>(
    EstadoTemaNombre.INSCRITO,
  );

  const [comentario, setComentario] = useState("");
  const [areaFilter, setAreaFilter] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");

  const [page, setPage] = useState(1);
  const [itemsPerPage] = useState(10); // Puedes ajustar el número de items por página
  const [totalItems, setTotalItems] = useState(0); // Total de items para la paginación

  useEffect(() => {
    const obtenerUsuario = async () => {
      try {
        console.log("Obteniendo al usuario");
        const usuario = await buscarUsuarioPorToken();
        setUsuarioLoggeado(usuario);
        console.log("Usuario:", { usuario });
      } catch (err: unknown) {
        console.error(err);
        setError("Error al traer al usuario loggeado.");
      }
    };
    obtenerUsuario();
  }, []);

  // Función para recargar los temas
  const fetchTemas = useCallback(async () => {
    try {
      console.log("Entro a recoger los temas.", { comentario, areaFilter });
      setIsLoading(true);
      setError(null);

      const offset = (page - 1) * itemsPerPage;
      const areaId = areaFilter === "all" || areaFilter === null ? 0 : Number(areaFilter);

      // 🔽 Determinar los estados que deben buscarse
      let estados: string[] = [];

      switch (estadoTema) {
        case EstadoTemaNombre.INSCRITO:
          estados = [
            EstadoTemaNombre.OBSERVADO,
            EstadoTemaNombre.REGISTRADO,
            EstadoTemaNombre.EN_PROGRESO,
            EstadoTemaNombre.INSCRITO,
          ];
          break;
        case EstadoTemaNombre.PROPUESTO_LIBRE:
          estados = [EstadoTemaNombre.PROPUESTO_LIBRE];
          break;
        case EstadoTemaNombre.PROPUESTO_GENERAL:
          estados = [EstadoTemaNombre.PROPUESTO_GENERAL, EstadoTemaNombre.PREINSCRITO];
          break;
        case EstadoTemaNombre.FINALIZADO:
          estados = [EstadoTemaNombre.FINALIZADO];
          break;
        case EstadoTemaNombre.PAUSADO:
          estados = [EstadoTemaNombre.PAUSADO];
          break;
        case EstadoTemaNombre.PENDIENTE_ELIMINACION:
          estados = [EstadoTemaNombre.PENDIENTE_ELIMINACION];
          break;
        default:
          estados = [];
          break;
      }

      let allData: Tema[] = [];

      // 🔽 Si hay varios estados, hacemos varias llamadas a la API
      for (const estado of estados) {
        const data = await fetchTemasAPI(
          comentario,
          areaId,
          estado,
          itemsPerPage,
          offset
        );
        if (Array.isArray(data)) {
          allData = allData.concat(data);
        }
      }

      // 🔽 Evitar duplicados (por si acaso)
      const uniqueData = allData.filter(
        (v, i, a) => a.findIndex(t => t.id === v.id) === i
      );

      setTemasData(uniqueData);
      console.log("Temas traídos:", uniqueData);
    } catch (err) {
      console.error(err);
      setError("Error al cargar los temas");
    } finally {
      setIsLoading(false);
    }
  }, [estadoTema, comentario, areaFilter, page, itemsPerPage]);


  useEffect(() => {
    fetchTemas();
  }, [fetchTemas]);

  useEffect(() => {
    if (!usuarioLoggeado) return;
    const fetchData = async () => {
      try {
        //obtener la carrera
        const carreras = await obtenerCarrerasPorUsuario();
        setCarrera(carreras);
        console.log("Sus carreras son: ", { carreras });

        //llenar datos del asesor mediante su id y no por su carrera
        const usuario = await fetchUsuariosFindById(Number(usuarioLoggeado.id));
        const coasesor: Coasesor = {
          id: usuario.id,
          tipoUsuario: usuario.tipoUsuario.nombre,
          codigoPucp: usuario.codigoPucp,
          nombres: usuario.nombres,
          primerApellido: usuario.primerApellido,
          segundoApellido: usuario.segundoApellido,
          correoElectronico: usuario.correoElectronico || "",
          nivelEstudios: usuario.nivelEstudios,
          contrasena: usuario.contrasena,
          biografia: usuario.biografia,
          enlaceRepositorio: usuario.enlaceRepositorio,
          enlaceLinkedin: usuario.enlaceLinkedin,
          disponibilidad: usuario.disponibilidad,
          tipoDisponibilidad: usuario.tipoDisponibilidad,
          activo: usuario.activo,
          fechaCreacion: usuario.fechaCreacion,
          fechaModificacion: usuario.fechaModificacion,
        };
        setAsesorData(coasesor);

        const areas = await obtenerAreasDelUsuario(Number(usuario.id));
        console.log("Sus areas son: ", { areas });
        setAreasDisponibles(areas);
      } catch (error) {
        console.error("Error los datos de entrada", error);
      }
    };

    fetchData();
  }, [usuarioLoggeado]);

  useEffect(() => {
    console.log({ searchTerm });
    const timer = setTimeout(() => {
      setComentario(searchTerm);
    }, 1500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchTotalItems = useCallback(async () => {
    try {
      console.log("Recogiendo total de temas...", { comentario, areaFilter });

      const areaId = areaFilter === "all" || areaFilter === null ? 0 : Number(areaFilter);

      // 🔽 Determinar los estados a contar
      let estados: string[] = [];

      switch (estadoTema) {
        case EstadoTemaNombre.INSCRITO:
          estados = [
            EstadoTemaNombre.OBSERVADO,
            EstadoTemaNombre.REGISTRADO,
            EstadoTemaNombre.EN_PROGRESO,
            EstadoTemaNombre.INSCRITO,
          ];
          break;
        case EstadoTemaNombre.PROPUESTO_LIBRE:
          estados = [EstadoTemaNombre.PROPUESTO_LIBRE];
          break;
        case EstadoTemaNombre.PROPUESTO_GENERAL:
          estados = [EstadoTemaNombre.PROPUESTO_GENERAL, EstadoTemaNombre.PREINSCRITO];
          break;
        case EstadoTemaNombre.FINALIZADO:
          estados = [EstadoTemaNombre.FINALIZADO];
          break;
        case EstadoTemaNombre.PAUSADO:
          estados = [EstadoTemaNombre.PAUSADO];
          break;
        case EstadoTemaNombre.PENDIENTE_ELIMINACION:
          estados = [EstadoTemaNombre.PENDIENTE_ELIMINACION];
          break;
        default:
          estados = [];
          break;
      }

      // 🔽 Ejecutar todas las consultas al mismo tiempo
      const resultados = await Promise.all(
        estados.map((estado) =>
          fetchCantidadTemas(comentario, areaId, estado, 100, 0)
        )
      );

      // 🔽 Sumar totales
      const total = resultados.reduce((sum, val) => sum + (val || 0), 0);

      setTotalItems(total);
      console.log("Total de temas filtrados:", total);
    } catch (error) {
      console.error("Error al obtener el total de temas:", error);
    }
  }, [estadoTema, comentario, areaFilter]);


  useEffect(() => {
    fetchTotalItems();
  }, [fetchTotalItems]);

  //console.log({ areasDisponibles });
  return (
    <div className="space-y-8 mt-4">
      <div className="flex items-end justify-between">
        {/* About Page */}
        <div className="w-4/5">
          <h1 className="text-3xl font-bold text-[#042354]">
            {pageTexts.title}
          </h1>
          <p className="text-muted-foreground">{pageTexts.description}</p>
        </div>

        {/* Button Nuevo Tema */}
        <Dialog
          open={isNuevoTemaDialogOpen}
          onOpenChange={setIsNuevoTemaDialogOpen}
        >
          <DialogTrigger asChild>
            <div className="w-1/5 flex justify-end">
              <Button disabled={!asesorData}>
                <Plus></Plus>
                {pageTexts.newTemaButton.displayName}
              </Button>
            </div>
          </DialogTrigger>
          {asesorData && carrera && (
            <NuevoTemaDialog
              setIsNuevoTemaDialogOpen={setIsNuevoTemaDialogOpen}
              areasDisponibles={areasDisponibles}
              carreras={carrera}
              onTemaGuardado={fetchTemas}
              asesor={asesorData}
            />
          )}
        </Dialog>
      </div>

      {/* Tabs */}
      <Tabs
        value={estadoTema}
        onValueChange={(value) => {
          setEstadoTema(value as EstadoTemaNombre);
          console.log(value);
        }}
        className="w-full"
      >
        <TabsList>
          {Object.entries(tableTexts)
            .filter(([, value]) => value.show)
            .map(([key, value]) => (
              <TabsTrigger key={key} value={key} disabled={isLoading}>
                {value.tabLabel}
              </TabsTrigger>
            ))}
        </TabsList>

        {/* Table Content */}
        {Object.entries(tableTexts)
          .filter(([, value]) => value.show)
          .map(([key, value]) => (
            <TabsContent key={key} value={key}>
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div className="block">
                    <CardTitle> {value.title} </CardTitle>
                    <CardDescription>{value.description}</CardDescription>
                    </div>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" title="Información sobre los estados de los temas">
                          <Info/>
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogTitle>Estados del tema</DialogTitle>
                        {
                          [
                            EstadoTemaNombre.PREINSCRITO,
                            EstadoTemaNombre.INSCRITO,
                            EstadoTemaNombre.REGISTRADO,
                            EstadoTemaNombre.EN_PROGRESO,
                            EstadoTemaNombre.OBSERVADO,
                            EstadoTemaNombre.RECHAZADO,
                            EstadoTemaNombre.FINALIZADO,
                          ].map((estado) => (
                            <div key={estado} className="flex gap-2 flex-col">
                              <Badge 
                                variant="outline" 
                                className={getBadgeClass(estado)}
                                title={getTooltipText(estado)}
                              >
                                {titleCase((estado ?? "").replace(/_/g, " "))}
                              </Badge>
                              <p className="text-sm text-gray-600" >
                                {getTooltipText(estado)}
                              </p>
                            </div>
                          ))
                        }
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mb-6 flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1">
                      <Input
                        type="search"
                        placeholder="Buscar por título..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm?.(e.target.value)}
                        className="w-full"
                      />
                    </div>
                    <div className="w-full md:w-64">
                      <Select
                        value={areaFilter || "all"}
                        onValueChange={(value) =>
                          setAreaFilter(value === "all" ? null : value)
                        }
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Filtrar por área" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todas las áreas</SelectItem>
                          {areasDisponibles?.map((area) => (
                            <SelectItem
                              key={area.id}
                              value={area.id.toString()}
                            >
                              {area.nombre}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <TemasTable
                    temasData={temasData}
                    isLoading={isLoading}
                    error={error}
                    asesor={asesorData}
                    onTemaInscrito={fetchTemas}
                    areasDisponibles={areasDisponibles}
                    carreras={carrera}
                    tabSelected={key}
                  />
                  {/*Paginación*/}
                  <div className="mt-6">
                    <PaginatedList
                      totalItems={totalItems}
                      itemsPerPage={itemsPerPage}
                      page={page}
                      setPage={setPage}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          ))}
      </Tabs>
    </div>
  );
};

export default Page;
