package duoc.ecommerce.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "blogs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BlogPost {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String titulo;
    private String resumen;

    @Column(length = 2000)
    private String contenido;

    private String autor;
    private LocalDate fechaPublicacion;
    private String imagen;
}