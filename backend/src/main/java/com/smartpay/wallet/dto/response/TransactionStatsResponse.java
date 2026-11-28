package com.smartpay.wallet.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransactionStatsResponse {
    private BigDecimal currentBalance;
    private BigDecimal totalReceived;
    private BigDecimal totalSent;
    private BigDecimal totalTopUp;
    private long totalTransactionsCount;
    private List<DailyActivityDto> recentActivities;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DailyActivityDto {
        private String date;
        private BigDecimal incoming;
        private BigDecimal outgoing;
    }
}

