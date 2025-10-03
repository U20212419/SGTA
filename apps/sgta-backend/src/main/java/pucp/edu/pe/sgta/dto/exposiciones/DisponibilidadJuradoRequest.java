package pucp.edu.pe.sgta.dto.exposiciones;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class DisponibilidadJuradoRequest {

    private Integer disponibilidadId;
    private Integer exposicionId;
    private LocalDate fecha;
    private LocalTime horaInicio;
    private LocalTime horaFin;
    private Boolean eliminar = false;
}