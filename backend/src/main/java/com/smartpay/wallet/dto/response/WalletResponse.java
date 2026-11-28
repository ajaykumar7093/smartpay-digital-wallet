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
public class WalletResponse {
    private Long id;
    private String walletId;
    private BigDecimal balance;
    private String currency;
    private String walletStatus;
    private Long userId;
    private String userFullName;
    private String userEmail;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

