package sample.auth;

import javax.naming.InitialContext;
import javax.naming.NamingException;
import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Optional;

/**
 * users テーブルへのアクセス（Galaxy_bbs の UserDAO から登録・ログインに必要な部分だけ抜粋）。
 * 元コードと違い、SQLException は握りつぶさずに呼び出し元へ投げる。
 * DataSource は JNDI（java:comp/env/jdbc/GalaxyBBS）から取得する。
 */
public class UserRepository {

    private static final String JNDI_NAME = "java:comp/env/jdbc/GalaxyBBS";

    private Connection getConnection() throws SQLException {
        try {
            DataSource ds = (DataSource) new InitialContext().lookup(JNDI_NAME);
            return ds.getConnection();
        } catch (NamingException e) {
            throw new SQLException("DataSource not found: " + JNDI_NAME, e);
        }
    }

    /** メールアドレスで検索（大文字小文字と前後の空白は無視） */
    public Optional<User> findByEmail(String email) throws SQLException {
        String sql = "SELECT id, username, password, email FROM users "
                   + "WHERE LOWER(TRIM(email)) = LOWER(TRIM(?))";
        return findOne(sql, email);
    }

    /** ユーザー名で検索 */
    public Optional<User> findByUsername(String username) throws SQLException {
        String sql = "SELECT id, username, password, email FROM users WHERE username = ?";
        return findOne(sql, username);
    }

    /** ユーザーを追加し、採番された id を User にセットする */
    public void insert(User user) throws SQLException {
        String sql = "INSERT INTO users (username, password, email) VALUES (?, ?, ?)";
        try (Connection conn = getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, new String[] {"ID"})) {
            ps.setString(1, user.getUsername());
            ps.setString(2, user.getPasswordHash());
            ps.setString(3, user.getEmail());
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) user.setId(keys.getInt(1));
            }
        }
    }

    private Optional<User> findOne(String sql, String param) throws SQLException {
        try (Connection conn = getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, param);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) return Optional.empty();
                User u = new User();
                u.setId(rs.getInt("id"));
                u.setUsername(rs.getString("username"));
                u.setPasswordHash(rs.getString("password"));
                u.setEmail(rs.getString("email"));
                return Optional.of(u);
            }
        }
    }
}
