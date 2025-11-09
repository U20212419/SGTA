package pucp.edu.pe.sgta.dto;

public class EntregablePonderacionDto {
    private Integer id;
    private Integer rolId;
    private String rolNombre;
    private Integer prioridad;
    private Double peso;

    public EntregablePonderacionDto() {}

    public EntregablePonderacionDto(Integer id, Integer rolId, String rolNombre, Integer prioridad, Double peso) {
        this.id = id;
        this.rolId = rolId;
        this.rolNombre = rolNombre;
        this.prioridad = prioridad;
        this.peso = peso;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Integer getRolId() {
        return rolId;
    }

    public void setRolId(Integer rolId) {
        this.rolId = rolId;
    }

    public String getRolNombre() {
        return rolNombre;
    }

    public void setRolNombre(String rolNombre) {
        this.rolNombre = rolNombre;
    }

    public Integer getPrioridad() {
        return prioridad;
    }

    public void setPrioridad(Integer prioridad) {
        this.prioridad = prioridad;
    }

    public Double getPeso() {
        return peso;
    }

    public void setPeso(Double peso) {
        this.peso = peso;
    }
}