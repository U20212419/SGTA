package pucp.edu.pe.sgta.model;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "perfil_privacidad")
@Data // Lombok: genera getters, setters, toString, equals, hashCode
@NoArgsConstructor // Lombok: genera un constructor sin argumentos
@AllArgsConstructor // Lombok: genera un constructor con todos los argumentos
public class PerfilPrivacidad {

    @Id
    @Column(name = "usuario_id")
    private Integer usuarioId;

    @Column(name = "mostrar_experiencia", nullable = false)
    private boolean mostrarExperiencia = true; // Valor por defecto en Java

    @Column(name = "mostrar_enlaces", nullable = false)
    private boolean mostrarEnlaces = true;

    @Column(name = "mostrar_orcid", nullable = false)
    private boolean mostrarOrcid = true;

    @Column(name = "mostrar_email", nullable = false)
    private boolean mostrarEmail = true;

    @Column(name = "mostrar_estadisticas", nullable = false)
    private boolean mostrarEstadisticas = true;
    
    // Constructor solo con el ID, útil para crear nuevas instancias
    public PerfilPrivacidad(Integer usuarioId) {
        this.usuarioId = usuarioId;
        // Los demás campos se inicializan a 'true' por defecto
    }
}