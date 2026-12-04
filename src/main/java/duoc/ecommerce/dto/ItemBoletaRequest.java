package duoc.ecommerce.dto;

import lombok.Data;

@Data
public class ItemBoletaRequest {
    private Long productoId;
    private Long ofertaComboId;
    private Boolean esOferta;
    private String nombreProducto;
    private Integer precioUnitario;
    private Integer cantidad;
}