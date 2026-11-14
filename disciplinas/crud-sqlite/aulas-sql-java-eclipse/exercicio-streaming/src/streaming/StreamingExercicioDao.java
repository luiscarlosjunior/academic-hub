package streaming;

import java.sql.Connection;
import java.sql.SQLException;
import java.util.List;

/**
 * DAO do exercício de streaming. Implemente os oito métodos.
 *
 * Regras:
 *  - todo valor vindo de fora entra por ? em um PreparedStatement, nunca por concatenação;
 *  - leituras que juntam tabelas devem usar INNER JOIN;
 *  - o teste automático é o critério de pronto: rode src/exercicio/ExercicioTeste.java.
 *
 * Os métodos abaixo começam com UnsupportedOperationException. Apague essa linha e escreva o código.
 */
public class StreamingExercicioDao {

    private final Connection con;

    public StreamingExercicioDao(Connection con) {
        this.con = con;
    }

    /** INSERT em usuario. Devolve o id gerado. */
    public long inserirUsuario(String nome, String email, String plano) throws SQLException {
        throw new UnsupportedOperationException("TODO: inserirUsuario");
    }

    /** INSERT em playlist. Devolve o id gerado. */
    public long criarPlaylist(String nome, long usuarioId) throws SQLException {
        throw new UnsupportedOperationException("TODO: criarPlaylist");
    }

    /** INSERT em curtida. Devolve true se a curtida foi gravada. */
    public boolean curtir(long usuarioId, long playlistId, String data) throws SQLException {
        throw new UnsupportedOperationException("TODO: curtir");
    }

    /** SELECT COUNT em curtida, filtrado pela playlist. */
    public int contarCurtidas(long playlistId) throws SQLException {
        throw new UnsupportedOperationException("TODO: contarCurtidas");
    }

    /**
     * INNER JOIN de três tabelas: curtida, playlist e usuario.
     * Devolve, para cada playlist curtida pelo usuário, o texto "NOME (dono: NOME_DO_DONO)".
     * A lista vem ordenada pelo nome da playlist.
     */
    public List<String> playlistsCurtidas(long usuarioId) throws SQLException {
        throw new UnsupportedOperationException("TODO: playlistsCurtidas");
    }

    /** UPDATE em playlist. Devolve true se a playlist existia. */
    public boolean renomearPlaylist(long playlistId, String novoNome) throws SQLException {
        throw new UnsupportedOperationException("TODO: renomearPlaylist");
    }

    /** DELETE em curtida, pela chave composta. Devolve true se a curtida existia. */
    public boolean descurtir(long usuarioId, long playlistId) throws SQLException {
        throw new UnsupportedOperationException("TODO: descurtir");
    }

    /**
     * DELETE em usuario. As playlists e as curtidas dele saem junto (ON DELETE CASCADE).
     * Devolve true se o usuário existia.
     */
    public boolean removerUsuario(long usuarioId) throws SQLException {
        throw new UnsupportedOperationException("TODO: removerUsuario");
    }
}
