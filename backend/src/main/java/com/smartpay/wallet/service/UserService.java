package com.smartpay.wallet.service;

import com.smartpay.wallet.dto.request.ChangePasswordRequest;
import com.smartpay.wallet.dto.request.UpdateProfileRequest;
import com.smartpay.wallet.dto.response.UserProfileResponse;

public interface UserService {
    UserProfileResponse getUserProfile(String email);
    UserProfileResponse updateUserProfile(String email, UpdateProfileRequest request);
    void changePassword(String email, ChangePasswordRequest request);
}

