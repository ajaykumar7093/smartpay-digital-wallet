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
public class TransactionResponse {
    private Long id;
    private String referenceId;
    private BigDecimal amount;
    private BigDecimal fee;
    private String transactionType;
    private String transactionStatus;
    private String description;
    private String senderWalletId;
    private String senderEmail;
    private String senderName;
    private String receiverWalletId;
    private String receiverEmail;
    private String receiverName;
    private boolean isCredit;
    private LocalDateTime createdAt;
}

