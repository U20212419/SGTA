package pucp.edu.pe.sgta.dto;

import lombok.*;

import java.time.OffsetDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CronogramaDto {
    private Integer id;
    private Integer carreraId;
    private String carreraNombre;
    private Integer etapaFormativaXCicloId;
    private String etapaFormativaNombre;
    private String cicloNombre;
    private Integer cicloAnio;
    private String cicloSemestre;
    private Integer usuarioCreadorId;
    private String usuarioCreadorNombre;
    private String titulo;
    private String descripcion;
    private String rutaArchivo;
    private Integer version;
    private Boolean esActual;
    private Boolean activo;
    private OffsetDateTime fechaCreacion;
    private OffsetDateTime fechaModificacion;
}
