package com.livraria.api.config;

import com.livraria.api.model.Autor;
import com.livraria.api.model.Livro;
import com.livraria.api.repository.AutorRepository;
import com.livraria.api.repository.LivroRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Popula o banco H2 (em memoria) com autores e livros de exemplo ao iniciar.
 */
@Configuration
public class DataLoader {

    @Bean
    CommandLineRunner carregarDados(AutorRepository autores, LivroRepository livros) {
        return args -> {
            if (autores.count() > 0) {
                return;
            }
            Autor machado = autores.save(new Autor("Machado de Assis"));
            Autor clarice = autores.save(new Autor("Clarice Lispector"));
            autores.save(new Autor("Graciliano Ramos"));

            livros.save(novoLivro("Dom Casmurro", 1899, machado));
            livros.save(novoLivro("Memórias Póstumas de Brás Cubas", 1881, machado));
            livros.save(novoLivro("A Hora da Estrela", 1977, clarice));
        };
    }

    private Livro novoLivro(String titulo, int ano, Autor autor) {
        Livro livro = new Livro();
        livro.setTitulo(titulo);
        livro.setAnoPublicacao(ano);
        livro.setAutor(autor);
        return livro;
    }
}
