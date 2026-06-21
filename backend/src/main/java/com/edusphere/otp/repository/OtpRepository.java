package com.edusphere.otp.repository;

import com.edusphere.otp.entity.Otp;
import com.edusphere.otp.enums.OtpType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * Repository for OTP entity.
 */
@Repository
public interface OtpRepository extends JpaRepository<Otp, Long> {

    /**
     * Find the latest valid (unused, not expired) OTP for the given email and type.
     * We pass `now` as a parameter (instead of using JPQL's CURRENT_TIMESTAMP) to
     * avoid timezone mismatches between the JVM (UTC+7) and the MySQL session (UTC).
     */
    @Query("""
            SELECT o FROM Otp o
            WHERE o.email = :email
              AND o.type = :type
              AND o.isUsed = false
              AND o.expiresAt > :now
            ORDER BY o.createdAt DESC
            LIMIT 1
            """)
    Optional<Otp> findValidOtp(@Param("email") String email,
                               @Param("type") OtpType type,
                               @Param("now") LocalDateTime now);


    /**
     * Invalidate all previous OTPs for the same email and type,
     * EXCLUDING the newly created OTP (by id) to avoid race condition
     * where the new OTP is accidentally marked as used within the same transaction.
     *
     * clearAutomatically = true  → clears the Hibernate L1 cache after the bulk UPDATE
     * flushAutomatically = true  → flushes pending changes BEFORE running the UPDATE
     */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE Otp o SET o.isUsed = true WHERE o.email = :email AND o.type = :type AND o.isUsed = false AND o.id != :excludeId")
    void invalidateOldOtps(@Param("email") String email,
                            @Param("type") OtpType type,
                            @Param("excludeId") Long excludeId);

    /**
     * Clean up expired and used OTPs.
     */
    @Modifying(clearAutomatically = true)
    @Query("DELETE FROM Otp o WHERE o.isUsed = true OR o.expiresAt < CURRENT_TIMESTAMP")
    void deleteExpiredAndUsed();
}
