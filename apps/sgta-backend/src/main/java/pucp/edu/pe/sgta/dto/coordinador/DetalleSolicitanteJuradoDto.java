package pucp.edu.pe.sgta.dto.coordinador;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DetalleSolicitanteJuradoDto {
    private Integer usuarioId;
    private String nombreCompleto;
    private String grupoInvestigacion;
    private List<AreaConocimientoDto> areasConocimiento;
    private String biografia;
    private List<AreaConocimientoDto> areasConocimientoTema;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AreaConocimientoDto {
        private Integer areaId;
        private String areaNombre;
        private List<SubAreaDto> subAreas;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SubAreaDto {
        private Integer subAreaId;
        private String subAreaNombre;
    }
}
