package streaming;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;

/**
 * Abre a conexão com o SQLite e cria as três tabelas do exercício.
 * Esta classe já está pronta: não precisa alterá-la.
 */
public final class Conexao {

    static {
        try {
            Class.forName("org.sqlite.JDBC");
        } catch (ClassNotFoundException e) {
            throw new IllegalStateException(
                "Driver sqlite-jdbc não encontrado. Adicione o JAR da pasta lib/ ao projeto.", e);
        }
    }

    private Conexao() {
    }

    /** Abre o arquivo indicado (ou cria, se não existir) e liga a verificação de chave estrangeira. */
    public static Connection abrir(String arquivo) throws SQLException {
        Connection con = DriverManager.getConnection("jdbc:sqlite:" + arquivo);
        try (Statement st = con.createStatement()) {
            st.execute("PRAGMA foreign_keys = ON");
        }
        return con;
    }

    /** Cria as tabelas se ainda não existirem. */
    public static void criarTabelas(Connection con) throws SQLException {
        try (Statement st = con.createStatement()) {
            st.execute("""
                CREATE TABLE IF NOT EXISTS usuario (
                    id    INTEGER PRIMARY KEY,
                    nome  TEXT NOT NULL,
                    email TEXT NOT NULL UNIQUE,
                    plano TEXT NOT NULL CHECK (plano IN ('gratuito', 'premium')))""");
            st.execute("""
                CREATE TABLE IF NOT EXISTS playlist (
                    id         INTEGER PRIMARY KEY,
                    nome       TEXT    NOT NULL,
                    usuario_id INTEGER NOT NULL REFERENCES usuario(id) ON DELETE CASCADE)""");
            st.execute("""
                CREATE TABLE IF NOT EXISTS curtida (
                    usuario_id  INTEGER NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
                    playlist_id INTEGER NOT NULL REFERENCES playlist(id) ON DELETE CASCADE,
                    data        TEXT    NOT NULL,
                    PRIMARY KEY (usuario_id, playlist_id))""");
        }
    }
}
