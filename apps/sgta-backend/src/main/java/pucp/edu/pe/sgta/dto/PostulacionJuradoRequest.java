package pucp.edu.pe.sgta.dto;

public class PostulacionJuradoRequest {
    private String comentario;
    private Integer userId;

    // Constructor vacío
    public PostulacionJuradoRequest() {
    }

    // Constructor con parámetros
    public PostulacionJuradoRequest(String comentario, Integer userId) {
        this.comentario = comentario;
        this.userId = userId;
    }

    // Getters y Setters
    public String getComentario() {
        return comentario;
    }

    public void setComentario(String comentario) {
        this.comentario = comentario;
    }

    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
    }

    @Override
    public String toString() {
        return "PostulacionJuradoRequest{" +
                "comentario='" + comentario + '\'' +
                ", userId=" + userId +
                '}';
    }
}
