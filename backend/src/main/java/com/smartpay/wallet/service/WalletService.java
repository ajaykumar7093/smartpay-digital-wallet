package com.smartpay.wallet.service;

import com.smartpay.wallet.dto.request.TopUpRequest;
import com.smartpay.wallet.dto.response.BalanceResponse;
import com.smartpay.wallet.dto.response.WalletResponse;

public interface WalletService {
    WalletResponse getWalletByUserEmail(String userEmail);
    BalanceResponse getBalanceByUserEmail(String userEmail);
    WalletResponse topUpBalance(String userEmail, TopUpRequest request);
}

