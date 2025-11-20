package pucp.edu.pe.sgta.service.inter;

import pucp.edu.pe.sgta.dto.ExcelExportConfigDto;
import pucp.edu.pe.sgta.dto.GeneralReportRequestDto;
import java.io.ByteArrayOutputStream;

/**
 * Interfaz para el servicio de exportación de Excel
 */
public interface IExcelExportService {

    /**
     * Genera un archivo Excel con datos y gráficos embebidos
     *
     * @param config Configuración de la exportación
     * @return ByteArrayOutputStream con el contenido del archivo Excel
     * @throws Exception Si ocurre un error durante la generación
     */
    ByteArrayOutputStream generateExcelWithCharts(ExcelExportConfigDto config, String cognitoSub, String ciclo) throws Exception;

    /**
     * Genera un archivo Excel solo con datos tabulares
     *
     * @param config Configuración de la exportación
     * @return ByteArrayOutputStream con el contenido del archivo Excel
     * @throws Exception Si ocurre un error durante la generación
     */
    ByteArrayOutputStream generateExcelWithTables(ExcelExportConfigDto config, String cognitoSub, String ciclo) throws Exception;

    /**
     * Genera un archivo Excel con el Reporte General del Sistema
     * Incluye 3 hojas por cada ciclo seleccionado:
     * - Hoja 1: Información General del Ciclo
     * - Hoja 2: Temas y Tesistas
     * - Hoja 3: Asesores y Carga Académica
     *
     * @param request Configuración con lista de ciclos
     * @param cognitoSub ID del coordinador
     * @return ByteArrayOutputStream con el contenido del archivo Excel
     * @throws Exception Si ocurre un error durante la generación
     */
    ByteArrayOutputStream generateGeneralReport(GeneralReportRequestDto request, String cognitoSub) throws Exception;
} 