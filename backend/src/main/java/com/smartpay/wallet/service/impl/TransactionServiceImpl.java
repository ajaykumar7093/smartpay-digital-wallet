package com.smartpay.wallet.service.impl;

import com.smartpay.wallet.dto.response.TransactionResponse;
import com.smartpay.wallet.dto.response.TransactionStatsResponse;
import com.smartpay.wallet.entity.*;
import com.smartpay.wallet.exception.ResourceNotFoundException;
import com.smartpay.wallet.repository.TransactionRepository;
import com.smartpay.wallet.repository.WalletRepository;
import com.smartpay.wallet.service.TransactionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class TransactionServiceImpl implements TransactionService {

    private final TransactionRepository transactionRepository;
    private final WalletRepository walletRepository;

    @Override
    @Transactional(readOnly = true)
    public Page<TransactionResponse> getTransactionHistory(String userEmail, int page, int size) {
        Wallet wallet = walletRepository.findByUserEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found for user: " + userEmail));

        Pageable pageable = PageRequest.of(page, size);
        Page<Transaction> transactionPage = transactionRepository.findAllByWalletId(wallet.getId(), pageable);

        return transactionPage.map(txn -> mapToTransactionResponse(txn, wallet.getId()));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<TransactionResponse> filterTransactions(
            String userEmail,
            String typeStr,
            String statusStr,
            LocalDateTime startDate,
            LocalDateTime endDate,
            int page,
            int size) {

        Wallet wallet = walletRepository.findByUserEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found for user: " + userEmail));

        TransactionType type = null;
        if (typeStr != null && !typeStr.trim().isEmpty() && !typeStr.equalsIgnoreCase("ALL")) {
            try {
                type = TransactionType.valueOf(typeStr.toUpperCase());
            } catch (IllegalArgumentException ignored) {}
        }

        TransactionStatus status = null;
        if (statusStr != null && !statusStr.trim().isEmpty() && !statusStr.equalsIgnoreCase("ALL")) {
            try {
                status = TransactionStatus.valueOf(statusStr.toUpperCase());
            } catch (IllegalArgumentException ignored) {}
        }

        Pageable pageable = PageRequest.of(page, size);
        Page<Transaction> pageResult = transactionRepository.filterTransactions(
                wallet.getId(), type, status, startDate, endDate, pageable);

        return pageResult.map(txn -> mapToTransactionResponse(txn, wallet.getId()));
    }

    @Override
    @Transactional(readOnly = true)
    public TransactionResponse getTransactionByReferenceId(String userEmail, String referenceId) {
        Wallet wallet = walletRepository.findByUserEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found for user: " + userEmail));

        Transaction txn = transactionRepository.findByReferenceId(referenceId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found with reference: " + referenceId));

        boolean isAuthorized = (txn.getSourceWallet() != null && txn.getSourceWallet().getId().equals(wallet.getId())) ||
                               (txn.getDestinationWallet() != null && txn.getDestinationWallet().getId().equals(wallet.getId()));

        if (!isAuthorized) {
            throw new ResourceNotFoundException("Transaction not found for reference: " + referenceId);
        }

        return mapToTransactionResponse(txn, wallet.getId());
    }

    @Override
    @Transactional(readOnly = true)
    public TransactionStatsResponse getWalletStats(String userEmail) {
        Wallet wallet = walletRepository.findByUserEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found for user: " + userEmail));

        Long walletId = wallet.getId();
        BigDecimal currentBalance = wallet.getBalance();
        BigDecimal totalReceived = transactionRepository.sumReceivedByWalletId(walletId);
        BigDecimal totalSent = transactionRepository.sumSentByWalletId(walletId);
        BigDecimal totalTopUp = transactionRepository.sumTopUpByWalletId(walletId);

        // Fetch recent transactions to compute 7-day trend
        Pageable last50 = PageRequest.of(0, 50);
        List<Transaction> recentTransactions = transactionRepository.findRecentByWalletId(walletId, last50);

        Map<String, BigDecimal> incomingMap = new LinkedHashMap<>();
        Map<String, BigDecimal> outgoingMap = new LinkedHashMap<>();

        DateTimeFormatter dtf = DateTimeFormatter.ofPattern("MMM dd");
        LocalDate today = LocalDate.now();

        // Initialize 7 days
        for (int i = 6; i >= 0; i--) {
            String dateLabel = today.minusDays(i).format(dtf);
            incomingMap.put(dateLabel, BigDecimal.ZERO);
            outgoingMap.put(dateLabel, BigDecimal.ZERO);
        }

        for (Transaction txn : recentTransactions) {
            if (txn.getCreatedAt() != null && txn.getTransactionStatus() == TransactionStatus.SUCCESS) {
                LocalDate txnDate = txn.getCreatedAt().toLocalDate();
                if (!txnDate.isBefore(today.minusDays(6))) {
                    String label = txnDate.format(dtf);
                    if (txn.getDestinationWallet() != null && txn.getDestinationWallet().getId().equals(walletId)) {
                        incomingMap.put(label, incomingMap.getOrDefault(label, BigDecimal.ZERO).add(txn.getAmount()));
                    } else if (txn.getSourceWallet() != null && txn.getSourceWallet().getId().equals(walletId)) {
                        outgoingMap.put(label, outgoingMap.getOrDefault(label, BigDecimal.ZERO).add(txn.getAmount()));
                    }
                }
            }
        }

        List<TransactionStatsResponse.DailyActivityDto> activities = new ArrayList<>();
        for (String dateKey : incomingMap.keySet()) {
            activities.add(TransactionStatsResponse.DailyActivityDto.builder()
                    .date(dateKey)
                    .incoming(incomingMap.get(dateKey))
                    .outgoing(outgoingMap.get(dateKey))
                    .build());
        }

        long totalCount = transactionRepository.findAllByWalletId(walletId, PageRequest.of(0, 1)).getTotalElements();

        return TransactionStatsResponse.builder()
                .currentBalance(currentBalance)
                .totalReceived(totalReceived)
                .totalSent(totalSent)
                .totalTopUp(totalTopUp)
                .totalTransactionsCount(totalCount)
                .recentActivities(activities)
                .build();
    }

    private TransactionResponse mapToTransactionResponse(Transaction txn, Long currentWalletId) {
        boolean isCredit = (txn.getDestinationWallet() != null && txn.getDestinationWallet().getId().equals(currentWalletId));

        String senderWalletId = txn.getSourceWallet() != null ? txn.getSourceWallet().getWalletId() : null;
        String senderEmail = (txn.getSourceWallet() != null && txn.getSourceWallet().getUser() != null)
                ? txn.getSourceWallet().getUser().getEmail() : "N/A (System / Top-Up)";
        String senderName = (txn.getSourceWallet() != null && txn.getSourceWallet().getUser() != null)
                ? txn.getSourceWallet().getUser().getFullName() : "SmartPay Top-Up Service";

        String receiverWalletId = txn.getDestinationWallet() != null ? txn.getDestinationWallet().getWalletId() : null;
        String receiverEmail = (txn.getDestinationWallet() != null && txn.getDestinationWallet().getUser() != null)
                ? txn.getDestinationWallet().getUser().getEmail() : null;
        String receiverName = (txn.getDestinationWallet() != null && txn.getDestinationWallet().getUser() != null)
                ? txn.getDestinationWallet().getUser().getFullName() : null;

        return TransactionResponse.builder()
                .id(txn.getId())
                .referenceId(txn.getReferenceId())
                .amount(txn.getAmount())
                .fee(txn.getFee())
                .transactionType(txn.getTransactionType().name())
                .transactionStatus(txn.getTransactionStatus().name())
                .description(txn.getDescription())
                .senderWalletId(senderWalletId)
                .senderEmail(senderEmail)
                .senderName(senderName)
                .receiverWalletId(receiverWalletId)
                .receiverEmail(receiverEmail)
                .receiverName(receiverName)
                .isCredit(isCredit)
                .createdAt(txn.getCreatedAt())
                .build();
    }
}

