"use client"

import { useState, useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ChevronUp, ChevronDown, Download } from "lucide-react"

interface StudentGrade {
  studentId: string
  student: string
  code: string
  topic: string
  area: string
  advisor: string
  score: number | null
  status: "Aprobado" | "Observado" | "Desaprobado"
}

interface DeliverableInfo {
  key: string
  label: string
  weight: number
}

interface ApiResponse {
  deliverables: DeliverableInfo[]
  rows: StudentGrade[]
  page: number
  pageSize: number
  total: number
}

interface DeliverablesGradesTableProps {
  semesterFilter: string
}

const formatNumber = (value: number | null): string => {
  if (value === null) return "—"
  return value.toFixed(2)
}

const statusToBadgeStyle = (status: "Aprobado" | "Observado" | "Desaprobado") => {
  switch (status) {
    case "Aprobado":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
    case "Observado":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
    case "Desaprobado":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
  }
}

const exportToCSV = (data: StudentGrade[], deliverable: DeliverableInfo, semester: string) => {
  const headers = ["Estudiante", "Código", "Tema", "Área", "Asesor", "Nota", "Estado"]
  const rows = data.map((row) => [
    row.student,
    row.code,
    row.topic,
    row.area,
    row.advisor,
    formatNumber(row.score),
    row.status,
  ])

  const csv = [
    `Notas de Entregable: ${deliverable.label}`,
    `Ciclo: ${semester}`,
    `Peso: ${deliverable.weight}%`,
    `Fecha de exportación: ${new Date().toLocaleString("es-ES")}`,
    "",
    headers.join(","),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
  ].join("\n")

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)
  link.setAttribute("href", url)
  link.setAttribute("download", `notas-${deliverable.key}-${semester}.csv`)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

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

export default function DeliverablesGradesTable({ semesterFilter }: DeliverablesGradesTableProps) {
  const [selectedDeliverable, setSelectedDeliverable] = useState<string>("")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [sortBy, setSortBy] = useState<"student" | "score" | "status">("student")
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc")

  const { data: initialData } = useQuery<ApiResponse>({
    queryKey: ["deliverables-initial", semesterFilter],
    queryFn: async () => {
      const res = await fetch(`/api/reports/deliverables?semester=${semesterFilter}&deliverable=E1`)
      if (!res.ok) throw new Error("Error fetching deliverables")
      return res.json()
    },
  })

  useEffect(() => {
    if (initialData?.deliverables && initialData.deliverables.length > 0 && !selectedDeliverable) {
      setSelectedDeliverable(initialData.deliverables[0].key)
    }
  }, [initialData, selectedDeliverable])

  const queryParams = new URLSearchParams({
    semester: semesterFilter,
    deliverable: selectedDeliverable,
    search,
    page: page.toString(),
    pageSize: pageSize.toString(),
    sortBy,
    sortDir,
  })

  const { data, isLoading, error } = useQuery<ApiResponse>({
    queryKey: ["deliverables-grades", semesterFilter, selectedDeliverable, search, page, pageSize, sortBy, sortDir],
    queryFn: async () => {
      const res = await fetch(`/api/reports/deliverables?${queryParams}`)
      if (!res.ok) throw new Error("Error fetching deliverables")
      return res.json()
    },
    enabled: !!selectedDeliverable,
  })

  const toggleSort = (field: "student" | "score" | "status") => {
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

  const currentDeliverable = data?.deliverables.find((d) => d.key === selectedDeliverable)
  const deliverables = data?.deliverables || initialData?.deliverables || []

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Notas de Entregables</CardTitle>
        <CardDescription>Ciclo: {semesterFilter}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-medium">Seleccionar Entregable</label>
          {deliverables.length === 0 ? (
            <Skeleton className="h-9 w-48" />
          ) : (
            <Select
              value={selectedDeliverable}
              onValueChange={(value) => {
                setSelectedDeliverable(value)
                setPage(1)
              }}
            >
              <SelectTrigger className="w-full md:w-64">
                <SelectValue placeholder="Selecciona un entregable" />
              </SelectTrigger>
              <SelectContent>
                {deliverables.map((deliverable) => (
                  <SelectItem key={deliverable.key} value={deliverable.key}>
                    {deliverable.label} ({deliverable.weight}%)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {selectedDeliverable && (
          <div className="flex gap-2">
            <Input
              placeholder="Buscar estudiante, tema, código..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              className="max-w-sm"
            />
          </div>
        )}

        {/* Table */}
        {isLoading ? (
          <TableSkeleton />
        ) : error ? (
          <div className="text-center py-8 text-red-600">Error al cargar los datos. Intenta nuevamente.</div>
        ) : !data || data.rows.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No hay notas para este entregable.</p>
          </div>
        ) : (
          <>
            <div className="flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (currentDeliverable) {
                    exportToCSV(data.rows, currentDeliverable, semesterFilter)
                  }
                }}
              >
                <Download className="h-4 w-4 mr-2" />
                Exportar CSV
              </Button>
            </div>

            <div className="overflow-x-auto border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead scope="col" className="min-w-40">
                      Tema
                    </TableHead>
                    <TableHead scope="col" className="min-w-28">
                      Área
                    </TableHead>
                    <TableHead scope="col" className="min-w-32">
                      Asesor
                    </TableHead>
                    <TableHead
                      scope="col"
                      className="min-w-32 cursor-pointer hover:bg-muted"
                      onClick={() => toggleSort("student")}
                      aria-sort={sortBy === "student" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                    >
                      Estudiante <SortIcon field="student" />
                    </TableHead>
                    <TableHead
                      scope="col"
                      className="text-center cursor-pointer hover:bg-muted"
                      onClick={() => toggleSort("score")}
                      aria-sort={sortBy === "score" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                    >
                      Nota <SortIcon field="score" />
                    </TableHead>
                    <TableHead
                      scope="col"
                      className="text-center cursor-pointer hover:bg-muted"
                      onClick={() => toggleSort("status")}
                      aria-sort={sortBy === "status" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                    >
                      Estado <SortIcon field="status" />
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {data.rows.map((row) => (
                    <TableRow key={row.studentId} className="hover:bg-muted/50">
                      <TableCell className="text-sm font-medium">{row.topic}</TableCell>
                      <TableCell className="text-sm">{row.area}</TableCell>
                      <TableCell className="text-sm">{row.advisor}</TableCell>
                      <TableCell className="text-sm">{row.student}</TableCell>
                      <TableCell className="text-center font-semibold text-lg">
                        {row.score !== null ? formatNumber(row.score) : "—"}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge className={statusToBadgeStyle(row.status)}>{row.status}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="text-sm text-muted-foreground">
                Mostrando {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, data.total)} de {data.total} registros
              </div>

              <div className="flex gap-2 items-center">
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
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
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
                    onClick={() => setPage(Math.min(Math.ceil(data.total / pageSize), page + 1))}
                    disabled={page >= Math.ceil(data.total / pageSize)}
                  >
                    Siguiente
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
