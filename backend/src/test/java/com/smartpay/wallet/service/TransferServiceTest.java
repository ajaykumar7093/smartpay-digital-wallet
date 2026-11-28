package com.smartpay.wallet.service;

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
import com.smartpay.wallet.service.impl.TransferServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TransferServiceTest {

    @Mock
    private WalletRepository walletRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private TransactionRepository transactionRepository;

    @InjectMocks
    private TransferServiceImpl transferService;

    private User senderUser;
    private User receiverUser;
    private Wallet senderWallet;
    private Wallet receiverWallet;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(transferService, "maxSingleTransfer", new BigDecimal("10000.00"));

        senderUser = User.builder()
                .id(1L)
                .fullName("Alice Sender")
                .email("alice@smartpay.com")
                .role(Role.ROLE_USER)
                .accountStatus(AccountStatus.ACTIVE)
                .build();

        senderWallet = Wallet.builder()
                .id(10L)
                .walletId("SWP-ALICE1")
                .user(senderUser)
                .balance(new BigDecimal("500.00"))
                .currency("USD")
                .walletStatus(WalletStatus.ACTIVE)
                .build();
        senderUser.setWallet(senderWallet);

        receiverUser = User.builder()
                .id(2L)
                .fullName("Bob Receiver")
                .email("bob@smartpay.com")
                .role(Role.ROLE_USER)
                .accountStatus(AccountStatus.ACTIVE)
                .build();

        receiverWallet = Wallet.builder()
                .id(20L)
                .walletId("SWP-BOB002")
                .user(receiverUser)
                .balance(new BigDecimal("100.00"))
                .currency("USD")
                .walletStatus(WalletStatus.ACTIVE)
                .build();
        receiverUser.setWallet(receiverWallet);
    }

    @Test
    @DisplayName("Should successfully transfer funds between two valid wallets")
    void testTransferMoneySuccess() {
        TransferRequest request = TransferRequest.builder()
                .receiverIdentifier("bob@smartpay.com")
                .amount(new BigDecimal("150.00"))
                .description("Split rent")
                .build();

        when(walletRepository.findByUserEmail("alice@smartpay.com")).thenReturn(Optional.of(senderWallet));
        when(walletRepository.findByUserEmail("bob@smartpay.com")).thenReturn(Optional.of(receiverWallet));

        // Lock ordering: sender (10) < receiver (20)
        when(walletRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(senderWallet));
        when(walletRepository.findByIdForUpdate(20L)).thenReturn(Optional.of(receiverWallet));

        TransferResponse response = transferService.transferMoney("alice@smartpay.com", request);

        assertNotNull(response);
        assertEquals(TransactionStatus.SUCCESS.name(), response.getTransactionStatus());
        assertEquals(new BigDecimal("150.00"), response.getAmount());
        assertEquals(new BigDecimal("350.00"), senderWallet.getBalance());
        assertEquals(new BigDecimal("250.00"), receiverWallet.getBalance());
        assertTrue(response.getReferenceId().startsWith("TXN-"));

        verify(walletRepository, times(1)).save(senderWallet);
        verify(walletRepository, times(1)).save(receiverWallet);
        verify(transactionRepository, times(1)).save(any(Transaction.class));
    }

    @Test
    @DisplayName("Should throw InsufficientBalanceException when sender lacks required funds")
    void testTransferMoneyInsufficientFunds() {
        TransferRequest request = TransferRequest.builder()
                .receiverIdentifier("bob@smartpay.com")
                .amount(new BigDecimal("999.00"))
                .build();

        when(walletRepository.findByUserEmail("alice@smartpay.com")).thenReturn(Optional.of(senderWallet));
        when(walletRepository.findByUserEmail("bob@smartpay.com")).thenReturn(Optional.of(receiverWallet));
        when(walletRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(senderWallet));
        when(walletRepository.findByIdForUpdate(20L)).thenReturn(Optional.of(receiverWallet));

        assertThrows(InsufficientBalanceException.class, () ->
                transferService.transferMoney("alice@smartpay.com", request)
        );

        // Verify balances were not altered
        assertEquals(new BigDecimal("500.00"), senderWallet.getBalance());
        assertEquals(new BigDecimal("100.00"), receiverWallet.getBalance());
        verify(transactionRepository, never()).save(any(Transaction.class));
    }

    @Test
    @DisplayName("Should prevent self-transfer when sender attempts to transfer to own email or wallet ID")
    void testPreventSelfTransfer() {
        TransferRequest request = TransferRequest.builder()
                .receiverIdentifier("alice@smartpay.com")
                .amount(new BigDecimal("50.00"))
                .build();

        when(walletRepository.findByUserEmail("alice@smartpay.com")).thenReturn(Optional.of(senderWallet));

        assertThrows(InvalidTransferException.class, () ->
                transferService.transferMoney("alice@smartpay.com", request)
        );
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when recipient does not exist")
    void testRecipientNotFound() {
        TransferRequest request = TransferRequest.builder()
                .receiverIdentifier("unknown@smartpay.com")
                .amount(new BigDecimal("50.00"))
                .build();

        when(walletRepository.findByUserEmail("alice@smartpay.com")).thenReturn(Optional.of(senderWallet));
        when(walletRepository.findByUserEmail("unknown@smartpay.com")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () ->
                transferService.transferMoney("alice@smartpay.com", request)
        );
    }

    @Test
    @DisplayName("Should throw DuplicateTransactionException if idempotency key already exists")
    void testDuplicateTransferPrevention() {
        TransferRequest request = TransferRequest.builder()
                .receiverIdentifier("bob@smartpay.com")
                .amount(new BigDecimal("25.00"))
                .idempotencyKey("IDEMP-KEY-999")
                .build();

        when(transactionRepository.existsByIdempotencyKey("IDEMP-KEY-999")).thenReturn(true);

        assertThrows(DuplicateTransactionException.class, () ->
                transferService.transferMoney("alice@smartpay.com", request)
        );

        verify(walletRepository, never()).findByIdForUpdate(anyLong());
    }

    @Test
    @DisplayName("Should verify valid receiver details")
    void testVerifyReceiverSuccess() {
        when(walletRepository.findByUserEmail("bob@smartpay.com")).thenReturn(Optional.of(receiverWallet));

        ReceiverVerifyResponse response = transferService.verifyReceiver("alice@smartpay.com", "bob@smartpay.com");

        assertTrue(response.isExists());
        assertEquals("Bob Receiver", response.getReceiverFullName());
        assertEquals("SWP-BOB002", response.getReceiverWalletId());
    }
}

