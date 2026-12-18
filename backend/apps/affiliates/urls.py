from django.urls import path
from apps.affiliates.views import (
    MyAffiliateAccountView,
    AffiliateCommissionQueueView,
    VerifyAffiliateCommissionView,
    RequestAffiliatePayoutView,
)

urlpatterns = [
    path('me/', MyAffiliateAccountView.as_view(), name='affiliate-me'),
    path('queue/', AffiliateCommissionQueueView.as_view(), name='affiliate-commission-queue'),
    path('commissions/<uuid:pk>/verify/', VerifyAffiliateCommissionView.as_view(), name='affiliate-commission-verify'),
    path('payout-request/', RequestAffiliatePayoutView.as_view(), name='affiliate-payout-request'),
]
