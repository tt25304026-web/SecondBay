package com.secondbay.auth;

import jakarta.mail.MessagingException;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import java.io.IOException;
import java.sql.SQLException;
import java.util.Optional;
import java.util.logging.Level;
import java.util.logging.Logger;
import java.util.regex.Pattern;

@WebServlet(urlPatterns = {"/auth/login", "/auth/register", "/auth/logout"})
public class AuthServlet extends HttpServlet {
    private static final Logger LOG = Logger.getLogger(AuthServlet.class.getName());
    private static final Pattern EMAIL_PATTERN =
        Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");
    private static final int MIN_PASSWORD_LENGTH = 8;
    private final UserRepository users = new UserRepository();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        switch (request.getServletPath()) {
            case "/auth/login" -> forward(request, response, "/auth/login.jsp");
            case "/auth/register" -> forward(request, response, "/auth/register.jsp");
            case "/auth/logout" -> {
                HttpSession session = request.getSession(false);
                if (session != null) session.invalidate();
                response.sendRedirect(request.getContextPath() + "/auth/login");
            }
            default -> response.sendError(HttpServletResponse.SC_NOT_FOUND);
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        String path = request.getServletPath();
        try {
            switch (path) {
                case "/auth/login" -> handleLogin(request, response);
                case "/auth/register" -> handleRegister(request, response);
                default -> response.sendError(HttpServletResponse.SC_NOT_FOUND);
            }
        } catch (SQLException e) {
            LOG.log(Level.SEVERE, "Database error on " + path, e);
            String jsp = "/auth/register".equals(path)
                ? "/auth/register.jsp" : "/auth/login.jsp";
            fail(request, response, jsp, "データベースエラーが発生しました。しばらくしてから再試行してください。");
        }
    }

    private void handleLogin(HttpServletRequest request, HttpServletResponse response)
            throws SQLException, ServletException, IOException {
        String email = trim(request.getParameter("email"));
        String password = nullToEmpty(request.getParameter("password"));
        Optional<User> found = users.findByEmail(email);

        if (found.isEmpty()
                || !PasswordHasher.verify(password, found.get().getPasswordHash())) {
            fail(request, response, "/auth/login.jsp", "メールアドレスまたはパスワードが正しくありません。");
            return;
        }

        HttpSession oldSession = request.getSession(false);
        if (oldSession != null) oldSession.invalidate();
        HttpSession session = request.getSession(true);
        session.setAttribute("user", found.get());
        session.setMaxInactiveInterval(30 * 60);
        response.sendRedirect(request.getContextPath() + "/frontend/pages/index.html");
    }

    private void handleRegister(HttpServletRequest request, HttpServletResponse response)
            throws SQLException, ServletException, IOException {
        String email = trim(request.getParameter("email"));
        String displayName = trim(request.getParameter("displayName"));
        String password = nullToEmpty(request.getParameter("password"));

        if (!EMAIL_PATTERN.matcher(email).matches()) {
            fail(request, response, "/auth/register.jsp", "有効なメールアドレスを入力してください。");
            return;
        }
        if (displayName.length() < 1 || displayName.length() > 50) {
            fail(request, response, "/auth/register.jsp", "表示名は1〜50文字で入力してください。");
            return;
        }
        if (password.length() < MIN_PASSWORD_LENGTH) {
            fail(request, response, "/auth/register.jsp", "パスワードは8文字以上で入力してください。");
            return;
        }
        if (users.findByEmail(email).isPresent()) {
            fail(request, response, "/auth/register.jsp", "このメールアドレスはすでに登録されています。");
            return;
        }

        User user = new User();
        user.setEmail(email);
        user.setDisplayName(displayName);
        user.setPasswordHash(PasswordHasher.hash(password));
        users.insert(user);

        String loginUrl = request.getRequestURL().toString()
            .replace(request.getRequestURI(), request.getContextPath())
            + "/auth/login";
        String result = "registered=1";
        try {
            Mailer.sendRegistrationConfirmation(email, displayName, loginUrl);
        } catch (MessagingException | RuntimeException e) {
            LOG.log(Level.WARNING, "Registration confirmation email could not be sent.", e);
            result += "&mail=failed";
        }

        response.sendRedirect(request.getContextPath() + "/auth/login?" + result);
    }

    private void fail(HttpServletRequest request, HttpServletResponse response,
                      String jsp, String message) throws ServletException, IOException {
        request.setAttribute("errorMsg", message);
        forward(request, response, jsp);
    }

    private void forward(HttpServletRequest request, HttpServletResponse response, String jsp)
            throws ServletException, IOException {
        request.getRequestDispatcher(jsp).forward(request, response);
    }

    private static String trim(String value) {
        return value == null ? "" : value.trim();
    }

    private static String nullToEmpty(String value) {
        return value == null ? "" : value;
    }
}
