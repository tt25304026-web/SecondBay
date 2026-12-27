package sample.auth;

import jakarta.mail.MessagingException;
import jakarta.servlet.RequestDispatcher;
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

/**
 * 登録（/auth/register）とログイン（/auth/login）だけを扱うサーブレット。
 * 依存: Jakarta Servlet 6 (Tomcat 10.1+), JSTL（JSP 側）, 上記の各クラス
 */
@WebServlet(urlPatterns = {"/auth/login", "/auth/register", "/auth/logout"})
public class AuthServlet extends HttpServlet {

    private static final Logger LOG = Logger.getLogger(AuthServlet.class.getName());
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");
    private static final Pattern USERNAME_PATTERN = Pattern.compile("^[A-Za-z0-9_-]{3,30}$");
    private static final int MIN_PASSWORD_LENGTH = 8; // 元コードには無い追加ルール

    private final UserRepository users = new UserRepository();

    // ---------- GET: 画面表示 ----------
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        switch (req.getServletPath()) {
            case "/auth/login":
                forward(req, resp, "/auth/login.jsp");
                break;
            case "/auth/register":
                forward(req, resp, "/auth/register.jsp");
                break;
            case "/auth/logout":
                HttpSession s = req.getSession(false);
                if (s != null) s.invalidate();
                resp.sendRedirect(req.getContextPath() + "/auth/login");
                break;
            default:
                resp.sendError(HttpServletResponse.SC_NOT_FOUND);
        }
    }

    // ---------- POST: 登録・ログインの処理 ----------
    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String path = req.getServletPath();
        try {
            switch (path) {
                case "/auth/login":
                    handleLogin(req, resp);
                    break;
                case "/auth/register":
                    handleRegister(req, resp);
                    break;
                default:
                    resp.sendError(HttpServletResponse.SC_NOT_FOUND);
            }
        } catch (SQLException e) {
            // DB 障害時は登録メールを送らず、エラーを表示する
            LOG.log(Level.SEVERE, "Database error on " + path, e);
            String jsp = "/auth/register".equals(path) ? "/auth/register.jsp" : "/auth/login.jsp";
            fail(req, resp, jsp, "A database error occurred. Please try again later.");
        }
    }

    // ---------- ログイン ----------
    private void handleLogin(HttpServletRequest req, HttpServletResponse resp)
            throws SQLException, ServletException, IOException {
        String email = trim(req.getParameter("email"));
        String password = nullToEmpty(req.getParameter("password"));

        Optional<User> found = users.findByEmail(email);
        if (found.isEmpty() || !PasswordHasher.verify(password, found.get().getPasswordHash())) {
            fail(req, resp, "/auth/login.jsp", "Invalid email or password");
            return;
        }

        // セッション固定攻撃対策：ログイン後に新しいセッションIDへ切り替える
        req.getSession(true);
        req.changeSessionId();
        req.getSession().setAttribute("user", found.get());

        resp.sendRedirect(req.getContextPath() + "/"); // ログイン後の遷移先は好みで変更
    }

    // ---------- 新規登録 ----------
    private void handleRegister(HttpServletRequest req, HttpServletResponse resp)
            throws SQLException, ServletException, IOException {
        String email = trim(req.getParameter("email"));
        String username = trim(req.getParameter("username"));
        String password = nullToEmpty(req.getParameter("password"));

        if (!EMAIL_PATTERN.matcher(email).matches()) {
            fail(req, resp, "/auth/register.jsp", "Please enter a valid email address.");
            return;
        }
        if (!USERNAME_PATTERN.matcher(username).matches()) {
            fail(req, resp, "/auth/register.jsp",
                 "Username must be 3-30 characters (letters, numbers, underscore, hyphen only).");
            return;
        }
        if (password.length() < MIN_PASSWORD_LENGTH) {
            fail(req, resp, "/auth/register.jsp", "Password must be at least 8 characters.");
            return;
        }
        if (users.findByEmail(email).isPresent()) {
            fail(req, resp, "/auth/register.jsp", "Email already registered");
            return;
        }
        if (users.findByUsername(username).isPresent()) {
            fail(req, resp, "/auth/register.jsp", "Username already taken");
            return;
        }

        // パスワードは必ずハッシュ化して保存する（平文では保存しない）
        User user = new User(username, PasswordHasher.hash(password), email);
        users.insert(user); // 失敗時は SQLException が doPost の catch に届き、メールは送られない

        // 登録は完了している。メール送信に失敗してもユーザーは作成済みなので、ログを残して先に進む
        try {
            String loginUrl = req.getRequestURL().toString().replace(req.getRequestURI(), req.getContextPath())
                              + "/auth/login";
            Mailer.send(email, "Welcome to Galaxy_BBS",
                "Hello,\n\n"
                + "Welcome to Galaxy_BBS!\n\n"
                + "Your registration was successful. You can log in here:\n"
                + loginUrl + "\n\n"
                + "Best regards,\n"
                + "Galaxy_BBS Team");
        } catch (MessagingException | RuntimeException e) {
            LOG.log(Level.WARNING, "Welcome email failed for " + email, e);
        }

        resp.sendRedirect(req.getContextPath() + "/auth/login?registered=1");
    }

    // ---------- 共通ヘルパー ----------
    private void fail(HttpServletRequest req, HttpServletResponse resp, String jsp, String message)
            throws ServletException, IOException {
        req.setAttribute("errorMsg", message);
        forward(req, resp, jsp);
    }

    private void forward(HttpServletRequest req, HttpServletResponse resp, String jsp)
            throws ServletException, IOException {
        RequestDispatcher rd = req.getRequestDispatcher(jsp);
        rd.forward(req, resp);
    }

    private static String trim(String s) {
        return s == null ? "" : s.trim();
    }

    private static String nullToEmpty(String s) {
        return s == null ? "" : s;
    }
}
