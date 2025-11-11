"use client"

import { useState, useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ChevronUp, ChevronDown, Download, Search,FileDown  } from "lucide-react"
import type { DeliverablesGradesTableProps, DeliverablesMatrixResponse } from "@/features/reportes/types/deliverables"
import { exportToCSV } from "@/lib/deliverables"
import { useEtapasFormativas } from "@/hooks/useEtapasFormativas"
import { useReporteNotas } from "@/hooks/useReporteNotas"
import {Entregable, Nota, Tema} from "@/hooks/useReporteNotas";


const TableSkeleton = () => (
  <div className="space-y-2">
    {Array.from({ length: 8 }).map((_, i) => (
      <div key={i} className="flex gap-2">
        {Array.from({ length: 6 }).map((_, j) => (
          <Skeleton key={j} className="h-10 flex-1" />
        ))}
      </div>
    ))}
  </div>
)

const getGradeColor = (grade: number | null) => {
  if (grade === null) return "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
  if (grade >= 11) return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
  return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
}

export default function DeliverablesGradesTable({ semesterFilter }: DeliverablesGradesTableProps) {
  const [selectedStage, setSelectedStage] = useState<string>("stage-1")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [sortBy, setSortBy] = useState<"student" | "topic" | "advisor">("student")
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc")

  // Para obtener etapas formativas
  const { data: etapas, isLoading: loadingEtapas } = useEtapasFormativas();
  const [selectedEtapa, setSelectedEtapa] = useState<number | null>(null);

  //Para obtener reporte de notas
  const { data, isLoading, error } = useReporteNotas({
    etapaFormativaId: selectedEtapa,
    cicloNombre: semesterFilter,
  });

  const processedData = useMemo(() => {
    if (!data) return { students: [], total: 0 };

    const { temas, entregables, notas } = data;

    const flatStudents = temas.flatMap((tema) =>
      tema.alumnos.map((alumno) => {
        // Buscar todas las notas de este tema
        const grades: { [key: string]: number | null } = {};
        entregables.forEach((entregable) => {
          const nota = notas.find(
            (n) => n.temaId === tema.id && n.entregableId === entregable.id
          );
          grades[entregable.id] = nota?.nota ?? null;
        });

        return {
          studentId: `${tema.id}-${alumno}`, // crear un ID único por tema + alumno
          topic: tema.titulo,
          advisor: tema.asesor,
          student: alumno,
          grades,
        };
      })
    );

    // Búsqueda
    let filtered = flatStudents;
    if (search) {
      filtered = filtered.filter(
        (s) =>
          s.student.toLowerCase().includes(search.toLowerCase()) ||
          s.topic.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Ordenamiento
    filtered.sort((a, b) => {
      const aVal = a[sortBy].toLowerCase();
      const bVal = b[sortBy].toLowerCase();
      const comparison = aVal.localeCompare(bVal);
      return sortDir === "asc" ? comparison : -comparison;
    });

    const total = filtered.length;
    const startIdx = (page - 1) * pageSize;
    const endIdx = startIdx + pageSize;
    const paginated = filtered.slice(startIdx, endIdx);

    return { students: paginated, total };
  }, [data, search, sortBy, sortDir, page, pageSize]);


  const toggleSort = (field: "student" | "topic" | "advisor") => {
    if (sortBy === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc")
    } else {
      setSortBy(field)
      setSortDir("asc")
    }
    setPage(1)
  }

  const SortIcon = ({ field }: { field: string }) => {
    if (sortBy !== field) return null
    return sortDir === "asc" ? (
      <ChevronUp className="inline h-4 w-4 ml-1" />
    ) : (
      <ChevronDown className="inline h-4 w-4 ml-1" />
    )
  }

  const deliverables = data?.entregables || [];
  const maxPage = Math.ceil(processedData.total / pageSize)

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Notas de Entregables</CardTitle>
        <CardDescription>Ciclo: {semesterFilter}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Etapa Formativa</label>
            {loadingEtapas ? (
              <Skeleton className="h-9 w-full" />
            ) : (
              <Select
                value={selectedEtapa?.toString()}
                onValueChange={(value) => {
                  setSelectedEtapa(parseInt(value));
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecciona etapa formativa" />
                </SelectTrigger>
                <SelectContent>
                  {etapas?.map((etapa) => (
                    <SelectItem key={etapa.id} value={etapa.id.toString()}>
                      {etapa.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        <div className="flex gap-2 items-end flex-col md:flex-row md:justify-between">
          <div className="w-full md:w-64">
            <label className="text-sm font-medium block mb-2">Buscar estudiante</label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Nombre, código o tema..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                className="pl-8"
              />
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (processedData.students.length > 0) {
                exportToCSV(
                  processedData.students,
                  deliverables,
                  etapas?.find((e) => e.id === selectedEtapa)?.nombre || "",
                  semesterFilter
                );
              }
            }}
          >
            <FileDown className="h-4 w-4 mr-2 text-blue-600" />
            Descargar notas
          </Button>
        </div>
        {isLoading ? (
          <TableSkeleton />
        ) : error ? (
          <div className="text-center py-8 text-red-600">Error al cargar los datos. Intenta nuevamente.</div>
        ) : !data || processedData.students.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No hay notas para esta etapa.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead scope="col" className="min-w-40 sticky left-0 bg-muted/50 z-10">
                      <button
                        onClick={() => toggleSort("topic")}
                        className="font-semibold hover:text-foreground transition-colors"
                      >
                        Tema
                        <SortIcon field="topic" />
                      </button>
                    </TableHead>
                    <TableHead scope="col" className="min-w-32 sticky left-40 bg-muted/50 z-10">
                      <button
                        onClick={() => toggleSort("advisor")}
                        className="font-semibold hover:text-foreground transition-colors"
                      >
                        Asesor
                        <SortIcon field="advisor" />
                      </button>
                    </TableHead>
                    <TableHead scope="col" className="min-w-32 sticky left-72 bg-muted/50 z-10">
                      <button
                        onClick={() => toggleSort("student")}
                        className="font-semibold hover:text-foreground transition-colors"
                      >
                        Estudiante
                        <SortIcon field="student" />
                      </button>
                    </TableHead>
                      {deliverables.map((deliverable) => (
                        <TableHead key={deliverable.id} scope="col" className="text-center min-w-24">
                          <div>{deliverable.nombre}</div>
                        </TableHead>
                      ))}
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {processedData.students.map((row) => (
                    <TableRow key={row.studentId} className="hover:bg-muted/50">
                      <TableCell className="font-medium sticky left-0 bg-white dark:bg-slate-950 z-10">
                        {row.topic}
                      </TableCell>
                      <TableCell className="sticky left-40 bg-white dark:bg-slate-950 z-10">{row.advisor}</TableCell>
                      <TableCell className="sticky left-72 bg-white dark:bg-slate-950 z-10">{row.student}</TableCell>
                      {deliverables.map((deliverable) => {
                        const grade = row.grades[deliverable.id];
                        return (
                          <TableCell key={deliverable.id} className="text-center">
                            <span className={`px-2 py-1 rounded font-semibold text-sm ${getGradeColor(grade)}`}>
                              {grade !== null ? grade.toFixed(1) : "—"}
                            </span>
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {data && (
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="text-sm text-muted-foreground">
                  Mostrando {processedData.students.length} de {processedData.total} registros
                </div>

                <div className="flex gap-2 items-center">
                  <label className="text-sm font-medium">Mostrar:</label>
                  <Select
                    value={pageSize.toString()}
                    onValueChange={(val) => {
                      setPageSize(Number(val))
                      setPage(1)
                    }}
                  >
                    <SelectTrigger className="w-24 h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="25">25</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                      <SelectItem value="100">100</SelectItem>
                    </SelectContent>
                  </Select>

                  <div className="flex gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                    >
                      Anterior
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(Math.min(maxPage, page + 1))}
                      disabled={page >= maxPage}
                    >
                      Siguiente
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
