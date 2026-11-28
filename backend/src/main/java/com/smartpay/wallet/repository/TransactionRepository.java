package com.smartpay.wallet.repository;

import com.smartpay.wallet.entity.Transaction;
import com.smartpay.wallet.entity.TransactionStatus;
import com.smartpay.wallet.entity.TransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    Optional<Transaction> findByReferenceId(String referenceId);

    boolean existsByIdempotencyKey(String idempotencyKey);

    @Query("SELECT t FROM Transaction t WHERE t.sourceWallet.id = :walletId OR t.destinationWallet.id = :walletId ORDER BY t.createdAt DESC")
    Page<Transaction> findAllByWalletId(@Param("walletId") Long walletId, Pageable pageable);

    @Query("SELECT t FROM Transaction t WHERE (t.sourceWallet.id = :walletId OR t.destinationWallet.id = :walletId) ORDER BY t.createdAt DESC")
    List<Transaction> findRecentByWalletId(@Param("walletId") Long walletId, Pageable pageable);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t " +
           "WHERE t.destinationWallet.id = :walletId " +
           "AND t.transactionStatus = 'SUCCESS' " +
           "AND t.sourceWallet.id != :walletId")
    BigDecimal sumReceivedByWalletId(@Param("walletId") Long walletId);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t " +
           "WHERE t.sourceWallet.id = :walletId " +
           "AND t.transactionStatus = 'SUCCESS' " +
           "AND t.transactionType = 'TRANSFER_SENT'")
    BigDecimal sumSentByWalletId(@Param("walletId") Long walletId);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t " +
           "WHERE t.destinationWallet.id = :walletId " +
           "AND t.transactionStatus = 'SUCCESS' " +
           "AND t.transactionType = 'TOP_UP'")
    BigDecimal sumTopUpByWalletId(@Param("walletId") Long walletId);

    @Query("SELECT t FROM Transaction t WHERE (t.sourceWallet.id = :walletId OR t.destinationWallet.id = :walletId) " +
           "AND (:type IS NULL OR t.transactionType = :type) " +
           "AND (:status IS NULL OR t.transactionStatus = :status) " +
           "AND (:startDate IS NULL OR t.createdAt >= :startDate) " +
           "AND (:endDate IS NULL OR t.createdAt <= :endDate) " +
           "ORDER BY t.createdAt DESC")
    Page<Transaction> filterTransactions(
            @Param("walletId") Long walletId,
            @Param("type") TransactionType type,
            @Param("status") TransactionStatus status,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            Pageable pageable);
}

