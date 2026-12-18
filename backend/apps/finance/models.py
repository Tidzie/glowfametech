from django.db import models
from django.conf import settings
from apps.core.models import BaseAuditableModel

class FinancialTransaction(BaseAuditableModel):
    """Immutable financial ledger transaction record."""
    class TransactionType(models.TextChoices):
        ORDER_PAYMENT = 'ORDER_PAYMENT', 'Product Order Payment'
        ACCOMMODATION_BOOKING = 'ACCOMMODATION_BOOKING', 'Accommodation Booking'
        SERVICE_BOOKING = 'SERVICE_BOOKING', 'Service / Errand Booking'
        SEEDING_CONTRIBUTION = 'SEEDING_CONTRIBUTION', 'Project Seeding Contribution'
        AFFILIATE_COMMISSION = 'AFFILIATE_COMMISSION', 'Affiliate Commission Payout'
        PLATFORM_FEE = 'PLATFORM_FEE', 'Platform Transaction Fee'

    class Channel(models.TextChoices):
        ECOCASH = 'ECOCASH', 'EcoCash Zimbabwe'
        ONEMONEY = 'ONEMONEY', 'OneMoney Zimbabwe'
        PAYNOW = 'PAYNOW', 'Paynow Zimbabwe'
        CARD = 'CARD', 'Debit / Credit Card (Visa/Mastercard)'
        INNBUCKS = 'INNBUCKS', 'InnBucks'
        AGENT_CASH = 'AGENT_CASH', 'Physical Agent Cash Collection'

    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Pending Verification'
        VERIFIED = 'VERIFIED', 'Verified / Completed'
        FAILED = 'FAILED', 'Failed'
        REVERSED = 'REVERSED', 'Reversed / Refunded'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='financial_transactions')
    transaction_type = models.CharField(max_length=30, choices=TransactionType.choices)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=10, default='USD')
    channel = models.CharField(max_length=20, choices=Channel.choices)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    reference_id = models.CharField(max_length=150, unique=True)
    gateway_response = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.reference_id} - ${self.amount} {self.currency} ({self.channel}) [{self.status}]"


class AgentCashCollection(BaseAuditableModel):
    """Cash reported by authorized physical collection agents awaiting Finance verification."""
    class VerificationStatus(models.TextChoices):
        PENDING = 'PENDING', 'Pending Finance Review'
        APPROVED = 'APPROVED', 'Verified & Reconciled'
        REJECTED = 'REJECTED', 'Discrepancy / Rejected'

    agent = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='cash_collections')
    transaction = models.OneToOneField(FinancialTransaction, on_delete=models.CASCADE, related_name='agent_record')
    amount_reported = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=10, default='USD')
    receipt_number = models.CharField(max_length=100)
    agent_location = models.CharField(max_length=150)
    proof_photo_url = models.URLField(max_length=1000, blank=True)
    verification_status = models.CharField(max_length=20, choices=VerificationStatus.choices, default=VerificationStatus.PENDING)
    verified_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='verified_agent_collections')
    reconciled_at = models.DateTimeField(null=True, blank=True)
    audit_notes = models.TextField(blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Receipt #{self.receipt_number} by Agent {self.agent.email} (${self.amount_reported}) [{self.verification_status}]"
