package com.telecom.management.security;

import org.mindrot.jbcrypt.BCrypt;

public class BCryptUtil {

    /**
     * Hash a password using the OpenBSD bcrypt scheme.
     * @param plainPassword the password to hash
     * @return the hashed password
     */
    public static String hashPassword(String plainPassword) {
        return BCrypt.hashpw(plainPassword, BCrypt.gensalt(12));
    }

    /**
     * Check that a plaintext password matches a previously hashed one.
     * @param plainPassword the plaintext password to verify
     * @param hashedPassword the hashed password
     * @return true if the passwords match, false otherwise
     */
    public static boolean checkPassword(String plainPassword, String hashedPassword) {
        try {
            return BCrypt.checkpw(plainPassword, hashedPassword);
        } catch (Exception e) {
            return false;
        }
    }
}
