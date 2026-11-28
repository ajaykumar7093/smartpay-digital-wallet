package com.smartpay.wallet.controller;

import com.smartpay.wallet.dto.response.ApiResponse;
import com.smartpay.wallet.dto.response.TransactionResponse;
import com.smartpay.wallet.dto.response.TransactionStatsResponse;
import com.smartpay.wallet.service.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<TransactionResponse>>> getTransactions(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<TransactionResponse> response = transactionService.getTransactionHistory(userDetails.getUsername(), page, size);
        return ResponseEntity.ok(ApiResponse.success("Transactions retrieved successfully.", response));
    }

    @GetMapping("/filter")
    public ResponseEntity<ApiResponse<Page<TransactionResponse>>> filterTransactions(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<TransactionResponse> response = transactionService.filterTransactions(
                userDetails.getUsername(), type, status, startDate, endDate, page, size);
        return ResponseEntity.ok(ApiResponse.success("Filtered transactions retrieved.", response));
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<TransactionStatsResponse>> getTransactionStats(
            @AuthenticationPrincipal UserDetails userDetails) {
        TransactionStatsResponse response = transactionService.getWalletStats(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Wallet statistics retrieved.", response));
    }

    @GetMapping("/{referenceId}")
    public ResponseEntity<ApiResponse<TransactionResponse>> getTransactionDetails(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable String referenceId) {
        TransactionResponse response = transactionService.getTransactionByReferenceId(userDetails.getUsername(), referenceId);
        return ResponseEntity.ok(ApiResponse.success("Transaction details retrieved.", response));
    }
}

