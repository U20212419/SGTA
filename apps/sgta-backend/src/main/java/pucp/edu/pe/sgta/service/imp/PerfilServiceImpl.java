package pucp.edu.pe.sgta.service.imp;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pucp.edu.pe.sgta.dto.PerfilPrivacidadDto;
import pucp.edu.pe.sgta.model.PerfilPrivacidad;
import pucp.edu.pe.sgta.repository.PerfilPrivacidadRepository;
import pucp.edu.pe.sgta.service.inter.PerfilService;

@Service
public class PerfilServiceImpl implements PerfilService {

    @Autowired
    private PerfilPrivacidadRepository privacidadRepository;

    @Override
    public PerfilPrivacidadDto getPrivacidad(Integer usuarioId) {
        // Busca la entidad por ID. Si la encuentra, la mapea a DTO.
        // Si no la encuentra (.orElseGet), crea un nuevo DTO con todos los valores en true.
        return privacidadRepository.findById(usuarioId)
            .map(this::toDto)
            .orElseGet(() -> {
                PerfilPrivacidadDto defaultConfig = new PerfilPrivacidadDto();
                defaultConfig.setMostrarExperiencia(true);
                defaultConfig.setMostrarEnlaces(true);
                defaultConfig.setMostrarOrcid(true);
                defaultConfig.setMostrarEmail(true);
                defaultConfig.setMostrarEstadisticas(true);
                return defaultConfig;
            });
    }

    @Override
    @Transactional // Es importante para operaciones de escritura (crear/actualizar)
    public PerfilPrivacidadDto updatePrivacidad(Integer usuarioId, PerfilPrivacidadDto dto) {
        // Busca si ya existe una configuración para este usuario.
        // Si no existe (.orElse), crea una nueva instancia de la entidad con el ID del usuario.
        PerfilPrivacidad entidad = privacidadRepository.findById(usuarioId)
            .orElse(new PerfilPrivacidad(usuarioId));

        // Actualiza todos los campos de la entidad con los valores del DTO.
        entidad.setMostrarExperiencia(dto.isMostrarExperiencia());
        entidad.setMostrarEnlaces(dto.isMostrarEnlaces());
        entidad.setMostrarOrcid(dto.isMostrarOrcid());
        entidad.setMostrarEmail(dto.isMostrarEmail());
        entidad.setMostrarEstadisticas(dto.isMostrarEstadisticas());
        
        // Guarda la entidad en la base de datos.
        // Si la entidad es nueva, se ejecutará un INSERT.
        // Si la entidad ya existía, se ejecutará un UPDATE.
        // JPA se encarga de esto automáticamente gracias a la anotación @Transactional.
        PerfilPrivacidad guardado = privacidadRepository.save(entidad);
        
        // Devuelve la entidad guardada, convertida de nuevo a DTO.
        return toDto(guardado);
    }
    
    /**
     * Mapea una entidad PerfilPrivacidad a un PerfilPrivacidadDto.
     * Esta es una función de utilidad privada.
     * @param entidad La entidad de la base de datos.
     * @return El DTO correspondiente.
     */
    private PerfilPrivacidadDto toDto(PerfilPrivacidad entidad) {
        PerfilPrivacidadDto dto = new PerfilPrivacidadDto();
        dto.setMostrarExperiencia(entidad.isMostrarExperiencia());
        dto.setMostrarEnlaces(entidad.isMostrarEnlaces());
        dto.setMostrarOrcid(entidad.isMostrarOrcid());
        dto.setMostrarEmail(entidad.isMostrarEmail());
        dto.setMostrarEstadisticas(entidad.isMostrarEstadisticas());
        return dto;
    }
}