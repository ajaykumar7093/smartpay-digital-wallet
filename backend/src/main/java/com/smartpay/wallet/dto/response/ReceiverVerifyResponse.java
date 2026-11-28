package com.smartpay.wallet.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReceiverVerifyResponse {
    private boolean exists;
    private String receiverFullName;
    private String receiverEmail;
    private String receiverWalletId;
    private String message;
}

