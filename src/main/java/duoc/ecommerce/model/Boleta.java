package duoc.ecommerce.model;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "BOLETA")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Boleta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String numeroBoleta;

    private LocalDateTime fecha;
    private String nombre;
    private String apellidos;
    private String correo;
    private String calle;
    private String departamento;
    private String region;
    private String comuna;
    private String indicaciones;
    private Integer subtotal;
    private Integer total;
    private String estado; // "PAGADO" o "RECHAZADO"

    @OneToMany(mappedBy = "boleta", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<DetalleBoleta> items = new ArrayList<>();
}