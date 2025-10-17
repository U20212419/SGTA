package pucp.edu.pe.sgta.dto.jurado;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SolicitudJuradoDto {
    
    private Integer solicitudId;
    private Integer temaId;
    private String tituloTema;
    private String estadoSolicitud; // PENDIENTE, ACEPTADA, RECHAZADA
    private String nombreEstudiante;
    private String estudianteId; // Código del estudiante (VARCHAR)
}
