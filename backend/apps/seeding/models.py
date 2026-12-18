from django.db import models
from django.conf import settings
from apps.core.models import BaseAuditableModel
from apps.projects.models import Project

class SeedingCampaign(BaseAuditableModel):
    """Community funding campaign attached to a verified creative/commercial project."""
    class Status(models.TextChoices):
        DRAFT = 'DRAFT', 'Draft'
        ACTIVE = 'ACTIVE', 'Active & Accepting Pledges'
        FUNDED = 'FUNDED', 'Successfully Funded'
        CLOSED = 'CLOSED', 'Campaign Closed'

    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='seeding_campaigns')
    title = models.CharField(max_length=255)
    pitch = models.TextField()
    intended_use_of_funds = models.TextField()
    funding_goal = models.DecimalField(max_digits=12, decimal_places=2)
    amount_pledged = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    amount_verified = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    currency = models.CharField(max_length=10, default='USD')
    deadline = models.DateField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)
    participant_benefits_note = models.TextField(blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} (Goal: ${self.funding_goal} | Verified: ${self.amount_verified})"


class SeedingPledge(BaseAuditableModel):
    """Auditable pledge record for community support."""
    class Status(models.TextChoices):
        PLEDGED = 'PLEDGED', 'Pledged (Promise of Support)'
        PAYMENT_SUBMITTED = 'PAYMENT_SUBMITTED', 'Payment Submitted for Verification'
        VERIFIED = 'VERIFIED', 'Verified Received by Finance'
        CANCELLED = 'CANCELLED', 'Cancelled'

    campaign = models.ForeignKey(SeedingCampaign, on_delete=models.CASCADE, related_name='pledges')
    backer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='seeding_pledges')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=10, default='USD')
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PLEDGED)
    reward_tier_note = models.CharField(max_length=255, blank=True)
    is_anonymous = models.BooleanField(default=False)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"${self.amount} to {self.campaign.title} ({self.status})"
