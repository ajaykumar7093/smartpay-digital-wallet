package com.smartpay.wallet.service.impl;

import com.smartpay.wallet.dto.request.LoginRequest;
import com.smartpay.wallet.dto.request.RegisterRequest;
import com.smartpay.wallet.dto.response.AuthResponse;
import com.smartpay.wallet.entity.*;
import com.smartpay.wallet.exception.BadRequestException;
import com.smartpay.wallet.repository.UserRepository;
import com.smartpay.wallet.repository.WalletRepository;
import com.smartpay.wallet.security.JwtTokenProvider;
import com.smartpay.wallet.service.AuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final WalletRepository walletRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;

    @Value("${smartpay.wallet.initial-balance:100.00}")
    private BigDecimal initialBalance;

    @Value("${smartpay.wallet.currency:USD}")
    private String defaultCurrency;

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new BadRequestException("An account with email " + normalizedEmail + " already exists.");
        }

        if (request.getPhoneNumber() != null && !request.getPhoneNumber().trim().isEmpty()) {
            if (userRepository.existsByPhoneNumber(request.getPhoneNumber().trim())) {
                throw new BadRequestException("An account with phone number " + request.getPhoneNumber() + " already exists.");
            }
        }

        // 1. Create User
        User user = User.builder()
                .fullName(request.getFullName().trim())
                .email(normalizedEmail)
                .phoneNumber(request.getPhoneNumber() != null ? request.getPhoneNumber().trim() : null)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(Role.ROLE_USER)
                .accountStatus(AccountStatus.ACTIVE)
                .build();

        User savedUser = userRepository.save(user);

        // 2. Automatically generate unique wallet ID: e.g., SWP-A1B2C3D4
        String uniqueWalletId = generateUniqueWalletId();

        Wallet wallet = Wallet.builder()
                .walletId(uniqueWalletId)
                .user(savedUser)
                .balance(initialBalance)
                .currency(defaultCurrency)
                .walletStatus(WalletStatus.ACTIVE)
                .build();

        Wallet savedWallet = walletRepository.save(wallet);
        savedUser.setWallet(savedWallet);

        log.info("Registered new user [{}] with wallet ID [{}] and promotional balance [${}]",
                savedUser.getEmail(), savedWallet.getWalletId(), savedWallet.getBalance());

        // 3. Generate JWT Token
        String token = tokenProvider.generateTokenFromUsername(savedUser.getEmail());

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .userId(savedUser.getId())
                .fullName(savedUser.getFullName())
                .email(savedUser.getEmail())
                .role(savedUser.getRole().name())
                .walletId(savedWallet.getWalletId())
                .initialBalance(savedWallet.getBalance())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
        );

        User user = userRepository.findByEmailWithWallet(normalizedEmail)
                .orElseThrow(() -> new BadRequestException("User record not found"));

        if (user.getAccountStatus() == AccountStatus.LOCKED) {
            throw new BadRequestException("Your account is locked. Please contact support.");
        }

        String token = tokenProvider.generateToken(authentication);

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .userId(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .walletId(user.getWallet() != null ? user.getWallet().getWalletId() : null)
                .initialBalance(user.getWallet() != null ? user.getWallet().getBalance() : BigDecimal.ZERO)
                .build();
    }

    private String generateUniqueWalletId() {
        String candidate;
        do {
            candidate = "SWP-" + UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        } while (walletRepository.findByWalletId(candidate).isPresent());
        return candidate;
    }
}

