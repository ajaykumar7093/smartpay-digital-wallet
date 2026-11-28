package com.smartpay.wallet.controller;

import com.smartpay.wallet.dto.request.TopUpRequest;
import com.smartpay.wallet.dto.response.ApiResponse;
import com.smartpay.wallet.dto.response.BalanceResponse;
import com.smartpay.wallet.dto.response.WalletResponse;
import com.smartpay.wallet.service.WalletService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/wallet")
@RequiredArgsConstructor
public class WalletController {

    private final WalletService walletService;

    @GetMapping
    public ResponseEntity<ApiResponse<WalletResponse>> getWallet(
            @AuthenticationPrincipal UserDetails userDetails) {
        WalletResponse response = walletService.getWalletByUserEmail(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Wallet details fetched successfully.", response));
    }

    @GetMapping("/balance")
    public ResponseEntity<ApiResponse<BalanceResponse>> getBalance(
            @AuthenticationPrincipal UserDetails userDetails) {
        BalanceResponse response = walletService.getBalanceByUserEmail(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Balance fetched successfully.", response));
    }

    @PostMapping("/top-up")
    public ResponseEntity<ApiResponse<WalletResponse>> topUpWallet(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody TopUpRequest request) {
        WalletResponse response = walletService.topUpBalance(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.success("Wallet top-up processed successfully.", response));
    }
}

