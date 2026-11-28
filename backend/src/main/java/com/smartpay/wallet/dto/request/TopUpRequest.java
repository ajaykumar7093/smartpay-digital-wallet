package com.smartpay.wallet.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TopUpRequest {

    @NotNull(message = "Top-up amount is required")
    @DecimalMin(value = "1.00", message = "Minimum top-up amount is $1.00")
    @DecimalMax(value = "50000.00", message = "Maximum single top-up amount is $50,000.00")
    private BigDecimal amount;

    @Builder.Default
    private String paymentMethod = "SIMULATED_TEST_CARD";

    private String description;
}

