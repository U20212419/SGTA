package pucp.edu.pe.sgta.dto.coordinador;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.OffsetDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SolicitudPostulacionJuradoDto {
    private Integer solicitudId;
    private Integer temaId;
    private String tituloTema;
    private Integer solicitanteId;
    private String nombreSolicitante;
    private String descripcion;
    private OffsetDateTime fechaCreacion;
    private String estadoSolicitud;
}
