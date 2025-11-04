package pucp.edu.pe.sgta.dto;

import lombok.Data;

@Data // de Lombok
public class PerfilPrivacidadDto {
    private boolean mostrarExperiencia;
    private boolean mostrarEnlaces;
    private boolean mostrarOrcid;
    private boolean mostrarEmail;
    private boolean mostrarEstadisticas;
}