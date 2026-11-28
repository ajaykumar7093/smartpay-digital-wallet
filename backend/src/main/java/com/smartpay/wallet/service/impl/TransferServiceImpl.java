package com.smartpay.wallet.service.impl;

import com.smartpay.wallet.dto.request.TransferRequest;
import com.smartpay.wallet.dto.response.ReceiverVerifyResponse;
import com.smartpay.wallet.dto.response.TransferResponse;
import com.smartpay.wallet.entity.*;
import com.smartpay.wallet.exception.DuplicateTransactionException;
import com.smartpay.wallet.exception.InsufficientBalanceException;
import com.smartpay.wallet.exception.InvalidTransferException;
import com.smartpay.wallet.exception.ResourceNotFoundException;
import com.smartpay.wallet.repository.TransactionRepository;
import com.smartpay.wallet.repository.UserRepository;
import com.smartpay.wallet.repository.WalletRepository;
import com.smartpay.wallet.service.TransferService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class TransferServiceImpl implements TransferService {

    private final WalletRepository walletRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;

    @Value("${smartpay.wallet.max-single-transfer:10000.00}")
    private BigDecimal maxSingleTransfer;

    @Override
    @Transactional(readOnly = true)
    public ReceiverVerifyResponse verifyReceiver(String senderEmail, String receiverIdentifier) {
        if (receiverIdentifier == null || receiverIdentifier.trim().isEmpty()) {
            return ReceiverVerifyResponse.builder()
                    .exists(false)
                    .message("Receiver identifier cannot be empty")
                    .build();
        }

        String query = receiverIdentifier.trim();
        Optional<Wallet> receiverWalletOpt;

        if (query.contains("@")) {
            receiverWalletOpt = walletRepository.findByUserEmail(query.toLowerCase());
        } else {
            receiverWalletOpt = walletRepository.findByWalletId(query.toUpperCase());
        }

        if (receiverWalletOpt.isEmpty()) {
            return ReceiverVerifyResponse.builder()
                    .exists(false)
                    .message("No active SmartPay wallet found for '" + receiverIdentifier + "'.")
                    .build();
        }

        Wallet receiverWallet = receiverWalletOpt.get();

        if (receiverWallet.getUser().getEmail().equalsIgnoreCase(senderEmail)) {
            return ReceiverVerifyResponse.builder()
                    .exists(false)
                    .message("You cannot transfer money to your own wallet.")
                    .build();
        }

        if (receiverWallet.getWalletStatus() != WalletStatus.ACTIVE) {
            return ReceiverVerifyResponse.builder()
                    .exists(false)
                    .message("Receiver's wallet is currently inactive.")
                    .build();
        }

        return ReceiverVerifyResponse.builder()
                .exists(true)
                .receiverFullName(receiverWallet.getUser().getFullName())
                .receiverEmail(receiverWallet.getUser().getEmail())
                .receiverWalletId(receiverWallet.getWalletId())
                .message("Recipient verified successfully.")
                .build();
    }

    @Override
    @Transactional(isolation = Isolation.READ_COMMITTED, rollbackFor = Exception.class)
    public TransferResponse transferMoney(String senderEmail, TransferRequest request) {
        // 1. Idempotency Check
        if (request.getIdempotencyKey() != null && !request.getIdempotencyKey().trim().isEmpty()) {
            if (transactionRepository.existsByIdempotencyKey(request.getIdempotencyKey().trim())) {
                throw new DuplicateTransactionException("A transaction with idempotency key '" + request.getIdempotencyKey() + "' has already been processed.");
            }
        }

        // 2. Validate Transfer Amount
        BigDecimal amount = request.getAmount();
        if (amount == null || amount.compareTo(new BigDecimal("0.01")) < 0) {
            throw new InvalidTransferException("Transfer amount must be at least $0.01.");
        }

        if (amount.compareTo(maxSingleTransfer) > 0) {
            throw new InvalidTransferException("Transfer amount exceeds maximum single transfer limit of $" + maxSingleTransfer + ".");
        }

        // 3. Find Sender Wallet
        Wallet senderWallet = walletRepository.findByUserEmail(senderEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Sender wallet not found."));

        // 4. Find Receiver Wallet (by Email or Wallet ID)
        String receiverIdentifier = request.getReceiverIdentifier().trim();
        Wallet receiverWallet;

        if (receiverIdentifier.contains("@")) {
            receiverWallet = walletRepository.findByUserEmail(receiverIdentifier.toLowerCase())
                    .orElseThrow(() -> new ResourceNotFoundException("Receiver with email '" + receiverIdentifier + "' not found."));
        } else {
            receiverWallet = walletRepository.findByWalletId(receiverIdentifier.toUpperCase())
                    .orElseThrow(() -> new ResourceNotFoundException("Receiver with wallet ID '" + receiverIdentifier + "' not found."));
        }

        // 5. Business Validation Rules
        if (senderWallet.getId().equals(receiverWallet.getId()) ||
                senderWallet.getUser().getEmail().equalsIgnoreCase(receiverWallet.getUser().getEmail())) {
            throw new InvalidTransferException("Cannot transfer money to your own wallet.");
        }

        if (senderWallet.getWalletStatus() != WalletStatus.ACTIVE) {
            throw new InvalidTransferException("Your wallet status is " + senderWallet.getWalletStatus() + " and cannot send funds.");
        }

        if (receiverWallet.getWalletStatus() != WalletStatus.ACTIVE) {
            throw new InvalidTransferException("Recipient wallet status is " + receiverWallet.getWalletStatus() + " and cannot receive funds.");
        }

        // 6. Deadlock-free Pessimistic Locking Strategy:
        // Always acquire locks in ascending order of database primary keys.
        Long firstLockId = senderWallet.getId() < receiverWallet.getId() ? senderWallet.getId() : receiverWallet.getId();
        Long secondLockId = senderWallet.getId() < receiverWallet.getId() ? receiverWallet.getId() : senderWallet.getId();

        Wallet lockedFirst = walletRepository.findByIdForUpdate(firstLockId)
                .orElseThrow(() -> new ResourceNotFoundException("Could not acquire lock for wallet: " + firstLockId));
        Wallet lockedSecond = walletRepository.findByIdForUpdate(secondLockId)
                .orElseThrow(() -> new ResourceNotFoundException("Could not acquire lock for wallet: " + secondLockId));

        Wallet lockedSender = lockedFirst.getId().equals(senderWallet.getId()) ? lockedFirst : lockedSecond;
        Wallet lockedReceiver = lockedFirst.getId().equals(receiverWallet.getId()) ? lockedFirst : lockedSecond;

        // 7. Check Sender Balance
        if (lockedSender.getBalance().compareTo(amount) < 0) {
            throw new InsufficientBalanceException("Insufficient funds. Available balance: $" +
                    lockedSender.getBalance() + ", Requested transfer: $" + amount);
        }

        // 8. Atomic Debit & Credit Operations using BigDecimal
        BigDecimal senderNewBalance = lockedSender.getBalance().subtract(amount);
        BigDecimal receiverNewBalance = lockedReceiver.getBalance().add(amount);

        lockedSender.setBalance(senderNewBalance);
        lockedReceiver.setBalance(receiverNewBalance);

        walletRepository.save(lockedSender);
        walletRepository.save(lockedReceiver);

        // 9. Generate Unique Transaction Reference ID
        String referenceId = "TXN-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        String description = (request.getDescription() != null && !request.getDescription().trim().isEmpty())
                ? request.getDescription().trim()
                : "Money transfer from " + lockedSender.getUser().getFullName() + " to " + lockedReceiver.getUser().getFullName();

        Transaction transaction = Transaction.builder()
                .referenceId(referenceId)
                .sourceWallet(lockedSender)
                .destinationWallet(lockedReceiver)
                .amount(amount)
                .fee(BigDecimal.ZERO)
                .transactionType(TransactionType.TRANSFER_SENT)
                .transactionStatus(TransactionStatus.SUCCESS)
                .description(description)
                .idempotencyKey(request.getIdempotencyKey())
                .createdAt(LocalDateTime.now())
                .build();

        transactionRepository.save(transaction);

        log.info("Transferred ${} from [{}] to [{}]. Ref: [{}]. Sender Remaining: ${}",
                amount, lockedSender.getUser().getEmail(), lockedReceiver.getUser().getEmail(), referenceId, senderNewBalance);

        return TransferResponse.builder()
                .referenceId(referenceId)
                .amount(amount)
                .fee(BigDecimal.ZERO)
                .remainingBalance(senderNewBalance)
                .transactionStatus(TransactionStatus.SUCCESS.name())
                .transactionType(TransactionType.TRANSFER_SENT.name())
                .senderEmail(lockedSender.getUser().getEmail())
                .senderWalletId(lockedSender.getWalletId())
                .receiverEmail(lockedReceiver.getUser().getEmail())
                .receiverWalletId(lockedReceiver.getWalletId())
                .receiverName(lockedReceiver.getUser().getFullName())
                .description(description)
                .timestamp(LocalDateTime.now())
                .build();
    }
}

