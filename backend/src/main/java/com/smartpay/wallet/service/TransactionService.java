package com.smartpay.wallet.service;

import com.smartpay.wallet.dto.response.TransactionResponse;
import com.smartpay.wallet.dto.response.TransactionStatsResponse;
import org.springframework.data.domain.Page;

import java.time.LocalDateTime;

public interface TransactionService {
    Page<TransactionResponse> getTransactionHistory(String userEmail, int page, int size);
    Page<TransactionResponse> filterTransactions(
            String userEmail,
            String type,
            String status,
            LocalDateTime startDate,
            LocalDateTime endDate,
            int page,
            int size);
    TransactionResponse getTransactionByReferenceId(String userEmail, String referenceId);
    TransactionStatsResponse getWalletStats(String userEmail);
}

