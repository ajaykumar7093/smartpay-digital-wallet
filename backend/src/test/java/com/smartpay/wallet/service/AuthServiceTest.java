package com.smartpay.wallet.service;

import com.smartpay.wallet.dto.request.LoginRequest;
import com.smartpay.wallet.dto.request.RegisterRequest;
import com.smartpay.wallet.dto.response.AuthResponse;
import com.smartpay.wallet.entity.AccountStatus;
import com.smartpay.wallet.entity.Role;
import com.smartpay.wallet.entity.User;
import com.smartpay.wallet.entity.Wallet;
import com.smartpay.wallet.entity.WalletStatus;
import com.smartpay.wallet.exception.BadRequestException;
import com.smartpay.wallet.repository.UserRepository;
import com.smartpay.wallet.repository.WalletRepository;
import com.smartpay.wallet.security.JwtTokenProvider;
import com.smartpay.wallet.service.impl.AuthServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private WalletRepository walletRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtTokenProvider tokenProvider;

    @InjectMocks
    private AuthServiceImpl authService;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(authService, "initialBalance", new BigDecimal("100.00"));
        ReflectionTestUtils.setField(authService, "defaultCurrency", "USD");
    }

    @Test
    @DisplayName("Should successfully register a new user and automatically create a wallet")
    void testRegisterSuccess() {
        RegisterRequest request = RegisterRequest.builder()
                .fullName("John Doe")
                .email("john.doe@example.com")
                .phoneNumber("+1234567890")
                .password("Secret@123")
                .build();

        when(userRepository.existsByEmail("john.doe@example.com")).thenReturn(false);
        when(userRepository.existsByPhoneNumber("+1234567890")).thenReturn(false);
        when(passwordEncoder.encode("Secret@123")).thenReturn("hashedPassword123");

        User savedUser = User.builder()
                .id(1L)
                .fullName("John Doe")
                .email("john.doe@example.com")
                .phoneNumber("+1234567890")
                .passwordHash("hashedPassword123")
                .role(Role.ROLE_USER)
                .accountStatus(AccountStatus.ACTIVE)
                .build();
        when(userRepository.save(any(User.class))).thenReturn(savedUser);

        when(walletRepository.findByWalletId(anyString())).thenReturn(Optional.empty());

        Wallet savedWallet = Wallet.builder()
                .id(101L)
                .walletId("SWP-12345678")
                .user(savedUser)
                .balance(new BigDecimal("100.00"))
                .currency("USD")
                .walletStatus(WalletStatus.ACTIVE)
                .build();
        when(walletRepository.save(any(Wallet.class))).thenReturn(savedWallet);

        when(tokenProvider.generateTokenFromUsername("john.doe@example.com")).thenReturn("mocked-jwt-token");

        AuthResponse response = authService.register(request);

        assertNotNull(response);
        assertEquals("mocked-jwt-token", response.getToken());
        assertEquals("john.doe@example.com", response.getEmail());
        assertEquals("SWP-12345678", response.getWalletId());
        assertEquals(new BigDecimal("100.00"), response.getInitialBalance());

        verify(userRepository, times(1)).save(any(User.class));
        verify(walletRepository, times(1)).save(any(Wallet.class));
    }

    @Test
    @DisplayName("Should throw BadRequestException when email already exists")
    void testRegisterDuplicateEmail() {
        RegisterRequest request = RegisterRequest.builder()
                .fullName("Jane Doe")
                .email("jane@example.com")
                .password("Password@123")
                .build();

        when(userRepository.existsByEmail("jane@example.com")).thenReturn(true);

        assertThrows(BadRequestException.class, () -> authService.register(request));
        verify(userRepository, never()).save(any(User.class));
        verify(walletRepository, never()).save(any(Wallet.class));
    }

    @Test
    @DisplayName("Should successfully login and return JWT token")
    void testLoginSuccess() {
        LoginRequest request = LoginRequest.builder()
                .email("john@example.com")
                .password("Password@123")
                .build();

        Authentication authentication = mock(Authentication.class);
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(authentication);

        User user = User.builder()
                .id(1L)
                .fullName("John Doe")
                .email("john@example.com")
                .role(Role.ROLE_USER)
                .accountStatus(AccountStatus.ACTIVE)
                .build();
        Wallet wallet = Wallet.builder()
                .walletId("SWP-8888")
                .balance(new BigDecimal("250.00"))
                .build();
        user.setWallet(wallet);

        when(userRepository.findByEmailWithWallet("john@example.com")).thenReturn(Optional.of(user));
        when(tokenProvider.generateToken(authentication)).thenReturn("jwt-token-login");

        AuthResponse response = authService.login(request);

        assertNotNull(response);
        assertEquals("jwt-token-login", response.getToken());
        assertEquals("john@example.com", response.getEmail());
        assertEquals("SWP-8888", response.getWalletId());
    }

    @Test
    @DisplayName("Should propagate BadCredentialsException on invalid credentials")
    void testLoginBadCredentials() {
        LoginRequest request = LoginRequest.builder()
                .email("john@example.com")
                .password("WrongPassword")
                .build();

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenThrow(new BadCredentialsException("Bad credentials"));

        assertThrows(BadCredentialsException.class, () -> authService.login(request));
    }
}

