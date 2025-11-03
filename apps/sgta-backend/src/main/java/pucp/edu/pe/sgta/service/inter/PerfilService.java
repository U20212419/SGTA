package pucp.edu.pe.sgta.service.inter;

import pucp.edu.pe.sgta.dto.PerfilPrivacidadDto;

public interface PerfilService {

    /**
     * Obtiene la configuración de privacidad para un usuario específico.
     * Si el usuario no ha guardado ninguna configuración, devuelve los valores por defecto (todo visible).
     *
     * @param usuarioId El ID del usuario.
     * @return Un DTO con la configuración de privacidad.
     */
    PerfilPrivacidadDto getPrivacidad(Integer usuarioId);

    /**
     * Actualiza o crea la configuración de privacidad para un usuario específico.
     *
     * @param usuarioId El ID del usuario.
     * @param dto El DTO con la nueva configuración de privacidad.
     * @return El DTO con la configuración guardada.
     */
    PerfilPrivacidadDto updatePrivacidad(Integer usuarioId, PerfilPrivacidadDto dto);
}