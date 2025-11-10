package pucp.edu.pe.sgta.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(
    name = "entregable_ponderacion",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uq_entregable_ponderacion_entregable_rol_prioridad",
            columnNames = {"entregable_id", "rol_id", "prioridad"}
        )
    }
)
public class EntregablePonderacion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "entregable_ponderacion_id")
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "entregable_id", nullable = false, foreignKey = @ForeignKey(name = "fk_entregable_ponderacion_entregable"))
    private Entregable entregable;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "rol_id", nullable = false, foreignKey = @ForeignKey(name = "fk_entregable_ponderacion_rol"))
    private Rol rol;

    @Column(name = "prioridad", nullable = false)
    private Integer prioridad = 0;

    @Column(name = "peso", nullable = false, precision = 5, scale = 4)
    private BigDecimal peso;

    @Column(name = "fecha_creacion", nullable = false, insertable = false, columnDefinition = "TIMESTAMP WITH TIME ZONE")
    private OffsetDateTime fechaCreacion;

    @Column(name = "fecha_modificacion", insertable = false, columnDefinition = "TIMESTAMP WITH TIME ZONE")
    private OffsetDateTime fechaModificacion;
}