package duoc.ecommerce.config;

import duoc.ecommerce.dto.BoletaRequest;
import duoc.ecommerce.dto.ItemBoletaRequest;
import duoc.ecommerce.model.*;
import duoc.ecommerce.repository.*;
import duoc.ecommerce.service.BoletaService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;
    private final BoletaRepository boletaRepository;
    private final OfertaComboRepository ofertaComboRepository;
    private final BoletaService boletaService;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) {
        if (categoriaRepository.count() == 0) {
            categoriaRepository.saveAll(List.of(
                    new Categoria(null, "Frutas", "Frutas frescas de temporada", "🍎", true),
                    new Categoria(null, "Vegetales", "Verduras y hortalizas seleccionadas", "🥬", true),
                    new Categoria(null, "Carnes", "Cortes frescos de vacuno, ave, cerdo y pescados", "🥩", true),
                    new Categoria(null, "Lacteos", "Leches, quesos, yogures y mantequillas", "🧀", true)
            ));
        }

        if (productoRepository.count() == 0) {
            productoRepository.saveAll(List.of(
                    // Frutas (IDs 1..8)
                    new Producto(null, "Manzana", 1200, 990, true, "Frutas", true, 30, 10, "A.jpg", "Manzana roja dulce y crujiente, ideal para colaciones."),
                    new Producto(null, "Dragonfruit", 2500, null, false, "Frutas", true, 8, 10, "Dr.jpg", "Fruta del dragón fresca, rica en antioxidantes y vitamina C."),
                    new Producto(null, "Passionfruit", 1800, null, false, "Frutas", true, 20, 10, "PA.jpg", "Maracuyá fresco, perfecto para jugos y postres ácidos."),
                    new Producto(null, "Plátano", 1000, 850, true, "Frutas", true, 40, 10, "Ba.jpg", "Plátanos maduros y llenos de potasio para tu día a día."),
                    new Producto(null, "Fresa", 2200, null, false, "Frutas", true, 15, 10, "F.jpg", "Fresas dulces de temporada, seleccionadas a mano."),
                    new Producto(null, "Naranja", 1500, null, false, "Frutas", true, 35, 10, "N.jpg", "Naranjas jugosas, ideales para exprimir en el desayuno."),
                    new Producto(null, "Piña", 3000, 2490, true, "Frutas", true, 6, 10, "P.jpg", "Piña tropical entera, muy dulce y refrescante."),
                    new Producto(null, "Sandía", 4500, null, false, "Frutas", true, 12, 10, "S.jpg", "Sandía de gran tamaño, pura hidratación para la familia."),

                    // Vegetales (IDs 9..15)
                    new Producto(null, "Espinaca", 1200, null, false, "Vegetales", true, 18, 10, "espinaca.jpg", "Hojas de espinaca fresca, ideales para ensaladas o guisos."),
                    new Producto(null, "Zapallo", 2000, null, false, "Vegetales", true, 25, 10, "zapallo.jpg", "Trozos de zapallo camote, perfectos para sopas y puré."),
                    new Producto(null, "Arvejas", 1500, 1200, true, "Vegetales", true, 22, 10, "peas.jpg", "Arvejas verdes desgranadas, muy tiernas y sabrosas."),
                    new Producto(null, "Zanahoria", 1000, null, false, "Vegetales", true, 50, 10, "zanahoria.jpg", "Zanahorias crujientes, ricas en betacaroteno."),
                    new Producto(null, "Broccoli", 1800, null, false, "Vegetales", true, 7, 10, "brocoli.jpg", "Brócoli verde y firme, excelente fuente de fibra."),
                    new Producto(null, "Tomate", 1500, null, false, "Vegetales", true, 45, 10, "tomate.jpg", "Tomates de primera selección, ideales para pebre o ensalada."),
                    new Producto(null, "Lechuga", 1000, null, false, "Vegetales", true, 30, 10, "lechuga.jpg", "Lechuga escarola fresca y crujiente, directa del huerto."),

                    // Carnes (IDs 16..20)
                    new Producto(null, "Lomo Vetado (Vacuno)", 9990, 8490, true, "Carnes", true, 14, 10, "Lo.jpg", "Corte premium de vacuno, ideal para la parrilla o al horno."),
                    new Producto(null, "Pechuga de Pollo", 4990, null, false, "Carnes", true, 25, 10, "PO.jpg", "Pechuga deshuesada sin piel, carne blanca y magra."),
                    new Producto(null, "Costillar de Cerdo", 6500, null, false, "Carnes", true, 16, 10, "C.jpg", "Costillar con excelente proporción de carne y grasa."),
                    new Producto(null, "Carne Molida 10%", 5490, null, false, "Carnes", true, 20, 10, "MO.jpg", "Carne molida baja en grasa, perfecta para salsas y empanadas."),
                    new Producto(null, "Filete de Salmón", 11990, 9990, true, "Carnes", true, 5, 10, "sa.jpg", "Porción de salmón fresco, rico en Omega-3."),

                    // Lácteos (IDs 21..25)
                    new Producto(null, "Leche Entera 1L", 1190, null, false, "Lacteos", true, 60, 10, "leche_entera_1l.jpg", "Leche entera de vaca, fortificada con vitaminas A y D."),
                    new Producto(null, "Queso Gauda 500g", 4500, 3990, true, "Lacteos", true, 19, 10, "queso_gauda_500.jpg", "Queso gauda laminado, excelente para derretir."),
                    new Producto(null, "Yogurt Batido 1L", 1800, null, false, "Lacteos", true, 35, 10, "yogurt_batido_1l.jpg", "Yogurt sabor Batido, ideal para el desayuno."),
                    new Producto(null, "Mantequilla 250g", 2200, null, false, "Lacteos", true, 28, 10, "mantequilla_250g.jpg", "Mantequilla con sal de textura suave y cremosa."),
                    new Producto(null, "Queso Crema", 3200, null, false, "Lacteos", true, 22, 10, "queso_crema.jpg", "Queso crema tradicional, perfecto para untar o repostería.")
            ));
        }

        if (usuarioRepository.count() == 0) {
            usuarioRepository.saveAll(List.of(
                    Usuario.builder()
                            .nombre("Admin")
                            .apellidos("Principal")
                            .email("admin@duocuc.cl")
                            .password(passwordEncoder.encode("admin123"))
                            .telefono("+56 9 1111 1111")
                            .direccion("Av. Siempre Viva 123")
                            .comuna("Santiago")
                            .region("Metropolitana")
                            .rol("ADMIN")
                            .activo(true)
                            .fechaRegistro(LocalDateTime.now())
                            .build(),
                    Usuario.builder()
                            .nombre("Vendedor")
                            .apellidos("Tienda")
                            .email("vendedor@duocuc.cl")
                            .password(passwordEncoder.encode("vendedor123"))
                            .telefono("+56 9 2222 2222")
                            .direccion("Calle Comercio 456")
                            .comuna("Maipú")
                            .region("Metropolitana")
                            .rol("VENDEDOR")
                            .activo(true)
                            .fechaRegistro(LocalDateTime.now())
                            .build(),
                    Usuario.builder()
                            .nombre("Juan")
                            .apellidos("Pérez")
                            .email("juan.perez@gmail.com")
                            .password(passwordEncoder.encode("cliente123"))
                            .telefono("+56 9 3333 3333")
                            .direccion("Los Aromos 789")
                            .comuna("Providencia")
                            .region("Metropolitana")
                            .rol("CLIENTE")
                            .activo(true)
                            .fechaRegistro(LocalDateTime.now())
                            .build(),
                    Usuario.builder()
                            .nombre("María")
                            .apellidos("González")
                            .email("maria.g@gmail.com")
                            .password(passwordEncoder.encode("cliente123"))
                            .telefono("+56 9 4444 4444")
                            .direccion("San Martín 321")
                            .comuna("Las Condes")
                            .region("Metropolitana")
                            .rol("CLIENTE")
                            .activo(true)
                            .fechaRegistro(LocalDateTime.now())
                            .build()
            ));
        }

        if (boletaRepository.count() == 0) {
            BoletaRequest demo = new BoletaRequest();
            demo.setNombre("Juan");
            demo.setApellidos("Pérez");
            demo.setCorreo("juan.perez@gmail.com");
            demo.setCalle("Los Aromos 789");
            demo.setDepartamento("Depto 402");
            demo.setRegion("Metropolitana");
            demo.setComuna("Providencia");
            demo.setIndicaciones("Dejar en conserjería");
            demo.setEstado("PAGADO");

            ItemBoletaRequest item1 = new ItemBoletaRequest();
            item1.setProductoId(1L);
            item1.setNombreProducto("Manzana");
            item1.setPrecioUnitario(1200);
            item1.setCantidad(3);

            ItemBoletaRequest item2 = new ItemBoletaRequest();
            item2.setProductoId(16L);
            item2.setNombreProducto("Lomo Vetado (Vacuno)");
            item2.setPrecioUnitario(9990);
            item2.setCantidad(1);

            demo.setItems(List.of(item1, item2));
            boletaService.procesarCompra(demo);
        }

        if (ofertaComboRepository.count() == 0) {
            OfertaCombo combo1 = OfertaCombo.builder()
                    .titulo("1kg de Manzana + 1 Piña")
                    .descripcion("Pack frutal fresco ideal para jugos y colaciones de la semana.")
                    .precioCombo(3200)
                    .precioNormalTotal(4200)
                    .imagen("P.jpg")
                    .activa(true)
                    .build();
            combo1.getItems().add(ItemOfertaCombo.builder()
                    .productoId(1L).nombreProducto("Manzana").cantidad(1).ofertaCombo(combo1).build());
            combo1.getItems().add(ItemOfertaCombo.builder()
                    .productoId(7L).nombreProducto("Piña").cantidad(1).ofertaCombo(combo1).build());

            OfertaCombo combo2 = OfertaCombo.builder()
                    .titulo("2kg de Manzana Roja")
                    .descripcion("Lleva 2 kilos de manzana crujiente a precio especial.")
                    .precioCombo(1990)
                    .precioNormalTotal(2400)
                    .imagen("A.jpg")
                    .activa(true)
                    .build();
            combo2.getItems().add(ItemOfertaCombo.builder()
                    .productoId(1L).nombreProducto("Manzana").cantidad(2).ofertaCombo(combo2).build());

            ofertaComboRepository.saveAll(List.of(combo1, combo2));
        }

        sincronizarSecuencias();
    }

    private void sincronizarSecuencias() {
        List<String> tablas = List.of(
                "categorias",
                "productos",
                "usuarios",
                "boletas",
                "detalle_boletas",
                "mensajes_contacto",
                "ofertas_combo",
                "items_oferta_combo"
        );
        for (String tabla : tablas) {
            try {
                Long maxId = jdbcTemplate.queryForObject("SELECT COALESCE(MAX(id), 0) FROM " + tabla, Long.class);
                long siguiente = (maxId != null ? maxId : 0L) + 1L;
                jdbcTemplate.execute("ALTER TABLE " + tabla + " ALTER COLUMN id RESTART WITH " + siguiente);
            } catch (Exception ignored) {
            }
        }
    }
}