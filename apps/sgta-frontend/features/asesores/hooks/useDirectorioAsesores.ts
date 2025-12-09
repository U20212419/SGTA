import { useState, useEffect } from "react";
import { Profesor } from "../types";
import axiosInstance from "@/lib/axios/axios-instance";
import {
  assignAdvisorRole,
  removeAdvisorRole,
  assignJuryRole,
  removeJuryRole,
  assignCommitteeMemberRole,
  removeCommitteeMemberRole,
  assignCommitteeResponsibleRole,
  removeCommitteeResponsibleRole,
} from "@/features/asesores/hooks/AdministrarRoles-apis";

const ROL_MAP: Record<"todos" | "asesor" | "jurado" | "miembro de comité" | "responsable de comité", string | undefined> = {
  todos: undefined,
  asesor: "Asesor",
  jurado: "Jurado",
  ["miembro de comité"]: "Miembro de Comité",
  ["responsable de comité"]: "Responsable de Comité",
};

export function useDirectorioAsesores() {
  const [search, setSearch] = useState("");
  const [rolAsignado, setRolAsignado] = useState<"todos" | "asesor" | "jurado"| "miembro de comité" | "responsable de comité">("todos");
  const [profesores, setProfesores] = useState<Profesor[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);

    const params: Record<string, unknown> = {};
    if (rolAsignado !== "todos") params.rolNombre = ROL_MAP[rolAsignado];
    if (search) params.terminoBusqueda = search;

    const fetchProfesores = async () => {
      try {
        const res = await axiosInstance.get("/usuario/professors-with-roles", { params });
        const data = res.data as Array<{
          usuario: {
            id: number;
            nombres: string;
            primerApellido: string;
            segundoApellido: string;
            correoElectronico: string;
            codigoPucp: string;
            esCoordinador: boolean;
          };
          rolesConcat: string;
          tesisAsesorCount?: number; // <-- NUEVO
          tesisJuradoCount?: number; // <-- NUEVO
          
        }>;
        const mapped: Profesor[] = data.map((dto) => {
          let roles = (dto.rolesConcat || "")
            .toLowerCase()
            .split(",")
            .map((r: string) => r.trim())
            .filter((r): r is "asesor" | "jurado" | "miembro de comité" | "responsable de comité" => 
              r === "asesor" || r === "jurado" || r === "miembro de comité" || r === "responsable de comité"
          );

          if (roles.includes("responsable de comité") && !roles.includes("miembro de comité")) {
            roles = roles.filter(r => r !== "responsable de comité");
          }

          if (roles.includes("miembro de comité") && dto.usuario.esCoordinador && !roles.includes("responsable de comité")) {
            roles.push("responsable de comité");
          }
          
          return {
            id: dto.usuario.id,
            nombres: dto.usuario.nombres,
            primerApellido: dto.usuario.primerApellido,
            segundoApellido: dto.usuario.segundoApellido,
            correo: dto.usuario.correoElectronico,
            codigo: dto.usuario.codigoPucp,
            rolesAsignados: roles,
            tesisAsesor: Number(dto.tesisAsesorCount ?? 0),
            tesisJurado: Number(dto.tesisJuradoCount ?? 0),
            estado: "activo"
          };
        });
        setProfesores(mapped);
      } catch (error: unknown) {
        console.error("Error al obtener profesores:", error);
        setProfesores([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProfesores();
  }, [rolAsignado, search]);

  const updateRoles = async (
    id: number,
    nuevosRoles: ("asesor" | "jurado" | "miembro de comité" | "responsable de comité")[]
  ): Promise<string | void> => {
    const profesor = profesores.find((p) => p.id === id);
    if (!profesor) return;

    const rolesActuales = profesor.rolesAsignados;
    let mensaje = "";

    try {
      // Asesor
      if (!rolesActuales.includes("asesor") && nuevosRoles.includes("asesor")) {
        mensaje = await assignAdvisorRole(id);
      }
      if (rolesActuales.includes("asesor") && !nuevosRoles.includes("asesor")) {
        mensaje = await removeAdvisorRole(id);
      }

      // Jurado
      if (!rolesActuales.includes("jurado") && nuevosRoles.includes("jurado")) {
        mensaje = await assignJuryRole(id);
      }
      if (rolesActuales.includes("jurado") && !nuevosRoles.includes("jurado")) {
        mensaje = await removeJuryRole(id);
      }

      // Miembro de Comité
      if (!rolesActuales.includes("miembro de comité") && nuevosRoles.includes("miembro de comité")) {
        mensaje = await assignCommitteeMemberRole(id);
      }
      if (rolesActuales.includes("miembro de comité") && !nuevosRoles.includes("miembro de comité")) {
        // Si se desactiva como miembro de comité, primero se desactivara el rol de responsable de comité si se le fue asignado
        if (rolesActuales.includes("responsable de comité")) {
          await removeCommitteeResponsibleRole(id);
        }
        mensaje = await removeCommitteeMemberRole(id);
      }

      // Responsable de Comité
      if (!rolesActuales.includes("responsable de comité") && nuevosRoles.includes("responsable de comité")) {
        mensaje = await assignCommitteeResponsibleRole(id);
      }
      if (rolesActuales.includes("responsable de comité") && !nuevosRoles.includes("responsable de comité")) {
        mensaje = await removeCommitteeResponsibleRole(id);
      }

      // Actualiza el estado local solo si todo salió bien
      setProfesores((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, rolesAsignados: nuevosRoles } : p
        )
      );

      return mensaje || "Roles actualizados correctamente.";
    } catch (error: unknown) {
      if (typeof error === "object" && error && "message" in error) {
        return (error as { message?: string }).message || "Ocurrió un error al actualizar los roles.";
      }
      return "Ocurrió un error al actualizar los roles.";
    }
  };

  return {
    profesores,
    search,
    setSearch,
    rolAsignado,
    setRolAsignado,
    updateRoles,
    loading,
  };
}