package duoc.ecommerce.dto;

import lombok.Data;

@Data
public class ItemOrdenRequest {
    private Long productoId;
    private String nombreProducto;
    private Integer precioUnitario;
    private Integer cantidad;
}