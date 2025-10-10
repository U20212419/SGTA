
package pucp.edu.pe.sgta.controller;

import org.springframework.beans.factory.annotation.Autowired;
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
import pucp.edu.pe.sgta.service.inter.UsuarioService;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@RestController
@RequestMapping("/api/rol")
public class RolController {
    @Autowired
    private UsuarioService usuarioService;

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

    @PutMapping("/update/{id}")
    public ResponseEntity<String> updateRolById(@PathVariable Integer id, @RequestBody RolDto rolDto) {
        try {
            rolService.updateRol(id, rolDto);
            return new ResponseEntity<>("Rol actualizado exitosamente", HttpStatus.OK);
        } catch (NoSuchElementException e) {
            return new ResponseEntity<>("Rol no encontrado: " + e.getMessage(), HttpStatus.NOT_FOUND);
        } catch (Exception e) {
            return new ResponseEntity<>("Error al actualizar el rol: " + e.getMessage(),
                    HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PostMapping("/{rolId}/usuarios/{usuarioId}")
    public ResponseEntity<?> assignUserToRol(@PathVariable Integer rolId, @PathVariable Integer usuarioId) {
        try {
            usuarioService.assignRoleToUser(usuarioId, rolId);
            return ResponseEntity.ok("Usuario asignado al rol exitosamente.");
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error al asignar el rol.");
        }
    }

    @DeleteMapping("/{rolId}/usuarios/{usuarioId}")
    public ResponseEntity<?> removeUserFromRol(@PathVariable Integer rolId, @PathVariable Integer usuarioId) {
        try {
            usuarioService.removeRoleFromUser(usuarioId, rolId);
            return ResponseEntity.noContent().build(); // 204 No Content es estándar para DELETE exitoso
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error al quitar el rol.");
        }
    }
}
