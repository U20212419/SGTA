
package pucp.edu.pe.sgta.controller;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import pucp.edu.pe.sgta.dto.QueryRolResponse;
import pucp.edu.pe.sgta.dto.RolDto;
import pucp.edu.pe.sgta.dto.UsuarioDto;
import pucp.edu.pe.sgta.model.UsuarioXRol;
import pucp.edu.pe.sgta.service.inter.RolService;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/rol")
public class RolController {

    private final RolService rolService;

    public RolController(RolService rolService) {
        this.rolService = rolService;
    }

    /**
     * Obtiene todos los roles sin paginación
     */
    @GetMapping("/all")
    public List<RolDto> getAllRoles() {
        return rolService.findAllRoles();
    }

    /**
     * Obtiene roles con paginación y opcionalmente filtrados por nombre
     */
    @GetMapping("/paginated")
    public ResponseEntity<QueryRolResponse> getRolesPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String nombre) {
        
        QueryRolResponse response = rolService.findRolesPaginated(page, size, nombre);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    /**
     * Obtiene un rol por su ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<RolDto> getRolById(@PathVariable Integer id) {
        Optional<RolDto> rol = rolService.findRolById(id);
        
        return rol.map(rolDto -> new ResponseEntity<>(rolDto, HttpStatus.OK))
                .orElse(new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    /**
     * Obtiene un rol por su nombre
     */
    @GetMapping("/nombre/{nombre}")
    public ResponseEntity<RolDto> getRolByNombre(@PathVariable String nombre) {
        Optional<RolDto> rol = rolService.findRolByNombre(nombre);
        
        return rol.map(rolDto -> new ResponseEntity<>(rolDto, HttpStatus.OK))
                .orElse(new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    /**
     * Obtiene todos los usuarios que tienen un rol específico
     */
    @GetMapping("/{id}/usuarios")
    public ResponseEntity<Page<UsuarioDto>> getUsuariosByRolId(@PathVariable Integer id,
    @PageableDefault(size = 10, sort = "codigoPucp", direction = Sort.Direction.ASC) Pageable pageable) {
        try {
            Optional<RolDto> rolOpt = rolService.findRolById(id);
            if (rolOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Page.empty(pageable));
            }
            else {
                Page<UsuarioDto> usuarios = rolService.findUsuariosByRolId(id, pageable);
                return ResponseEntity.ok(usuarios);
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Page.empty(pageable));
        }
    }

    /*@GetMapping("/{id}/usuarios/test-sin-paginar")
    public ResponseEntity<List<UsuarioDto>> getUsuariosByRolIdTest(@PathVariable Integer id) {
        List<UsuarioDto> usuarios = rolService.findUsuariosByRolIdNonPaginated(id);
        return ResponseEntity.ok(usuarios);
    }*/
}