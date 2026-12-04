package duoc.ecommerce.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "productos")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private Integer price;

    private Integer precioOferta;
    private Boolean enOferta;

    @Column(nullable = false)
    private String category;

    @Column(nullable = false)
    private Boolean stocked;

    @Column(nullable = false)
    private Integer stock;

    @Column(nullable = false)
    private Integer stockCritico;

    @JsonProperty("image_name")
    private String imageName;

    @Column(length = 600)
    private String description;

    public boolean isCritico() {
        return stock != null && stockCritico != null && stock <= stockCritico;
    }
}