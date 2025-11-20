package pucp.edu.pe.sgta.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SolicitudAcademicaTesistaPermisosDto {
    private Boolean hayTemasVigentes;
    private Boolean haySolicitudesCambioAsesorPendientes;
    private Boolean haySolicitudesCeseTemaPendientes;
}
