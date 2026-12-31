package streaming;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

/**
 * GABARITO do exercício de streaming. Não entregue aos alunos antes da atividade.
 * Para conferir: copie este arquivo para src/streaming/, substituindo o stub, e rode ExercicioTeste.
 */
public class StreamingExercicioDao {

    private final Connection con;

    public StreamingExercicioDao(Connection con) {
        this.con = con;
    }

    public long inserirUsuario(String nome, String email, String plano) throws SQLException {
        String sql = "INSERT INTO usuario (nome, email, plano) VALUES (?, ?, ?)";
        try (PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, nome);
            ps.setString(2, email);
            ps.setString(3, plano);
            ps.executeUpdate();
            try (ResultSet chaves = ps.getGeneratedKeys()) {
                chaves.next();
                return chaves.getLong(1);
            }
        }
    }

    public long criarPlaylist(String nome, long usuarioId) throws SQLException {
        String sql = "INSERT INTO playlist (nome, usuario_id) VALUES (?, ?)";
        try (PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, nome);
            ps.setLong(2, usuarioId);
            ps.executeUpdate();
            try (ResultSet chaves = ps.getGeneratedKeys()) {
                chaves.next();
                return chaves.getLong(1);
            }
        }
    }

    public boolean curtir(long usuarioId, long playlistId, String data) throws SQLException {
        String sql = "INSERT INTO curtida (usuario_id, playlist_id, data) VALUES (?, ?, ?)";
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setLong(1, usuarioId);
            ps.setLong(2, playlistId);
            ps.setString(3, data);
            return ps.executeUpdate() == 1;
        }
    }

    public int contarCurtidas(long playlistId) throws SQLException {
        String sql = "SELECT COUNT(*) FROM curtida WHERE playlist_id = ?";
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setLong(1, playlistId);
            try (ResultSet rs = ps.executeQuery()) {
                rs.next();
                return rs.getInt(1);
            }
        }
    }

    public List<String> playlistsCurtidas(long usuarioId) throws SQLException {
        String sql = """
            SELECT p.nome, u.nome AS dono
            FROM curtida c
            INNER JOIN playlist p ON p.id = c.playlist_id
            INNER JOIN usuario u  ON u.id = p.usuario_id
            WHERE c.usuario_id = ?
            ORDER BY p.nome""";
        List<String> linhas = new ArrayList<>();
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setLong(1, usuarioId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    linhas.add(rs.getString("nome") + " (dono: " + rs.getString("dono") + ")");
                }
            }
        }
        return linhas;
    }

    public boolean renomearPlaylist(long playlistId, String novoNome) throws SQLException {
        String sql = "UPDATE playlist SET nome = ? WHERE id = ?";
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, novoNome);
            ps.setLong(2, playlistId);
            return ps.executeUpdate() == 1;
        }
    }

    public boolean descurtir(long usuarioId, long playlistId) throws SQLException {
        String sql = "DELETE FROM curtida WHERE usuario_id = ? AND playlist_id = ?";
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setLong(1, usuarioId);
            ps.setLong(2, playlistId);
            return ps.executeUpdate() == 1;
        }
    }

    public boolean removerUsuario(long usuarioId) throws SQLException {
        String sql = "DELETE FROM usuario WHERE id = ?";
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setLong(1, usuarioId);
            return ps.executeUpdate() == 1;
        }
    }
}
