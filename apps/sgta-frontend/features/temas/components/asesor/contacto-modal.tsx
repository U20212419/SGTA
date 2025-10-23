"use client"

import { useState } from "react"
import { Mail } from "lucide-react"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"

interface ContactoModalProps {
  isOpen: boolean
  onClose: () => void
  studentEmails: string[]
  propuestaId: number
}

//propuestaId <- pasarlo como prop
//comentario

interface SendHistory {
  id: string
  status: "Enviado"
  ticketNumber: string
  timestamp: Date
}

export function ContactoModal({ isOpen, onClose, studentEmails, propuestaId }: ContactoModalProps) {
  const [additionalComments, setAdditionalComments] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [sendHistory, setSendHistory] = useState<SendHistory[]>([])
  const emailsValue = (studentEmails ?? []).filter(Boolean).join(", ")

  const handleSendMessage = async () => {
    try {
      setIsSending(true)

      // Simula llamada POST /api/proposals/contact
      await new Promise<void>((resolve) => setTimeout(() => resolve(), 1500))

      const ticketNumber = `Solicitud #${String(sendHistory.length + 1).padStart(3, "0")}`

      // Mock API call
      console.log({
        propuestaId,
        studentEmails,
        additionalComments,
        ticketNumber,
      })

      const newSend: SendHistory = {
        id: Date.now().toString(),
        status: "Enviado",
        ticketNumber,
        timestamp: new Date(),
      }

     setSendHistory((prev) => [newSend, ...prev])
     
     toast.success("Mensaje enviado correctamente")
     setAdditionalComments("")
    } catch (error) {
      console.error("Error al enviar mensaje de contacto", error)
      toast.error("No se pudo enviar el mensaje. Intenta nuevamente.")
    } finally {
      setIsSending(false)
  }
  }

  const formatDateTime = (date: Date) => {
    const day = String(date.getDate()).padStart(2, "0")
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const year = date.getFullYear()
    const hours = String(date.getHours()).padStart(2, "0")
    const minutes = String(date.getMinutes()).padStart(2, "0")

    return `${day}/${month}/${year} - ${hours}:${minutes}`
  }

  

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl rounded-xl bg-white shadow-sm">
        <DialogHeader className="space-y-2">
          <div className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-blue-600" />
            <DialogTitle className="text-lg font-semibold text-gray-800">Contactar al estudiante</DialogTitle>
          </div>
          <DialogDescription className="text-sm text-gray-600">
            Envía un mensaje de contacto antes de tomar una decisión sobre la propuesta.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Email del estudiante */}
          <div className="space-y-2">
            <Label htmlFor="student-email" className="text-sm font-medium text-gray-700">
              Correo del estudiante
            </Label>
            <Input id="student-email" type="text" value={emailsValue} disabled className="bg-gray-50 text-gray-600" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="comments" className="text-sm font-medium text-gray-700">
              Comentarios adicionales (opcional)
            </Label>
            <Textarea
              id="comments"
              placeholder="Agrega comentarios adicionales si lo deseas..."
              value={additionalComments}
              onChange={(e) => setAdditionalComments(e.target.value)}
              className="min-h-24 resize-none"
              disabled={isSending}
            />
          </div>

          {/* Historial de envíos */}
          <div className="space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <h3 className="text-sm font-semibold text-gray-800">Historial de envíos ({sendHistory.length})</h3>
            {sendHistory.length > 0 ? (
              <div className="max-h-48 space-y-2 overflow-y-auto">
                {sendHistory.map((send) => (
                  <div key={send.id} className="space-y-1 border-l-2 border-green-600 bg-white p-3 rounded">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <Badge variant="default" className="bg-green-600 hover:bg-green-700 text-xs flex-shrink-0">
                          {send.status}
                        </Badge>
                        <span className="text-sm font-medium text-gray-800 truncate">{send.ticketNumber}</span>
                      </div>
                      <span className="text-xs font-medium text-gray-600 flex-shrink-0">
                        {formatDateTime(send.timestamp)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">Sin mensajes enviados</p>
            )}
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="secondary" onClick={onClose} disabled={isSending} className="text-gray-700">
            Cancelar
          </Button>
          <Button onClick={handleSendMessage} disabled={isSending} className="bg-blue-600 hover:bg-blue-700 text-white">
            {isSending ? "Enviando..." : "Enviar mensaje de contacto"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
