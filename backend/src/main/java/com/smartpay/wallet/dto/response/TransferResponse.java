package com.smartpay.wallet.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransferResponse {
    private String referenceId;
    private BigDecimal amount;
    private BigDecimal fee;
    private BigDecimal remainingBalance;
    private String transactionStatus;
    private String transactionType;
    private String senderEmail;
    private String senderWalletId;
    private String receiverEmail;
    private String receiverWalletId;
    private String receiverName;
    private String description;
    private LocalDateTime timestamp;
}

