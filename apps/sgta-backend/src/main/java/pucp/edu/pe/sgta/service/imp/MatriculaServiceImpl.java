package pucp.edu.pe.sgta.service.imp;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import pucp.edu.pe.sgta.model.Tema;
import pucp.edu.pe.sgta.model.Usuario;
import pucp.edu.pe.sgta.model.UsuarioXTema;
import pucp.edu.pe.sgta.repository.TemaRepository;
import pucp.edu.pe.sgta.repository.UsuarioRepository;
import pucp.edu.pe.sgta.repository.UsuarioXTemaRepository;
import pucp.edu.pe.sgta.service.inter.MatriculaService;
import pucp.edu.pe.sgta.util.EtapaFormativaTema;
import pucp.edu.pe.sgta.util.RolEnum;

import java.io.InputStream;
import java.util.*;

@Service
public class MatriculaServiceImpl implements MatriculaService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private TemaRepository temaRepository;

    @Autowired
    private UsuarioXTemaRepository usuarioXTemaRepository;

    @Override
    @Transactional
    public Map<String, Object> matricularAlumnosDesdeExcel(MultipartFile file, EtapaFormativaTema etapa) throws Exception {
        
        System.out.println("======================================================");
        System.out.println("INICIANDO PROCESO DE MATRÍCULA MASIVA");
        System.out.println("Etapa Formativa seleccionada para actualizar: " + etapa);
        System.out.println("======================================================");

        List<String> correosNoEncontrados = new ArrayList<>();
        int usuariosActualizados = 0;
        int filasProcesadas = 0;

        try (InputStream inputStream = file.getInputStream();
             Workbook workbook = new XSSFWorkbook(inputStream)) {

            Sheet sheet = workbook.getSheetAt(0);
            Iterator<Row> rowIterator = sheet.iterator();

            if (rowIterator.hasNext()) {
                rowIterator.next(); // Omitir cabecera
            }

            while (rowIterator.hasNext()) {
                Row currentRow = rowIterator.next();
                filasProcesadas++;
                System.out.println("------------------------------------------------------");
                System.out.println("Procesando Fila #" + (filasProcesadas + 1));

                Cell emailCell = currentRow.getCell(5, Row.MissingCellPolicy.RETURN_BLANK_AS_NULL);

                if (emailCell == null || emailCell.getCellType() == CellType.BLANK) {
                    continue;
                }

                String email = emailCell.getStringCellValue().trim();
                System.out.println("Correo leído del Excel: '" + email + "'");
                
                Optional<Usuario> usuarioOpt = usuarioRepository.findByCorreoElectronico(email);

                if (usuarioOpt.isPresent()) {
                    Usuario usuario = usuarioOpt.get();
                    System.out.println("¡Usuario ENCONTRADO! ID: " + usuario.getId() + ", Nombre: " + usuario.getNombres());

                    // --- INICIO DE LA LÓGICA MODIFICADA: ACTUALIZAR TEMA ---
                    
                    // a. Define el ID del rol Tesista
                    final int ROL_ID_TESISTA = 4;
                    
                    // b. Busca las asociaciones del usuario usando el ID del rol
                    //    Asegúrate de que el método en UsuarioXTemaRepository se llame `findByUsuario_IdAndRol_IdAndActivoTrue`
                    List<UsuarioXTema> asociaciones = usuarioXTemaRepository.findByUsuario_IdAndRol_IdAndActivoTrue(usuario.getId(), ROL_ID_TESISTA);
                    
                    if (asociaciones.isEmpty()) {
                        System.out.println("ADVERTENCIA: El usuario ID " + usuario.getId() + " no tiene un tema de tesis activo asociado como tesista (Rol ID 2). No se actualizará ninguna etapa de proyecto.");
                    } else {
                        // c. Iterar sobre los temas encontrados
                        for (UsuarioXTema asociacion : asociaciones) {
                            Optional<Tema> temaOpt = temaRepository.findById(asociacion.getTema().getId());
                            if (temaOpt.isPresent()) {
                                Tema tema = temaOpt.get();
                                System.out.println("   -> Tema encontrado: ID " + tema.getId() + ", Título: '" + tema.getTitulo() + "'");
                                System.out.println("   -> Etapa de Proyecto ANTES: " + tema.getEtapaProyecto());
                                
                                // d. Actualizar la etapa del proyecto del tema
                                tema.setEtapaProyecto(etapa);
                                temaRepository.save(tema); // Guardar el cambio en el tema
                                
                                System.out.println("   -> Etapa de Proyecto DESPUÉS: " + tema.getEtapaProyecto());
                            }
                        }
                    }
                    // --- FIN DE LA LÓGICA MODIFICADA ---

                    // e. Actualizar el estado de matrícula del usuario (lógica original)
                    System.out.println("   -> Estado de matrícula ANTES: " + usuario.getMatriculado());
                    usuario.setMatriculado(true);
                    usuarioRepository.save(usuario);
                    System.out.println("   -> Estado de matrícula DESPUÉS: " + usuario.getMatriculado());

                    usuariosActualizados++;
                    
                } else {
                    System.out.println("ADVERTENCIA: Usuario con correo '" + email + "' NO ENCONTRADO.");
                    correosNoEncontrados.add(email);
                }
            }
        } catch (Exception e) {
            System.out.println("!!! OCURRIÓ UNA EXCEPCIÓN DURANTE EL PROCESAMIENTO DEL EXCEL !!!");
            e.printStackTrace();
            throw e;
        }

        System.out.println("======================================================");
        System.out.println("PROCESO DE MATRÍCULA FINALIZADO");
        System.out.println("Total de alumnos actualizados: " + usuariosActualizados);
        System.out.println("Total de correos no encontrados: " + correosNoEncontrados.size());
        System.out.println("======================================================");

        Map<String, Object> resultado = new LinkedHashMap<>();
        resultado.put("mensaje", "Proceso de matrícula finalizado.");
        resultado.put("filasProcesadas", filasProcesadas);
        resultado.put("alumnosMatriculadosExitosamente", usuariosActualizados);
        resultado.put("correosNoEncontrados", correosNoEncontrados);
        
        return resultado;
    }
}