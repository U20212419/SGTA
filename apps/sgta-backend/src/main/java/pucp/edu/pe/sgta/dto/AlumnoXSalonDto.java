package pucp.edu.pe.sgta.dto;

public class AlumnoXSalonDto {
    private Integer id;
    private Integer alumnoId;
    private String codigoPucp;
    private String nombres;
    private String apellidos;
    private Integer salonAsignado;
    private String profesorNombres;
    private String profesorApellidos;
    private String profesorCorreoElectronico;

    // Constructor vacío
    public AlumnoXSalonDto() {
    }

    // Getters y Setters
    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Integer getAlumnoId() {
        return alumnoId;
    }

    public void setAlumnoId(Integer alumnoId) {
        this.alumnoId = alumnoId;
    }

    public String getCodigoPucp() {
        return codigoPucp;
    }

    public void setCodigoPucp(String codigoPucp) {
        this.codigoPucp = codigoPucp;
    }

    public String getNombres() {
        return nombres;
    }

    public void setNombres(String nombres) {
        this.nombres = nombres;
    }

    public String getApellidos() {
        return apellidos;
    }

    public void setApellidos(String apellidos) {
        this.apellidos = apellidos;
    }

    public Integer getSalonAsignado() {
        return salonAsignado;
    }

    public void setSalonAsignado(Integer salonAsignado) {
        this.salonAsignado = salonAsignado;
    }

    public String getProfesorNombres() {
        return profesorNombres;
    }

    public void setProfesorNombres(String profesorNombres) {
        this.profesorNombres = profesorNombres;
    }

    public String getProfesorApellidos() {
        return profesorApellidos;
    }

    public void setProfesorApellidos(String profesorApellidos) {
        this.profesorApellidos = profesorApellidos;
    }

    public String getProfesorCorreoElectronico() {
        return profesorCorreoElectronico;
    }

    public void setProfesorCorreoElectronico(String profesorCorreoElectronico) {
        this.profesorCorreoElectronico = profesorCorreoElectronico;
    }
}
