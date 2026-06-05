package com.edusphere.otp.repository;

import com.edusphere.otp.entity.Otp;
import com.edusphere.otp.enums.OtpType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository for OTP entity.
 */
@Repository
public interface OtpRepository extends JpaRepository<Otp, Long> {

    /**
     * Find the latest valid (unused, not expired) OTP for the given email and type.
     */
    @Query("""
            SELECT o FROM Otp o
            WHERE o.email = :email
              AND o.type = :type
              AND o.isUsed = false
              AND o.expiresAt > CURRENT_TIMESTAMP
            ORDER BY o.createdAt DESC
            LIMIT 1
            """)
    Optional<Otp> findValidOtp(String email, OtpType type);

    /**
     * Invalidate all previous OTPs for the same email and type.
     */
    @Modifying
    @Query("UPDATE Otp o SET o.isUsed = true WHERE o.email = :email AND o.type = :type AND o.isUsed = false")
    void invalidateAllByEmailAndType(String email, OtpType type);

    /**
     * Clean up expired and used OTPs.
     */
    @Modifying
    @Query("DELETE FROM Otp o WHERE o.isUsed = true OR o.expiresAt < CURRENT_TIMESTAMP")
    void deleteExpiredAndUsed();
}
