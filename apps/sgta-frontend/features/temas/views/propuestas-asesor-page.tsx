"use client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEffect, useState } from "react";
import { PropuestasTable } from "../components/asesor/propuestas-table";
import {
  buscarUsuarioPorToken,
  fetchAreaConocimientoFindByUsuarioId,
  fetchSubAreaConocimientoFindByUsuarioId,
  fetchTemasPropuestosAlAsesor,
  fetchTemasPropuestosPorSubAreaConocimiento,
} from "../types/propuestas/data";
import {
  Area,
  Proyecto_M,
  SubAreaConocimiento,
  Usuario,
} from "../types/propuestas/entidades";
const PropuestasAsesorPage = () => {
  const [propuestasDirectas, setPropuestasDirectas] = useState<Proyecto_M[]>(
    [],
  );
  const [propuestasGenerales, setPropuestasGenerales] = useState<Proyecto_M[]>(
    [],
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage] = useState(1);
  const limit = 50;
  const debounceTime = 1500;
  //const limiteTotal = 50;
  const [areasData, setAreasData] = useState<Area[]>([]);
  const [subAreasData, setSubAreasData] = useState<SubAreaConocimiento[]>([]);
  const [areaFilterDirectas, setAreaFilterDirectas] = useState<string | null>(null);
  const [areaFilterGenerales, setAreaFilterGenerales] = useState<string | null>(null);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  //const [totalPropuestasGenerales, setTotalPropuestasGenerales] = useState(0);
  //const [totalPropuestasDirectas, setTotalPropuestasDirectas] = useState(0);
  const [usuarioLoggeado, setUsuarioLoggueado] = useState<Usuario>();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const obtenerUsuario = async () => {
      try {
        const usuario = await buscarUsuarioPorToken();
        setUsuarioLoggueado(usuario);
      } catch (err: unknown) {
        console.log(err);
        console.log("Error al traer al usuario loggeado.");
      }
    };
    obtenerUsuario();
  }, []);

  // Debounce para el searchTerm
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, debounceTime);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    if (!usuarioLoggeado) return;
    const cargarAreasYSubareas = async () => {
      try {
        const areas = await fetchAreaConocimientoFindByUsuarioId(usuarioLoggeado.id);
        const subareas = await fetchSubAreaConocimientoFindByUsuarioId(usuarioLoggeado.id);
        setAreasData(areas || []);
        setSubAreasData(subareas || []);
      } catch (error) {
        console.error("Error al cargar áreas y subáreas:", error);
      }
    };
    cargarAreasYSubareas();
  }, [usuarioLoggeado]);

  // Cargar propuestas directas
  useEffect(() => {
    if (subAreasData.length === 0) return;
    
    const cargarPropuestasDirectas = async () => {
      setIsLoading(true);
      try {
        const offset = (currentPage - 1) * limit;
        const dataDirecta = await fetchTemasPropuestosAlAsesor(debouncedSearchTerm, limit, offset);
        setPropuestasDirectas(dataDirecta || []);
      } catch (error) {
        console.error("Error al cargar propuestas directas:", error);
        setPropuestasDirectas([]);
      } finally {
        setIsLoading(false);
      }
    };
    
    cargarPropuestasDirectas();
  }, [currentPage, debouncedSearchTerm, subAreasData, areaFilterDirectas]);

  // Cargar propuestas generales
  useEffect(() => {
    if (subAreasData.length === 0) return;
    
    const cargarPropuestasGenerales = async () => {
      setIsLoading(true);
      try {
        let subAreasFiltradas = subAreasData.filter(
          (subArea) => subArea?.areaConocimiento?.nombre != null
        );
        
        if (areaFilterGenerales) {
          subAreasFiltradas = subAreasFiltradas.filter(
            (subArea) => subArea.areaConocimiento.nombre === areaFilterGenerales
          );
        }
        const ids = subAreasFiltradas.map(s => s.id);
        if (ids.length === 0) {
          setPropuestasGenerales([]);
          setIsLoading(false);
          return;
        }
        const dataGeneral = await fetchTemasPropuestosPorSubAreaConocimiento(
          subAreasFiltradas,
          debouncedSearchTerm,
          limit,
          0,
        );
        setPropuestasGenerales(dataGeneral || []);
      } catch (error) {
        console.error("Error al cargar propuestas generales:", error);
        setPropuestasGenerales([]);
      } finally {
        setIsLoading(false);
      }
    };
    
    cargarPropuestasGenerales();
  }, [currentPage, debouncedSearchTerm, subAreasData, areaFilterGenerales]);

  return (
    <div className="space-y-8 mt-4">
      <div>
        <h1 className="text-3xl font-bold text-[#042354]">Propuestas</h1>
        <p className="text-muted-foreground">
          Propuestas realizadas por otros estudiantes
        </p>
      </div>

      <Tabs defaultValue="directas" className="w-full">
        <TabsList>
          <TabsTrigger value="directas">Directas</TabsTrigger>
          <TabsTrigger value="generales">Generales</TabsTrigger>
        </TabsList>
        <TabsContent value="directas">
          <Card>
            <CardHeader>
              <CardTitle>Propuestas Directas</CardTitle>
              <CardDescription>
                Propuestas enviadas directamente a ti como asesor
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PropuestasTable
                propuestasData={propuestasDirectas}
                setPropuestasData={setPropuestasDirectas}
                areasData={areasData}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                subAreasData={subAreasData}
                isLoading={isLoading}
                areaFilter={areaFilterDirectas}
                setAreaFilter={setAreaFilterDirectas}
              />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="generales">
          <Card>
            <CardHeader>
              <CardTitle>Propuestas Generales</CardTitle>
              <CardDescription>
                Propuestas abiertas para cualquier asesor interesado
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PropuestasTable
                propuestasData={propuestasGenerales}
                setPropuestasData={setPropuestasGenerales}
                areasData={areasData}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                subAreasData={subAreasData}
                isLoading={isLoading}
                areaFilter={areaFilterGenerales}
                setAreaFilter={setAreaFilterGenerales}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PropuestasAsesorPage;
