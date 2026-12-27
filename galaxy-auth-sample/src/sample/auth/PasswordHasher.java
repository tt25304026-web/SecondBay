package sample.auth;

import org.mindrot.jbcrypt.BCrypt;

/**
 * パスワードのハッシュ化と照合（bcrypt）。
 * 依存: jbcrypt-0.4.jar
 */
public final class PasswordHasher {

    private PasswordHasher() {}

    /** 登録時に使う。ソルトは自動生成される。 */
    public static String hash(String plainPassword) {
        return BCrypt.hashpw(plainPassword, BCrypt.gensalt());
    }

    /** ログイン時に使う。保存されているハッシュと入力値を照合する。 */
    public static boolean verify(String plainPassword, String storedHash) {
        if (plainPassword == null || storedHash == null) return false;
        if (!storedHash.startsWith("$2")) return false; // bcrypt 以外の形式は受け付けない
        try {
            return BCrypt.checkpw(plainPassword, storedHash);
        } catch (IllegalArgumentException e) {
            return false;
        }
    }
}
