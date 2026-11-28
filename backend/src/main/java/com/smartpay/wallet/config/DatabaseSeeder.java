package com.smartpay.wallet.config;

import com.smartpay.wallet.entity.*;
import com.smartpay.wallet.repository.TransactionRepository;
import com.smartpay.wallet.repository.UserRepository;
import com.smartpay.wallet.repository.WalletRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Slf4j
@Component
@RequiredArgsConstructor
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final WalletRepository walletRepository;
    private final TransactionRepository transactionRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already seeded. Skipping initial seeding.");
            return;
        }

        log.info("Initializing SmartPay demo seed data (Admin, Alex, Sarah)...");

        // 1. Admin User
        User admin = User.builder()
                .fullName("SmartPay Admin")
                .email("admin@smartpay.com")
                .phoneNumber("+1 (555) 000-0001")
                .passwordHash(passwordEncoder.encode("Admin@123"))
                .role(Role.ROLE_ADMIN)
                .accountStatus(AccountStatus.ACTIVE)
                .build();
        User savedAdmin = userRepository.save(admin);

        Wallet adminWallet = Wallet.builder()
                .walletId("SWP-ADMIN01")
                .user(savedAdmin)
                .balance(new BigDecimal("10000.00"))
                .currency("USD")
                .walletStatus(WalletStatus.ACTIVE)
                .build();
        Wallet savedAdminWallet = walletRepository.save(adminWallet);
        savedAdmin.setWallet(savedAdminWallet);

        // 2. Demo User 1: Alex Turner
        User alex = User.builder()
                .fullName("Alex Turner")
                .email("alex.turner@smartpay.com")
                .phoneNumber("+1 (555) 234-5678")
                .passwordHash(passwordEncoder.encode("Password@123"))
                .role(Role.ROLE_USER)
                .accountStatus(AccountStatus.ACTIVE)
                .build();
        User savedAlex = userRepository.save(alex);

        Wallet alexWallet = Wallet.builder()
                .walletId("SWP-ALEX1001")
                .user(savedAlex)
                .balance(new BigDecimal("2450.00"))
                .currency("USD")
                .walletStatus(WalletStatus.ACTIVE)
                .build();
        Wallet savedAlexWallet = walletRepository.save(alexWallet);
        savedAlex.setWallet(savedAlexWallet);

        // 3. Demo User 2: Sarah Jenkins
        User sarah = User.builder()
                .fullName("Sarah Jenkins")
                .email("sarah.jenkins@smartpay.com")
                .phoneNumber("+1 (555) 876-5432")
                .passwordHash(passwordEncoder.encode("Password@123"))
                .role(Role.ROLE_USER)
                .accountStatus(AccountStatus.ACTIVE)
                .build();
        User savedSarah = userRepository.save(sarah);

        Wallet sarahWallet = Wallet.builder()
                .walletId("SWP-SARAH202")
                .user(savedSarah)
                .balance(new BigDecimal("1280.50"))
                .currency("USD")
                .walletStatus(WalletStatus.ACTIVE)
                .build();
        Wallet savedSarahWallet = walletRepository.save(sarahWallet);
        savedSarah.setWallet(savedSarahWallet);

        // 4. Seed realistic transaction history
        LocalDateTime now = LocalDateTime.now();

        // Top up for Alex
        Transaction topUpAlex = Transaction.builder()
                .referenceId("TOP-1710000001-A1")
                .destinationWallet(savedAlexWallet)
                .amount(new BigDecimal("1500.00"))
                .fee(BigDecimal.ZERO)
                .transactionType(TransactionType.TOP_UP)
                .transactionStatus(TransactionStatus.SUCCESS)
                .description("[SIMULATED TOP-UP] Initial deposit via Virtual Visa Card")
                .createdAt(now.minusDays(5))
                .build();
        transactionRepository.save(topUpAlex);

        // Top up for Sarah
        Transaction topUpSarah = Transaction.builder()
                .referenceId("TOP-1710000002-S1")
                .destinationWallet(savedSarahWallet)
                .amount(new BigDecimal("1000.00"))
                .fee(BigDecimal.ZERO)
                .transactionType(TransactionType.TOP_UP)
                .transactionStatus(TransactionStatus.SUCCESS)
                .description("[SIMULATED TOP-UP] Initial deposit via Bank Account simulation")
                .createdAt(now.minusDays(4))
                .build();
        transactionRepository.save(topUpSarah);

        // Transfer from Alex to Sarah (Dinner bill split)
        Transaction dinnerTransfer = Transaction.builder()
                .referenceId("TXN-1710000003-DINNER")
                .sourceWallet(savedAlexWallet)
                .destinationWallet(savedSarahWallet)
                .amount(new BigDecimal("120.00"))
                .fee(BigDecimal.ZERO)
                .transactionType(TransactionType.TRANSFER_SENT)
                .transactionStatus(TransactionStatus.SUCCESS)
                .description("Split weekend dinner bill at Bistro")
                .createdAt(now.minusDays(2))
                .build();
        transactionRepository.save(dinnerTransfer);

        // Transfer from Sarah to Alex (Freelance design project)
        Transaction projectTransfer = Transaction.builder()
                .referenceId("TXN-1710000004-FREELANCE")
                .sourceWallet(savedSarahWallet)
                .destinationWallet(savedAlexWallet)
                .amount(new BigDecimal("350.00"))
                .fee(BigDecimal.ZERO)
                .transactionType(TransactionType.TRANSFER_SENT)
                .transactionStatus(TransactionStatus.SUCCESS)
                .description("Design consultation fee - Phase 1")
                .createdAt(now.minusDays(1))
                .build();
        transactionRepository.save(projectTransfer);

        log.info("SmartPay database initialized successfully with 3 users, 3 wallets, and 4 transactions.");
    }
}

