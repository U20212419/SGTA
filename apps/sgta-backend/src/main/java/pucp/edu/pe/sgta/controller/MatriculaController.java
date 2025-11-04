package pucp.edu.pe.sgta.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import pucp.edu.pe.sgta.service.inter.MatriculaService;
import pucp.edu.pe.sgta.util.EtapaFormativaTema;

import java.util.Map;
@RestController
@RequestMapping("/api/matricula")
public class MatriculaController {

    @Autowired
    private MatriculaService matriculaService;

    @PostMapping("/procesar-excel")
    public ResponseEntity<Map<String, Object>> procesarMatricula(
            @RequestParam("file") MultipartFile file,
            // ----- 1. CAMBIO PRINCIPAL: Recibimos como String -----
            @RequestParam("etapa") String etapaStr) {
        
        System.out.println("\n--- [MatriculaController] -> INICIO DE PETICIÓN /procesar-excel ---");
        System.out.println("[MatriculaController] -> Parámetros recibidos:");
        System.out.println("[MatriculaController] -> Archivo (file): " + (file != null ? file.getOriginalFilename() : "null"));
        // Imprimimos el valor crudo del String que llega
        System.out.println("[MatriculaController] -> Etapa (como String): '" + etapaStr + "'");

        if (file.isEmpty()) {
            System.out.println("[MatriculaController] -> ERROR: El archivo está vacío. Devolviendo Bad Request (400).");
            return ResponseEntity.badRequest().body(Map.of("error", "El archivo no puede estar vacío."));
        }

        // --- 2. LÓGICA DE CONVERSIÓN MANUAL ---
        EtapaFormativaTema etapaEnum;
        try {
            // Intentamos convertir el String al Enum
            etapaEnum = EtapaFormativaTema.valueOf(etapaStr);
            System.out.println("[MatriculaController] -> El String se convirtió exitosamente al Enum: " + etapaEnum.name());
        } catch (IllegalArgumentException e) {
            System.out.println("[MatriculaController] -> ¡¡¡ ERROR DE CONVERSIÓN !!! El valor '" + etapaStr + "' no es un miembro válido del Enum EtapaFormativaTema.");
            // Devolvemos un error claro al frontend
            return ResponseEntity.badRequest().body(Map.of("error", "El valor de 'etapa' (" + etapaStr + ") no es válido."));
        }
        // ------------------------------------

        try {
            System.out.println("[MatriculaController] -> Los datos son válidos. Llamando a matriculaService.matricularAlumnosDesdeExcel()...");
            
            // --- 3. Pasamos el Enum ya convertido al servicio ---
            Map<String, Object> resultado = matriculaService.matricularAlumnosDesdeExcel(file, etapaEnum);
            
            System.out.println("[MatriculaController] -> El servicio finalizó correctamente.");
            System.out.println("[MatriculaController] -> Resultado del servicio: " + resultado);
            System.out.println("[MatriculaController] -> Devolviendo respuesta OK (200).");
            
            return ResponseEntity.ok(resultado);
            
        } catch (Exception e) {
            System.out.println("[MatriculaController] -> ¡¡¡ ERROR !!! Ocurrió una excepción en el servicio al procesar la matrícula.");
            System.out.println("[MatriculaController] -> Mensaje de la excepción: " + e.getMessage());
            e.printStackTrace();
            
            System.out.println("[MatriculaController] -> Devolviendo Internal Server Error (500).");
            return ResponseEntity.status(500).body(Map.of("error", "Ocurrió un error al procesar el archivo: " + e.getMessage()));
        }
    }
}