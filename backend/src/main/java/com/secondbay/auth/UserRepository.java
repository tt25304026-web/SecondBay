package com.secondbay.auth;

import javax.naming.InitialContext;
import javax.naming.NamingException;
import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Optional;

public class UserRepository {
    private static final String JNDI_NAME = "java:comp/env/jdbc/SecondBay";

    private Connection getConnection() throws SQLException {
        try {
            DataSource dataSource = (DataSource) new InitialContext().lookup(JNDI_NAME);
            return dataSource.getConnection();
        } catch (NamingException e) {
            throw new SQLException("DataSource not found: " + JNDI_NAME, e);
        }
    }

    public Optional<User> findByEmail(String email) throws SQLException {
        String sql = """
            SELECT id, display_name, password_hash, email, role
            FROM users
            WHERE LOWER(TRIM(email)) = LOWER(TRIM(?))
              AND account_status = 'active'
            """;
        try (Connection connection = getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setString(1, email);
            try (ResultSet result = statement.executeQuery()) {
                return result.next() ? Optional.of(mapUser(result)) : Optional.empty();
            }
        }
    }

    public void insert(User user) throws SQLException {
        String sql = """
            INSERT INTO users (email, password_hash, display_name)
            VALUES (?, ?, ?)
            """;
        try (Connection connection = getConnection();
             PreparedStatement statement =
                 connection.prepareStatement(sql, PreparedStatement.RETURN_GENERATED_KEYS)) {
            statement.setString(1, user.getEmail());
            statement.setString(2, user.getPasswordHash());
            statement.setString(3, user.getDisplayName());
            statement.executeUpdate();
            try (ResultSet keys = statement.getGeneratedKeys()) {
                if (keys.next()) user.setId(keys.getLong(1));
            }
        }
    }

    private User mapUser(ResultSet result) throws SQLException {
        User user = new User();
        user.setId(result.getLong("id"));
        user.setDisplayName(result.getString("display_name"));
        user.setPasswordHash(result.getString("password_hash"));
        user.setEmail(result.getString("email"));
        user.setRole(result.getString("role"));
        return user;
    }
}
