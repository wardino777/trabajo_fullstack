package duoc.ecommerce;

import duoc.ecommerce.dto.BoletaRequest;
import duoc.ecommerce.dto.ItemBoletaRequest;
import duoc.ecommerce.exception.StockInsuficienteException;
import duoc.ecommerce.model.Boleta;
import duoc.ecommerce.model.Producto;
import duoc.ecommerce.repository.BoletaRepository;
import duoc.ecommerce.repository.MensajeContactoRepository;
import duoc.ecommerce.repository.ProductoRepository;
import duoc.ecommerce.repository.UsuarioRepository;
import duoc.ecommerce.service.BoletaService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BoletaServiceTest {

    @Mock private BoletaRepository boletaRepository;
    @Mock private ProductoRepository productoRepository;
    @Mock private UsuarioRepository usuarioRepository;
    @Mock private MensajeContactoRepository contactoRepository;

    @InjectMocks
    private BoletaService boletaService;

    @Test
    void procesarCompra_CalculaTotalYDescuentaStockCorrectamente() {
        Producto manzana = Producto.builder()
                .id(1L)
                .name("Manzana")
                .price(1200)
                .category("Frutas")
                .stock(10)
                .stocked(true)
                .build();

        when(productoRepository.findById(1L)).thenReturn(Optional.of(manzana));
        when(boletaRepository.save(any(Boleta.class))).thenAnswer(inv -> inv.getArgument(0));

        ItemBoletaRequest item = new ItemBoletaRequest();
        item.setProductoId(1L);
        item.setNombreProducto("Manzana");
        item.setPrecioUnitario(1200);
        item.setCantidad(3);

        BoletaRequest req = new BoletaRequest();
        req.setNombre("Benyamin");
        req.setCorreo("benyamin@duocuc.cl");
        req.setItems(List.of(item));

        Boleta resultado = boletaService.procesarCompra(req);

        assertEquals(3600, resultado.getTotal());
        assertEquals(7, manzana.getStock());
        verify(productoRepository, times(1)).save(manzana);
    }

    @Test
    void procesarCompra_LanzaExcepcionCuandoStockEsInsuficiente() {
        Producto salmon = Producto.builder()
                .id(20L)
                .name("Filete de Salmón")
                .price(11990)
                .category("Carnes")
                .stock(2)
                .stocked(true)
                .build();

        when(productoRepository.findById(20L)).thenReturn(Optional.of(salmon));

        ItemBoletaRequest item = new ItemBoletaRequest();
        item.setProductoId(20L);
        item.setNombreProducto("Filete de Salmón");
        item.setPrecioUnitario(11990);
        item.setCantidad(5);

        BoletaRequest req = new BoletaRequest();
        req.setItems(List.of(item));

        assertThrows(StockInsuficienteException.class, () -> boletaService.procesarCompra(req));
        verify(boletaRepository, never()).save(any());
    }
}