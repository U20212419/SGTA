package pucp.edu.pe.sgta.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AsignacionAlumnoDto {
    private Integer alumnoId;      // ID del alumno (usuario_id)
    private Integer usuarioId;     // ID del profesor (usuario_id del revisor)
}
