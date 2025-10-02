package pucp.edu.pe.sgta.mapper;

import pucp.edu.pe.sgta.dto.exposiciones.DisponibilidadJuradoDto;
import pucp.edu.pe.sgta.model.DisponibilidadJurado;
import pucp.edu.pe.sgta.model.Usuario;

public class DisponibilidadJuradoMapper {

    private DisponibilidadJuradoMapper() {
        // Utility class
    }

    public static DisponibilidadJuradoDto toDto(DisponibilidadJurado disponibilidadJurado) {
        if (disponibilidadJurado == null) {
            return null;
        }

        Usuario jurado = disponibilidadJurado.getJurado();

        String nombreCompleto = null;
        String correo = null;
        Integer juradoId = null;

        if (jurado != null) {
            juradoId = jurado.getId();
            StringBuilder builder = new StringBuilder();
            if (jurado.getNombres() != null) {
                builder.append(jurado.getNombres()).append(' ');
            }
            if (jurado.getPrimerApellido() != null) {
                builder.append(jurado.getPrimerApellido()).append(' ');
            }
            if (jurado.getSegundoApellido() != null) {
                builder.append(jurado.getSegundoApellido());
            }
            nombreCompleto = builder.toString().trim();
            correo = jurado.getCorreoElectronico();
        }

        return DisponibilidadJuradoDto.builder()
                .id(disponibilidadJurado.getId())
                .exposicionId(disponibilidadJurado.getExposicionXTema() != null
                        ? disponibilidadJurado.getExposicionXTema().getId()
                        : null)
                .juradoId(juradoId)
                .juradoNombre(nombreCompleto)
                .juradoCorreo(correo)
                .fecha(disponibilidadJurado.getFecha())
                .horaInicio(disponibilidadJurado.getHoraInicio())
                .horaFin(disponibilidadJurado.getHoraFin())
                .estado(disponibilidadJurado.getEstado() != null
                        ? disponibilidadJurado.getEstado().name()
                        : null)
                .activa(Boolean.TRUE.equals(disponibilidadJurado.getActivo()))
                .build();
    }
}