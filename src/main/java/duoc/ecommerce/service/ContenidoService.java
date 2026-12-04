package duoc.ecommerce.service;

import duoc.ecommerce.exception.RecursoNoEncontradoException;
import duoc.ecommerce.model.BlogPost;
import duoc.ecommerce.model.MensajeContacto;
import duoc.ecommerce.repository.BlogPostRepository;
import duoc.ecommerce.repository.MensajeContactoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ContenidoService {

    private final BlogPostRepository blogRepository;
    private final MensajeContactoRepository contactoRepository;

    public List<BlogPost> listarBlogs() {
        return blogRepository.findAll();
    }

    public BlogPost obtenerBlog(Long id) {
        return blogRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Artículo de blog no encontrado"));
    }

    public MensajeContacto guardarContacto(MensajeContacto msg) {
        msg.setFechaEnvio(LocalDateTime.now());
        msg.setLeido(false);
        return contactoRepository.save(msg);
    }

    public List<MensajeContacto> listarMensajes() {
        return contactoRepository.findAll();
    }
}