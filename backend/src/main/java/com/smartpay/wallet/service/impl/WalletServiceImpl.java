package com.smartpay.wallet.service.impl;

import com.smartpay.wallet.dto.request.TopUpRequest;
import com.smartpay.wallet.dto.response.BalanceResponse;
import com.smartpay.wallet.dto.response.WalletResponse;
import com.smartpay.wallet.entity.*;
import com.smartpay.wallet.exception.BadRequestException;
import com.smartpay.wallet.exception.ResourceNotFoundException;
import com.smartpay.wallet.repository.TransactionRepository;
import com.smartpay.wallet.repository.WalletRepository;
import com.smartpay.wallet.service.WalletService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class WalletServiceImpl implements WalletService {

    private final WalletRepository walletRepository;
    private final TransactionRepository transactionRepository;

    @Override
    @Transactional(readOnly = true)
    public WalletResponse getWalletByUserEmail(String userEmail) {
        Wallet wallet = walletRepository.findByUserEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found for user: " + userEmail));
        return mapToWalletResponse(wallet);
    }

    @Override
    @Transactional(readOnly = true)
    public BalanceResponse getBalanceByUserEmail(String userEmail) {
        Wallet wallet = walletRepository.findByUserEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found for user: " + userEmail));

        return BalanceResponse.builder()
                .walletId(wallet.getWalletId())
                .balance(wallet.getBalance())
                .currency(wallet.getCurrency())
                .walletStatus(wallet.getWalletStatus().name())
                .build();
    }

    @Override
    @Transactional
    public WalletResponse topUpBalance(String userEmail, TopUpRequest request) {
        Wallet wallet = walletRepository.findByUserEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found for user: " + userEmail));

        // Acquire lock for balance update
        Wallet lockedWallet = walletRepository.findByIdForUpdate(wallet.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Wallet lock could not be acquired"));

        if (lockedWallet.getWalletStatus() != WalletStatus.ACTIVE) {
            throw new BadRequestException("Wallet is " + lockedWallet.getWalletStatus() + " and cannot accept top-ups.");
        }

        BigDecimal topUpAmount = request.getAmount();
        if (topUpAmount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Top-up amount must be greater than zero.");
        }

        BigDecimal updatedBalance = lockedWallet.getBalance().add(topUpAmount);
        lockedWallet.setBalance(updatedBalance);
        Wallet savedWallet = walletRepository.save(lockedWallet);

        // Record auditable transaction
        String referenceId = "TOP-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        String description = request.getDescription() != null && !request.getDescription().trim().isEmpty()
                ? "[SIMULATED TOP-UP] " + request.getDescription().trim()
                : "[SIMULATED TOP-UP] Sandbox deposit via " + request.getPaymentMethod();

        Transaction transaction = Transaction.builder()
                .referenceId(referenceId)
                .destinationWallet(savedWallet)
                .amount(topUpAmount)
                .fee(BigDecimal.ZERO)
                .transactionType(TransactionType.TOP_UP)
                .transactionStatus(TransactionStatus.SUCCESS)
                .description(description)
                .createdAt(LocalDateTime.now())
                .build();

        transactionRepository.save(transaction);

        log.info("User [{}] completed simulated top-up of ${}. New balance: ${}. Ref: {}",
                userEmail, topUpAmount, updatedBalance, referenceId);

        return mapToWalletResponse(savedWallet);
    }

    private WalletResponse mapToWalletResponse(Wallet wallet) {
        return WalletResponse.builder()
                .id(wallet.getId())
                .walletId(wallet.getWalletId())
                .balance(wallet.getBalance())
                .currency(wallet.getCurrency())
                .walletStatus(wallet.getWalletStatus().name())
                .userId(wallet.getUser().getId())
                .userFullName(wallet.getUser().getFullName())
                .userEmail(wallet.getUser().getEmail())
                .createdAt(wallet.getCreatedAt())
                .updatedAt(wallet.getUpdatedAt())
                .build();
    }
}

