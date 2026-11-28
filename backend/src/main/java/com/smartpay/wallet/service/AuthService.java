package com.smartpay.wallet.service;

import com.smartpay.wallet.dto.request.LoginRequest;
import com.smartpay.wallet.dto.request.RegisterRequest;
import com.smartpay.wallet.dto.response.AuthResponse;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
}

