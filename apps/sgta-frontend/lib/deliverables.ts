export const formatNumber = (value: number | null): string => {
  if (value === null) return "—";
  return value.toFixed(2);
};

export const statusToBadgeStyle = (status: "Aprobado" | "Observado" | "Desaprobado") => {
  switch (status) {
    case "Aprobado":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    case "Observado":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
    case "Desaprobado":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
  }
};


export const exportToCSV = (
  students: Array<{ 
    student: string; 
    topic: string; 
    advisor: string; 
    grades: Record<string, number | null>; // clave = nombre del entregable
  }>,
  deliverables: Array<{ key: string; label: string; weight: number }>,
  etapaLabel: string,
  cicloNombre: string,
) => {
  // Encabezados del CSV
  const headers = ["Tema", "Asesor", "Estudiante", ...deliverables.map((d) => d.label)];

  // Filas de datos
  const rows = students.map((row) => [
    row.topic,
    row.advisor,
    row.student,
    ...deliverables.map((d) => {
      const grade = row.grades[d.key];
      return grade !== null && grade !== undefined ? grade.toFixed(1) : "—";
    }),
  ]);

  // Construcción del CSV
  const csv = [
    `Notas de Entregables - ${etapaLabel}`,
    `Ciclo: ${cicloNombre}`,
    `Fecha de exportación: ${new Date().toLocaleString("es-ES")}`,
    "",
    headers.join(","),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
  ].join("\n");

  // Crear blob y descargar
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", `notas-entregables-${etapaLabel}-${cicloNombre}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

