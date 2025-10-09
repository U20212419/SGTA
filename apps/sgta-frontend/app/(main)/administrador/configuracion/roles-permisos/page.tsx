"use client";

import { Button } from "@/components/ui/button";
import { RolesList } from "@/features/configuracion/components/configuracion/roles-list";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function RolesPermisosPage() {
    return (
        <div className="py-6 px-2">
            <div className="flex items-center gap-4 mb-6">
                <Link href="/administrador/configuracion">
                <Button variant="ghost" size="icon">
                    <ArrowLeft size={20} />
                </Button>
                </Link>
                <h1 className="text-2xl font-bold">Gestión de Roles y Permisos</h1>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
                <div className="mb-4">
                <p className="text-gray-500">
                    Administre los roles disponibles sistema. Cada rol puede tener diferentes permisos y 
                    ser asignado a usuarios según sus responsabilidades.
                </p>
                </div>

                <RolesList /> 
            </div>
        </div>
    );
}