export interface StudentWithGrades {
  studentId: string
  student: string
  code: string
  topic: string
  advisor: string
  grades: Record<string, number | null> // { E1: 15, E2: 12, E3: null, ... }
}

export interface DeliverableInfo {
  key: string
  label: string
  weight: number
}

export interface FormativeStage {
  key: string
  label: string
}

export interface DeliverablesMatrixResponse {
  stages: FormativeStage[]
  deliverables: DeliverableInfo[]
  students: StudentWithGrades[]
  total: number
}

export interface DeliverablesGradesTableProps {
  semesterFilter: string
}
