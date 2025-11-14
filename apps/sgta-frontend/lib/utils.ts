import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function titleCase(s: string) {
  return s
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function cleanErrorMessage(raw: any) {
  if (typeof raw !== "string") return String(raw ?? "Error desconocido");
  const quoted = raw.match(/"([^"]+)"/);
  if (quoted) return quoted[1].trim();
  return raw.replace(/^\d+\s+\w+\s*/, "").replace(/^"|"$/g, "").trim();
}