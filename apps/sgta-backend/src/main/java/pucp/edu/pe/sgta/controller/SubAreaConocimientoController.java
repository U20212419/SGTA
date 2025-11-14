package pucp.edu.pe.sgta.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import pucp.edu.pe.sgta.dto.SubAreaConocimientoDto;
import pucp.edu.pe.sgta.dto.UsuarioDto;
import pucp.edu.pe.sgta.dto.asesores.InfoAreaConocimientoDto;
import pucp.edu.pe.sgta.dto.asesores.InfoSubAreaConocimientoDto;
import pucp.edu.pe.sgta.service.inter.JwtService;
import pucp.edu.pe.sgta.service.inter.SubAreaConocimientoService;
import pucp.edu.pe.sgta.service.inter.UsuarioService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;

@RestController
@RequestMapping("/api/subAreaConocimiento")
public class SubAreaConocimientoController {

    @Autowired
    UsuarioService usuarioService;
    
    @Autowired
    SubAreaConocimientoService subAreaConocimientoService;

    @Autowired
    JwtService jwtService;

    @GetMapping("/listarPorNombre")
    public List<InfoSubAreaConocimientoDto> listarInfoPorNombre(@RequestParam(name = "nombre") String nombre) {
        return subAreaConocimientoService.listarInfoPorNombre(nombre);
    }

    @PostMapping("/create")
    public SubAreaConocimientoDto createSubAreaConocimiento(HttpServletRequest request, @RequestBody SubAreaConocimientoDto dto) {
        String idCognito = jwtService.extractSubFromRequest(request);
        return subAreaConocimientoService.create(idCognito, dto);
    }

    @GetMapping("/list")
    public List<SubAreaConocimientoDto> listSubAreaConocimiento() {
        return subAreaConocimientoService.getAll();
    }

    @PostMapping("/delete/{id}")
    public void deleteSubAreaConocimiento(@PathVariable Integer id) {
        subAreaConocimientoService.delete(id);
    }

    // listar por area
    @GetMapping("/list/{idArea}")
    public List<SubAreaConocimientoDto> listSubAreaConocimientoByArea(@PathVariable Integer idArea) {
        return subAreaConocimientoService.getAllByArea(idArea);
    }

    @GetMapping("/findById") // finds a topic by id
    public SubAreaConocimientoDto findById(@RequestParam(name = "idSubArea") Integer idSubArea) {
        return subAreaConocimientoService.findById(idSubArea);
    }

    @GetMapping("/listarPorUsuario") // finds a topic by id
    public List<SubAreaConocimientoDto> listarPorUsuario(@RequestParam(name = "usuarioId") Integer usuarioId) {
        return subAreaConocimientoService.listarPorUsuario(usuarioId);
    }

    @GetMapping("/listarTodasParaPerfilAsesor") // finds a topic by id
    public List<InfoSubAreaConocimientoDto> listarPorCarrerasUsuarioParaPerfil(
            @RequestParam(name = "usuarioId") Integer usuarioId) {
        return subAreaConocimientoService.listarPorCarrerasUsuarioParaPerfil(usuarioId);
    }

    @GetMapping("/listarPorCarreraDeUsuario")
    public List<SubAreaConocimientoDto> listarPorCarreraDeUsuario(HttpServletRequest request) {
        try {
            String usuarioId = jwtService.extractSubFromRequest(request);
            return subAreaConocimientoService.listarPorCarreraDeUsuario(usuarioId);
        } catch (RuntimeException e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, e.getMessage());
        }
    }

    @GetMapping("/listarAsociadosRolAreaTematica") //listado de todas las areas de la carrrera para el coordinador y comite y asociados a temas para alumnos y asesores
    public List<InfoSubAreaConocimientoDto> listarAsociadosRolAreaTematica(
        @RequestParam(name = "areaTematicaId") Integer areaTematicaId,    
        @RequestParam(name = "rolename") String rolename,
        HttpServletRequest request) {
        String cognitoId = jwtService.extractSubFromRequest(request);
        if (cognitoId == null){
			throw new ResponseStatusException(
				HttpStatus.UNAUTHORIZED,
				"No autorizado para listar solicitudes de cambio de tema pendientes");
		}
		UsuarioDto user = usuarioService.findByCognitoId(cognitoId);
		if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Usuario no encontrado con Cognito ID: " + cognitoId);
        }
        return subAreaConocimientoService.listarTodosCarreraUsuarioComiteCoordinadorAsociadosTemaAlumnoAsesorPorUusarioRol(user.getId(), areaTematicaId, rolename);
    }

}
