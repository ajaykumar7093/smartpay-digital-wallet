package com.smartpay.wallet.service;

import com.smartpay.wallet.dto.request.TopUpRequest;
import com.smartpay.wallet.dto.response.BalanceResponse;
import com.smartpay.wallet.dto.response.WalletResponse;
import com.smartpay.wallet.entity.*;
import com.smartpay.wallet.exception.BadRequestException;
import com.smartpay.wallet.repository.TransactionRepository;
import com.smartpay.wallet.repository.WalletRepository;
import com.smartpay.wallet.service.impl.WalletServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WalletServiceTest {

    @Mock
    private WalletRepository walletRepository;

    @Mock
    private TransactionRepository transactionRepository;

    @InjectMocks
    private WalletServiceImpl walletService;

    private User testUser;
    private Wallet testWallet;

    @BeforeEach
    void setUp() {
        testUser = User.builder()
                .id(1L)
                .fullName("Sarah Jenkins")
                .email("sarah@smartpay.com")
                .role(Role.ROLE_USER)
                .accountStatus(AccountStatus.ACTIVE)
                .build();

        testWallet = Wallet.builder()
                .id(50L)
                .walletId("SWP-TEST50")
                .user(testUser)
                .balance(new BigDecimal("200.00"))
                .currency("USD")
                .walletStatus(WalletStatus.ACTIVE)
                .build();
        testUser.setWallet(testWallet);
    }

    @Test
    @DisplayName("Should retrieve wallet balance for authorized user")
    void testGetBalanceSuccess() {
        when(walletRepository.findByUserEmail("sarah@smartpay.com")).thenReturn(Optional.of(testWallet));

        BalanceResponse response = walletService.getBalanceByUserEmail("sarah@smartpay.com");

        assertNotNull(response);
        assertEquals(new BigDecimal("200.00"), response.getBalance());
        assertEquals("SWP-TEST50", response.getWalletId());
        assertEquals("USD", response.getCurrency());
    }

    @Test
    @DisplayName("Should successfully process simulated top-up and credit wallet")
    void testTopUpSuccess() {
        TopUpRequest request = TopUpRequest.builder()
                .amount(new BigDecimal("500.00"))
                .paymentMethod("VIRTUAL_TEST_CARD")
                .description("Simulated top-up")
                .build();

        when(walletRepository.findByUserEmail("sarah@smartpay.com")).thenReturn(Optional.of(testWallet));
        when(walletRepository.findByIdForUpdate(50L)).thenReturn(Optional.of(testWallet));
        when(walletRepository.save(any(Wallet.class))).thenAnswer(invocation -> invocation.getArgument(0));

        WalletResponse response = walletService.topUpBalance("sarah@smartpay.com", request);

        assertNotNull(response);
        assertEquals(new BigDecimal("700.00"), response.getBalance());
        verify(transactionRepository, times(1)).save(any(Transaction.class));
        verify(walletRepository, times(1)).save(testWallet);
    }

    @Test
    @DisplayName("Should reject top-up with zero or negative amount")
    void testTopUpInvalidAmount() {
        TopUpRequest request = TopUpRequest.builder()
                .amount(new BigDecimal("0.00"))
                .build();

        when(walletRepository.findByUserEmail("sarah@smartpay.com")).thenReturn(Optional.of(testWallet));
        when(walletRepository.findByIdForUpdate(50L)).thenReturn(Optional.of(testWallet));

        assertThrows(BadRequestException.class, () ->
                walletService.topUpBalance("sarah@smartpay.com", request)
        );
    }
}

