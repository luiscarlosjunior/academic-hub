package exercicio;

import streaming.Conexao;
import streaming.StreamingExercicioDao;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.List;
import java.util.Locale;

/**
 * Teste automático do exercício de streaming. Rode esta classe depois de cada método implementado.
 * Cada linha diz OK ou FALHOU; no fim, o total de acertos.
 * Usa um banco em memória: nada é gravado em disco.
 * Os testes são feitos em sequência: um teste pode depender do resultado do anterior.
 */
public class ExercicioTeste {

    private static final long ANA = 1;      // premium, dona da playlist Treino
    private static final long BRUNO = 2;    // gratuito, dono da playlist Estudo
    private static final long TREINO = 1;
    private static final long ESTUDO = 2;

    private static int passou = 0;
    private static int total = 0;

    // ids gerados pelos próprios métodos do aluno, guardados entre os testes
    private static long carla;
    private static long foco;

    public static void main(String[] args) throws Exception {
        Locale.setDefault(Locale.ROOT);
        try (Connection con = Conexao.abrir(":memory:")) {
            Conexao.criarTabelas(con);
            prepararDados(con);
            StreamingExercicioDao dao = new StreamingExercicioDao(con);

            verifica("inserirUsuario devolve um id novo para a Carla",
                    () -> {
                        carla = dao.inserirUsuario("Carla", "carla@exemplo.com", "gratuito");
                        return carla > 0;
                    });

            verifica("criarPlaylist cria 'Foco' para a Carla",
                    () -> {
                        foco = dao.criarPlaylist("Foco", carla);
                        return foco > 0;
                    });

            verifica("curtir devolve true, e Treino passa a ter 1 curtida",
                    () -> dao.curtir(BRUNO, TREINO, "2026-03-01") && dao.contarCurtidas(TREINO) == 1);

            verifica("Carla também curte Treino: a contagem vai a 2",
                    () -> dao.curtir(carla, TREINO, "2026-03-02") && dao.contarCurtidas(TREINO) == 2);

            verifica("playlistsCurtidas(Bruno) traz só 'Treino', com o dono 'Ana' (INNER JOIN de três tabelas)",
                    () -> {
                        List<String> linhas = dao.playlistsCurtidas(BRUNO);
                        return linhas.size() == 1
                                && linhas.get(0).contains("Treino")
                                && linhas.get(0).contains("Ana");
                    });

            verifica("renomearPlaylist muda o nome; um id inexistente devolve false",
                    () -> dao.renomearPlaylist(foco, "Foco intenso") && !dao.renomearPlaylist(999, "Qualquer"));

            verifica("descurtir remove a curtida; repetir devolve false; Treino volta a 1 curtida",
                    () -> dao.descurtir(carla, TREINO)
                            && !dao.descurtir(carla, TREINO)
                            && dao.contarCurtidas(TREINO) == 1);

            verifica("removerUsuario(Ana) apaga as playlists dela e as curtidas (ON DELETE CASCADE)",
                    () -> dao.removerUsuario(ANA)
                            && dao.contarCurtidas(TREINO) == 0
                            && contar(con, "SELECT COUNT(*) FROM playlist WHERE usuario_id = " + ANA) == 0);
        }
        System.out.println("\n" + passou + " de " + total + " testes passaram.");
    }

    /** Dados iniciais feitos com SQL direto, para o teste não depender dos métodos do aluno. */
    private static void prepararDados(Connection con) throws Exception {
        try (Statement st = con.createStatement()) {
            st.executeUpdate("INSERT INTO usuario (id, nome, email, plano) VALUES "
                    + "(1, 'Ana', 'ana@exemplo.com', 'premium'), "
                    + "(2, 'Bruno', 'bruno@exemplo.com', 'gratuito')");
            st.executeUpdate("INSERT INTO playlist (id, nome, usuario_id) VALUES "
                    + "(1, 'Treino', 1), (2, 'Estudo', 2)");
        }
    }

    private static int contar(Connection con, String sql) throws Exception {
        try (PreparedStatement ps = con.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            rs.next();
            return rs.getInt(1);
        }
    }

    private interface Checagem {
        boolean executa() throws Exception;
    }

    private static void verifica(String descricao, Checagem checagem) {
        total++;
        boolean ok;
        try {
            ok = checagem.executa();
        } catch (Exception e) {
            ok = false;
            descricao += " (erro: " + e.getClass().getSimpleName() + ": " + e.getMessage() + ")";
        }
        if (ok) passou++;
        System.out.println((ok ? "OK      " : "FALHOU ") + descricao);
    }
}
