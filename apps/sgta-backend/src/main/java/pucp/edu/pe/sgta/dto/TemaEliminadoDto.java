package pucp.edu.pe.sgta.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.OffsetDateTime;
import java.util.List;

/**
 * TemaDto es el objeto que exponemos en nuestra API para no enviar directamente la
 * entidad JPA (Tema).
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TemaEliminadoDto {
    private Integer id;
    private String titulo;
    private String nombres;
    private String primerApellido;
    private String segundoApellido;
}
