package duoc.ecommerce.model;

import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "ofertas_combo")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OfertaCombo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String titulo;

    private String descripcion;

    @Column(nullable = false)
    private Integer precioCombo;

    private Integer precioNormalTotal;

    private String imagen;

    @Column(nullable = false)
    @Builder.Default
    private Integer stockOferta = 10;

    @Builder.Default
    private Boolean activa = true;

    @OneToMany(mappedBy = "ofertaCombo", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @Builder.Default
    private List<ItemOfertaCombo> items = new ArrayList<>();
}