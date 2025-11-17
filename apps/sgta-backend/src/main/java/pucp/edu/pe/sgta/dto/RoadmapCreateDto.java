package pucp.edu.pe.sgta.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoadmapCreateDto {
    private Integer carreraId;
    private Integer etapaFormativaXCicloId;
    private String titulo;
    private String descripcion;
    private String rutaImagen;
    private Boolean marcarComoActual;
}
