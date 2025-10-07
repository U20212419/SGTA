"use client";

import { ProyectosTable } from "@/components/asesor/proyectos-table";
import {
  Card,
  CardContent
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import PaginatedList from "@/features/temas/components/asesor/paginacion";
import {
  tableTexts,
} from "@/features/temas/types/inscripcion/constants";
import {
  fetchCantidadTemas,
  obtenerAreasDelUsuario,
  obtenerCarrerasPorUsuario,
} from "@/features/temas/types/inscripcion/data";
import { Carrera, Coasesor } from "@/features/temas/types/inscripcion/entities";
import { AreaConocimiento } from "@/features/temas/types/postulaciones/entidades";
import { buscarUsuarioPorToken } from "@/features/temas/types/propuestas/data";
import {
  fetchProyectosAPI,
} from "@/features/temas/types/proyectos/data";
import { fetchUsuariosFindById } from "@/features/temas/types/temas/data";
import { Tema, Usuario } from "@/features/temas/types/temas/entidades";
import { EstadoTemaNombre } from "@/features/temas/types/temas/enums";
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

  const pageTexts = {
    title: "Proyectos",
    description: "Consulta la información de tus proyectos asesorados"
  };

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
      setIsLoading(true);
      const offset = (page - 1) * itemsPerPage;
      setError(null);
      if (areaFilter === "all" || areaFilter === null) {
        console.log("Entro al if de areaFilter");
        setAreaFilter("0");
      }
      const dataSinFiltrar: Tema[] =
        (await fetchProyectosAPI(
          comentario,
          Number(areaFilter),
          EstadoTemaNombre.EN_PROGRESO,
          itemsPerPage,
          offset,
        )) || [];
      setTemasData(dataSinFiltrar);
    } catch (err: unknown) {
      console.log(err);
      setError("Error al cargar los temas");
    } finally {
      setIsLoading(false);
    }
  }, [comentario, areaFilter, page, itemsPerPage]);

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

  useEffect(() => {
    const fetchTotalItems = async () => {
      try {
        const total = await fetchCantidadTemas(
          comentario,
          Number(areaFilter),
          "",
          100,
          0,
        );
        setTotalItems(total);
        console.log("Total de temas:", total);
      } catch (error) {
        console.error("Error al obtener el total de temas:", error);
      }
    };
    fetchTotalItems();
  }, [comentario, areaFilter]);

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

        {/* Table Content */}
        {Object.entries(tableTexts)
          .filter(([, value]) => value.show)
          .map(([key, value]) => (
            <TabsContent key={key} value={key}>
              <Card>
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
                  <ProyectosTable
                    temasData={temasData}
                    isLoading={isLoading}
                    error={error}
                    asesor={asesorData}
                    onTemaInscrito={fetchTemas}
                    areasDisponibles={areasDisponibles}
                    carreras={carrera}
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
