package com.smartpay.wallet.controller;

import com.smartpay.wallet.dto.request.TransferRequest;
import com.smartpay.wallet.dto.response.ApiResponse;
import com.smartpay.wallet.dto.response.ReceiverVerifyResponse;
import com.smartpay.wallet.dto.response.TransferResponse;
import com.smartpay.wallet.service.TransferService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/transfers")
@RequiredArgsConstructor
public class TransferController {

    private final TransferService transferService;

    @GetMapping("/verify-receiver")
    public ResponseEntity<ApiResponse<ReceiverVerifyResponse>> verifyReceiver(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam("query") String query) {
        ReceiverVerifyResponse response = transferService.verifyReceiver(userDetails.getUsername(), query);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<TransferResponse>> transferMoney(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody TransferRequest request) {
        TransferResponse response = transferService.transferMoney(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.success("Transfer completed successfully.", response));
    }
}

