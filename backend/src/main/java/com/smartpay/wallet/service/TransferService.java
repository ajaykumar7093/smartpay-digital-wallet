package com.smartpay.wallet.service;

import com.smartpay.wallet.dto.request.TransferRequest;
import com.smartpay.wallet.dto.response.ReceiverVerifyResponse;
import com.smartpay.wallet.dto.response.TransferResponse;

public interface TransferService {
    ReceiverVerifyResponse verifyReceiver(String senderEmail, String receiverIdentifier);
    TransferResponse transferMoney(String senderEmail, TransferRequest request);
}

