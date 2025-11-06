import { type NextRequest, NextResponse } from "next/server"

const STAGES = {
  "stage-1": {
    label: "Proyecto de Tesis 1",
    deliverables: [
      { key: "E1", label: "Entregable 1", weight: 20 },
      { key: "E2", label: "Entregable 2", weight: 30 },
      { key: "E3", label: "Entregable 3", weight: 50 },
    ],
  },
  "stage-2": {
    label: "Proyecto de Tesis 2",
    deliverables: [
      { key: "E1", label: "Entregable 1", weight: 15 },
      { key: "E2", label: "Entregable 2", weight: 25 },
      { key: "E3", label: "Entregable 3", weight: 30 },
      { key: "E4", label: "Entregable 4", weight: 30 },
    ],
  },
}

function generateMockData(stage = "stage-1") {
  const students = [
    {
      id: "EST001",
      name: "Juan Pérez García",
      code: "2021001",
      topic: "IA en Educación",
      advisor: "Dr. Carlos López",
    },
    {
      id: "EST002",
      name: "María González Ruiz",
      code: "2021002",
      topic: "Blockchain y Seguridad",
      advisor: "Dra. Ana Martínez",
    },
    {
      id: "EST003",
      name: "Luis Rodríguez Sánchez",
      code: "2021003",
      topic: "Cloud Computing",
      advisor: "Dr. Roberto Silva",
    },
    {
      id: "EST004",
      name: "Carmen López Díaz",
      code: "2021004",
      topic: "Machine Learning Avanzado",
      advisor: "Dr. Carlos López",
    },
    {
      id: "EST005",
      name: "Pedro Martínez Flores",
      code: "2021005",
      topic: "DevOps Avanzado",
      advisor: "Dr. Roberto Silva",
    },
    {
      id: "EST006",
      name: "Sofia Fernández Castro",
      code: "2021006",
      topic: "Criptografía Moderna",
      advisor: "Dra. Ana Martínez",
    },
    {
      id: "EST007",
      name: "Diego Ramírez Torres",
      code: "2021007",
      topic: "NLP Aplicado",
      advisor: "Dr. Carlos López",
    },
    {
      id: "EST008",
      name: "Laura Jiménez Moreno",
      code: "2021008",
      topic: "Pentesting Avanzado",
      advisor: "Dra. Ana Martínez",
    },
    {
      id: "EST009",
      name: "Andrés Vega Mendoza",
      code: "2021009",
      topic: "Kubernetes en Producción",
      advisor: "Dr. Roberto Silva",
    },
    {
      id: "EST010",
      name: "Valentina Soto Reyes",
      code: "2021010",
      topic: "Visión por Computadora",
      advisor: "Dr. Carlos López",
    },
    {
      id: "EST011",
      name: "Javier Morales Gutierrez",
      code: "2021011",
      topic: "Análisis de Vulnerabilidades",
      advisor: "Dra. Ana Martínez",
    },
    {
      id: "EST012",
      name: "Catalina Rojas Parra",
      code: "2021012",
      topic: "Microservicios",
      advisor: "Dr. Roberto Silva",
    },
    {
      id: "EST013",
      name: "Mateo Flores Acosta",
      code: "2021013",
      topic: "Deep Learning",
      advisor: "Dr. Carlos López",
    },
    {
      id: "EST014",
      name: "Isabela Mendez Vargas",
      code: "2021014",
      topic: "Seguridad en IoT",
      advisor: "Dra. Ana Martínez",
    },
    {
      id: "EST015",
      name: "Ricardo Navarro Ortiz",
      code: "2021015",
      topic: "Terraform y IaC",
      advisor: "Dr. Roberto Silva",
    },
    {
      id: "EST016",
      name: "Alejandra Campos López",
      code: "2021016",
      topic: "Procesamiento de Lenguaje Natural",
      advisor: "Dr. Carlos López",
    },
    {
      id: "EST017",
      name: "Felipe Gutierrez Ruiz",
      code: "2021017",
      topic: "Forensica Digital",
      advisor: "Dra. Ana Martínez",
    },
    {
      id: "EST018",
      name: "Mariana Sánchez Díaz",
      code: "2021018",
      topic: "Monitoreo y Observabilidad",
      advisor: "Dr. Roberto Silva",
    },
    {
      id: "EST019",
      name: "Cristian Herrera Medina",
      code: "2021019",
      topic: "Redes Neuronales Convolucionales",
      advisor: "Dr. Carlos López",
    },
    {
      id: "EST020",
      name: "Daniela Vargas Romero",
      code: "2021020",
      topic: "Seguridad en Aplicaciones Web",
      advisor: "Dra. Ana Martínez",
    },
    {
      id: "EST021",
      name: "Sergio Pacheco Molina",
      code: "2021021",
      topic: "Automatización de Infraestructura",
      advisor: "Dr. Roberto Silva",
    },
    {
      id: "EST022",
      name: "Gabriela Torres Espinoza",
      code: "2021022",
      topic: "Sistemas Recomendadores",
      advisor: "Dr. Carlos López",
    },
    {
      id: "EST023",
      name: "Tomás Reyes Fuentes",
      code: "2021023",
      topic: "Análisis de Malware",
      advisor: "Dra. Ana Martínez",
    },
    {
      id: "EST024",
      name: "Natalia Bravo Castillo",
      code: "2021024",
      topic: "Orquestación de Contenedores",
      advisor: "Dr. Roberto Silva",
    },
    {
      id: "EST025",
      name: "Gonzalo Medina Araya",
      code: "2021025",
      topic: "Optimización de Modelos ML",
      advisor: "Dr. Carlos López",
    },
  ]

  const stageConfig = STAGES[stage as keyof typeof STAGES] || STAGES["stage-1"]
  const deliverables = stageConfig.deliverables

  const studentsWithGrades = students.map((student) => {
    const grades: Record<string, number | null> = {}

    deliverables.forEach((del) => {
      const rand = Math.random()
      if (rand > 0.85) {
        grades[del.key] = null // 15% sin entregar
      } else if (rand > 0.7) {
        grades[del.key] = Math.floor(Math.random() * 30) / 10 + 8 // 15% entre 8-11
      } else if (rand > 0.3) {
        grades[del.key] = Math.floor(Math.random() * 40) / 10 + 12 // 40% entre 12-16
      } else {
        grades[del.key] = Math.floor(Math.random() * 40) / 10 + 16 // 30% entre 16-20
      }
    })

    return {
      studentId: student.id,
      student: student.name,
      code: student.code,
      topic: student.topic,
      advisor: student.advisor,
      grades,
    }
  })

  return {
    stages: [
      { key: "stage-1", label: "Proyecto de Tesis 1" },
      { key: "stage-2", label: "Proyecto de Tesis 2" },
    ],
    deliverables,
    students: studentsWithGrades,
    total: studentsWithGrades.length,
  }
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams

  const semester = searchParams.get("semester") || ""
  const stage = searchParams.get("stage") || "stage-1"

  await new Promise((resolve) => setTimeout(resolve, 300))

  if (!semester) {
    return NextResponse.json({ error: "semester is required" }, { status: 400 })
  }

  const data = generateMockData(stage)

  return NextResponse.json(data)
}
