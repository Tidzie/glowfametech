from django.urls import path
from apps.finance.views import (
    FinancialTransactionListView,
    AgentCashSubmissionView,
    AgentCashVerificationQueueView,
    VerifyAgentCashView
)

urlpatterns = [
    path('transactions/', FinancialTransactionListView.as_view(), name='finance-transaction-list'),
    path('agent-cash/', AgentCashSubmissionView.as_view(), name='agent-cash-submit'),
    path('agent-cash/queue/', AgentCashVerificationQueueView.as_view(), name='agent-cash-queue'),
    path('agent-cash/<uuid:pk>/verify/', VerifyAgentCashView.as_view(), name='agent-cash-verify'),
]
