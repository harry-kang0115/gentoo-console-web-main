export const notFoundErrorCode = {
    email: {
        code: 'EMAIL_NOT_FOUND',
        message: 'general.toast.notFoundEmailError',
    },
    mallId: {
        code: 'MALL_ID_NOT_FOUND',
        message: 'general.toast.notFoundMallIdError',
    },
    plan: {
        code: 'PLAN_NOT_FOUND',
        message: 'general.toast.notFoundPlanError',
    },
    shop: {
        code: 'SHOP_NOT_FOUND',
        message: 'general.toast.notFoundShopError',
    },
    partner: {
        code: 'PARTNER_NOT_FOUND',
        message: 'general.toast.notFoundPartnerError',
    },
    subscription: {
        code: 'SUBSCRIPTION_NOT_FOUND',
        message: 'general.toast.notFoundSubscriptionError',
    }
}

export const badRequestErrorCode = {
    invalidPwdChange: {
        code: 'PASSWORD_CHANGE_INVALID_REQUEST',
        message: 'general.toast.invalidPwdChangeError',
    },
    pwdChangeExpired: {
        code: 'PASSWORD_CHANGE_EXPIRED',
        message: 'general.toast.pwdChangeExpiredError',
    },
    pwdChangeVerifyFailed: {
        code: 'PASSWORD_CHANGE_VERIFY_FAILED',
        message: 'general.toast.pwdChangeVerifyFailedError',
    },
    loginFailed: {
        code: 'LOGIN_FAILED',
        message: 'login.loginFailed',
    }
}

export const conflictErrorCode = {
    emailDuplicated: {
        code: 'EMAIL_DUPLICATED',
        message: 'signup.toast.emailDuplicatedError',
    },
    mallIdDuplicated: {
        code: 'MALL_ID_DUPLICATED',
        message: 'signup.toast.mallIdDuplicatedError',
    }
}

export const forbiddenErrorCode = {
    paymentAnnualChange: {
        code: 'PAYMENT_ANNUAL_CHANGE_REQUEST',
        message: 'settings.billing.toast.paymentAnnualChangeError',
    },
    paymentRefund: {
        code: 'PAYMENT_REFUND_EXCEED_AMOUNT',
        message: 'settings.billing.toast.paymentRefundExceedError',
    }
}

export const feCustomErrorCode = {
    loginFailedAfterSignup: {
        code: 'LOGIN_FAILED_AFTER_SIGNUP',
        message: 'login.loginFailedAfterSignup',
    },
    billingHistoryError: {
        code: 'BILLING_HISTORY_ERROR',
        message: 'settings.billing.toast.billingHistoryError',
    },
    usagePeriodError: {
        code: 'USAGE_PERIOD_ERROR',
        message: 'settings.usage.toast.usagePeriodError',
    },
    usageDataError: {
        code: 'USAGE_DATA_ERROR',
        message: 'settings.usage.toast.usageDataError',
    },
    dashboardDataError: {
        code: 'DASHBOARD_DATA_ERROR',
        message: 'dashboard.toast.dashboardDataError',
    },
    dashboardDownloadError: {
        code: 'DASHBOARD_DOWNLOAD_ERROR',
        message: 'dashboard.toast.dashboardDownloadError',
    },
    designModeDeployError: {
        code: 'DESIGN_MODE_DEPLOY_ERROR',
        message: 'designMode.toast.deployError',
    },
    designModeFetchError: {
        code: 'DESIGN_MODE_FETCH_ERROR',
        message: 'designMode.toast.fetchError',
    },
    guidelinesFetchError: {
        code: 'GUIDELINES_FETCH_ERROR',
        message: 'customPrompt.toast.guidelinesFetchError',
    },
    guidelinesUpdateError: {
        code: 'GUIDELINES_UPDATE_ERROR',
        message: 'customPrompt.toast.guidelinesUpdateError',
    },
    guidelinesDeleteError: {
        code: 'GUIDELINES_DELETE_ERROR',
        message: 'customPrompt.toast.guidelinesDeleteError',
    },
    signupV2Error: {
        code: 'SIGNUP_V2_ERROR',
        message: 'signupV2.toast.signupV2Error',
    },
}