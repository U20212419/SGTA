"use client";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMemo } from "react";

export default function MultiSelect({
  items = [],
  value = [],
  onChange,
  placeholder = "Seleccionar",
}) {
  // Obtener labels de los seleccionados
  const selectedLabels = useMemo(() => {
    return items
      .filter((item) => value.includes(item.id))
      .map((item) => item.label);
  }, [items, value]);

  const toggleItem = (id) => {
    const exists = value.includes(id);
    const newValue = exists
      ? value.filter((v) => v !== id)
      : [...value, id];

    onChange(newValue);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="inline-flex justify-start whitespace-normal text-left"
        >
          {selectedLabels.length
            ? selectedLabels.join(", ")
            : placeholder}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-56" align="start">
        {items.map((item) => (
          <DropdownMenuCheckboxItem
            key={item.id}
            checked={value.includes(item.id)}
            onCheckedChange={() => toggleItem(item.id)}
          >
            {item.label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
