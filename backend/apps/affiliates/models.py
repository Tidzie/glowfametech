from django.db import models
from django.conf import settings
from apps.core.models import BaseAuditableModel

class AffiliateAccount(BaseAuditableModel):
    """Affiliate partner profile with unique tracking code."""
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='affiliate_account')
    referral_code = models.CharField(max_length=50, unique=True)
    commission_rate_percent = models.DecimalField(max_digits=5, decimal_places=2, default=5.00)
    total_earned = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    currency = models.CharField(max_length=10, default='USD')
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.user.email} (Code: {self.referral_code})"


class AffiliateCommission(BaseAuditableModel):
    """Qualifying transaction commission record."""
    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Pending Order Verification'
        APPROVED = 'APPROVED', 'Approved by Finance'
        PAID = 'PAID', 'Disbursed / Paid'
        REJECTED = 'REJECTED', 'Rejected / Invalid'

    affiliate = models.ForeignKey(AffiliateAccount, on_delete=models.CASCADE, related_name='commissions')
    reference_order_id = models.UUIDField(null=True, blank=True)
    transaction_amount = models.DecimalField(max_digits=12, decimal_places=2)
    commission_amount = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=10, default='USD')
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"${self.commission_amount} for {self.affiliate.referral_code} ({self.status})"
