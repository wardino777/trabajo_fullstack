package duoc.ecommerce.service;

import duoc.ecommerce.exception.RecursoNoEncontradoException;
import duoc.ecommerce.model.Categoria;
import duoc.ecommerce.repository.CategoriaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;

    public List<Categoria> listar() {
        return categoriaRepository.findAll();
    }

    public Categoria crear(Categoria cat) {
        if (categoriaRepository.existsByNombreIgnoreCase(cat.getNombre())) {
            throw new IllegalArgumentException("La categoría ya existe");
        }
        if (cat.getActiva() == null) cat.setActiva(true);
        return categoriaRepository.save(cat);
    }

    public Categoria actualizar(Long id, Categoria datos) {
        Categoria cat = categoriaRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Categoría no encontrada"));
        cat.setNombre(datos.getNombre());
        cat.setDescripcion(datos.getDescripcion());
        cat.setIcono(datos.getIcono());
        cat.setActiva(datos.getActiva());
        return categoriaRepository.save(cat);
    }

    public void eliminar(Long id) {
        categoriaRepository.deleteById(id);
    }
}