package duoc.ecommerce.dto;

import lombok.Data;
import java.util.List;

@Data
public class BoletaRequest {
    private String nombre;
    private String apellidos;
    private String correo;
    private String calle;
    private String departamento;
    private String region;
    private String comuna;
    private String indicaciones;
    private Integer total;
    private String estado;
    private List<ItemBoletaRequest> items;
}