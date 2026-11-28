package com.smartpay.wallet.repository;

import com.smartpay.wallet.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByPhoneNumber(String phoneNumber);

    @Query("SELECT u FROM User u JOIN FETCH u.wallet WHERE u.email = :email")
    Optional<User> findByEmailWithWallet(@Param("email") String email);

    @Query("SELECT u FROM User u JOIN FETCH u.wallet w WHERE w.walletId = :walletId")
    Optional<User> findByWalletId(@Param("walletId") String walletId);
}

