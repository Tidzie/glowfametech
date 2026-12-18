from django.db import models
from django.conf import settings
from apps.core.models import BaseAuditableModel

class PointsLedger(BaseAuditableModel):
    """Immutable double-entry points ledger entry."""
    class SourceType(models.TextChoices):
        TASK_COMPLETION = 'TASK_COMPLETION', 'Verified Task Completion'
        PURCHASE_BONUS = 'PURCHASE_BONUS', 'Ecosystem Purchase Loyalty'
        COMMUNITY_CONTRIBUTION = 'COMMUNITY_CONTRIBUTION', 'Community Milestone Support'
        REDEMPTION = 'REDEMPTION', 'Reward / Discount Redemption'
        ADMIN_ADJUSTMENT = 'ADMIN_ADJUSTMENT', 'Authorized Adjustment'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='points_ledger')
    points = models.IntegerField(help_text="Positive for awards, negative for deductions.")
    balance_after = models.PositiveIntegerField()
    source_type = models.CharField(max_length=30, choices=SourceType.choices)
    description = models.CharField(max_length=255)
    reference_id = models.CharField(max_length=150, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.email}: {self.points:+d} pts ({self.source_type}) -> Balance: {self.balance_after}"


class Coupon(BaseAuditableModel):
    """Discount coupon validated server-side."""
    class DiscountType(models.TextChoices):
        PERCENTAGE = 'PERCENTAGE', 'Percentage Discount'
        FIXED_AMOUNT = 'FIXED_AMOUNT', 'Fixed Currency Amount'

    code = models.CharField(max_length=50, unique=True)
    discount_type = models.CharField(max_length=20, choices=DiscountType.choices, default=DiscountType.PERCENTAGE)
    discount_value = models.DecimalField(max_digits=12, decimal_places=2)
    min_purchase = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    max_redemptions = models.PositiveIntegerField(default=100)
    redemptions_count = models.PositiveIntegerField(default=0)
    valid_until = models.DateField(null=True, blank=True)
    is_active = models.BooleanField(default=True)

    def is_valid(self, amount):
        if not self.is_active:
            return False, "Coupon is inactive."
        if self.redemptions_count >= self.max_redemptions:
            return False, "Coupon usage limit reached."
        if amount < self.min_purchase:
            return False, f"Minimum purchase of ${self.min_purchase} required."
        return True, "Valid"

    def __str__(self):
        return f"{self.code} ({self.discount_value} {self.discount_type})"


class RewardTask(BaseAuditableModel):
    """Verifiable task that awards points or eligible benefits."""
    title = models.CharField(max_length=200)
    description = models.TextField()
    evidence_instructions = models.TextField()
    points_reward = models.PositiveIntegerField(default=50)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.title} (+{self.points_reward} pts)"


class TaskSubmission(BaseAuditableModel):
    """User submission of task evidence awaiting reviewer approval."""
    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Pending Verification'
        APPROVED = 'APPROVED', 'Approved & Points Issued'
        REJECTED = 'REJECTED', 'Declined'

    task = models.ForeignKey(RewardTask, on_delete=models.CASCADE, related_name='submissions')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='task_submissions')
    evidence_url = models.URLField(max_length=1000, blank=True)
    notes = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    verified_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='verified_tasks')

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.email} -> {self.task.title} ({self.status})"
