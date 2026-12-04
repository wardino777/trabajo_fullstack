package duoc.ecommerce.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("API E-commerce Fullstack II - Duoc UC")
                        .version("2.0.0")
                        .description("Backend RESTful completo para gestión de catálogo, carrito, checkout, boletas, reportes e inventario crítico.")
                        .contact(new Contact()
                                .name("Equipo: Benyamin Arcapio, Ignacio Álvarez, Alejandro Lazon")
                                .email("admin@duocuc.cl")));
    }
}