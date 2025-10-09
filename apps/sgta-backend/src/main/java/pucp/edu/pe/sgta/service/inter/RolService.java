package pucp.edu.pe.sgta.service.inter;

import pucp.edu.pe.sgta.dto.QueryRolResponse;
import pucp.edu.pe.sgta.dto.RolDto;
import pucp.edu.pe.sgta.dto.UsuarioDto;
import pucp.edu.pe.sgta.model.UsuarioXRol;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface RolService {
    
    /**
     * Obtiene todos los roles del sistema
     * 
     * @return Lista de roles
     */
    List<RolDto> findAllRoles();
    
    /**
     * Obtiene los roles del sistema con paginación
     * 
     * @param page Número de página (comienza en 0)
     * @param size Tamaño de la página
     * @param nombre Filtro opcional por nombre
     * @return Respuesta paginada con los roles encontrados
     */
    QueryRolResponse findRolesPaginated(int page, int size, String nombre);
    
    /**
     * Busca un rol por su ID
     * 
     * @param id ID del rol a buscar
     * @return El rol si existe
     */
    Optional<RolDto> findRolById(Integer id);
    
    /**
     * Busca un rol por su nombre
     * 
     * @param nombre Nombre del rol a buscar
     * @return El rol si existe
     */
    Optional<RolDto> findRolByNombre(String nombre);

    /**
     * Obtiene todos los usuarios que tienen un rol específico sin paginar
     * 
     * @param id ID del rol
     * @return Lista de IDs de usuarios con ese rol
     */
    Page<UsuarioDto> findUsuariosByRolId(Integer id, Pageable pageable);

    /**
     * Obtiene todos los usuarios que tienen un rol específico
     * 
     * @param id ID del rol
     * @return Lista de IDs de usuarios con ese rol
     */
    //Page<UsuarioDto> findUsuariosByRolId(Integer id, Pageable pageable);
    
    /**
     * Actualiza la información de un rol existente
     * 
     * @param id ID del rol a actualizar
     * @param rolDto Datos actualizados del rol
     */
    void updateRol(Integer id, RolDto rolDto);
}