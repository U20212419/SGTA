package pucp.edu.pe.sgta.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable; // ¡Importante para leer el ID de la URL!
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.ResponseEntity;
import org.springframework.beans.factory.annotation.Autowired;
import pucp.edu.pe.sgta.dto.PerfilPrivacidadDto;
import pucp.edu.pe.sgta.service.inter.PerfilService;
import pucp.edu.pe.sgta.service.inter.JwtService;
import pucp.edu.pe.sgta.service.inter.UsuarioService;
import jakarta.servlet.http.HttpServletRequest;
import pucp.edu.pe.sgta.model.Usuario;

@RestController
@RequestMapping("/api/perfil")
public class PerfilController {

    @Autowired
    private PerfilService perfilService;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private UsuarioService usuarioService;

    /**
     * Endpoint para OBTENER la configuración de privacidad del usuario que ha iniciado sesión.
     * Se usa en la página de "Editar mi perfil".
     */
    @GetMapping("/privacidad")
    public ResponseEntity<PerfilPrivacidadDto> getMiPrivacidad(HttpServletRequest request) {
        Integer usuarioId = getUsuarioIdFromRequest(request);
        return ResponseEntity.ok(perfilService.getPrivacidad(usuarioId));
    }

    /**
     * --- ¡NUEVO ENDPOINT CORREGIDO! ---
     * Endpoint para OBTENER la configuración de privacidad de CUALQUIER usuario por su ID.
     * Es llamado por el frontend cuando se visualiza el perfil público de otro asesor.
     *
     * @param usuarioId El ID del usuario, extraído de la URL (ej: /api/perfil/privacidad/108).
     * @return Un objeto PerfilPrivacidadDto con la configuración de ese usuario.
     */
    @GetMapping("/privacidad/{usuarioId}")
    public ResponseEntity<PerfilPrivacidadDto> getPrivacidadPorId(@PathVariable Integer usuarioId) {
        // La lógica del servicio ya está preparada para manejar cualquier ID.
        PerfilPrivacidadDto privacidadDto = perfilService.getPrivacidad(usuarioId);
        return ResponseEntity.ok(privacidadDto);
    }


    /**
     * Endpoint para GUARDAR la configuración de privacidad del usuario logueado.
     */
    @PutMapping("/privacidad")
    public ResponseEntity<PerfilPrivacidadDto> updateMiPrivacidad(
            @RequestBody PerfilPrivacidadDto dto, 
            HttpServletRequest request) {
        Integer usuarioId = getUsuarioIdFromRequest(request);
        return ResponseEntity.ok(perfilService.updatePrivacidad(usuarioId, dto));
    }
    
    /**
     * Método de utilidad privado para extraer el ID del usuario del token JWT.
     */
    private Integer getUsuarioIdFromRequest(HttpServletRequest request) {
        String cognitoSub = jwtService.extractSubFromRequest(request);
        var usuario = usuarioService.findByCognitoId(cognitoSub);
        return usuario.getId();
    }
}