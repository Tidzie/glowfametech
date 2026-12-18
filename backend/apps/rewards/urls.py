from django.urls import path
from apps.rewards.views import (
    MyPointsLedgerView,
    RewardTaskListCreateView,
    TaskSubmissionListCreateView,
    VerifyTaskSubmissionView,
    CouponValidationView
)

urlpatterns = [
    path('points/', MyPointsLedgerView.as_view(), name='points-ledger-me'),
    path('tasks/', RewardTaskListCreateView.as_view(), name='reward-task-list'),
    path('submissions/', TaskSubmissionListCreateView.as_view(), name='task-submission-list'),
    path('submissions/<uuid:pk>/verify/', VerifyTaskSubmissionView.as_view(), name='task-submission-verify'),
    path('coupons/validate/', CouponValidationView.as_view(), name='coupon-validate'),
]
