package pucp.edu.pe.sgta.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO para mostrar el historial de correos enviados por un asesor
 * a los estudiantes de una propuesta específica
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class HistorialCorreoDto {
    
    private Long auditoriaId;
    private LocalDateTime fechaAccion;
    private String comentarios;
    private String usuarioNombre; // Nombre del asesor que envió el correo
    
}
