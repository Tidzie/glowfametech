from django.db import models
from django.conf import settings
from apps.core.models import BaseAuditableModel
from apps.creative.models import CreativeCategory

class BusinessProfile(BaseAuditableModel):
    """Verified enterprise or brand profile operating within G.Empire."""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='business_profiles')
    company_name = models.CharField(max_length=200)
    registration_number = models.CharField(max_length=100, blank=True)
    tax_number = models.CharField(max_length=100, blank=True)
    industry_category = models.CharField(max_length=100, default='Retail & Commerce')
    description = models.TextField(blank=True)
    website = models.URLField(max_length=500, blank=True)
    logo_url = models.URLField(max_length=1000, blank=True)
    is_verified = models.BooleanField(default=False)
    contact_phone = models.CharField(max_length=50, blank=True)
    contact_email = models.EmailField(blank=True)
    city = models.CharField(max_length=100, default='Harare')
    country = models.CharField(max_length=100, default='Zimbabwe')

    class Meta:
        ordering = ['-is_verified', 'company_name']

    def __str__(self):
        return f"{self.company_name} ({'Verified' if self.is_verified else 'Unverified'})"


class CollaborationBrief(BaseAuditableModel):
    """Project brief or brand campaign published by a business for talent recruitment."""
    class Status(models.TextChoices):
        DRAFT = 'DRAFT', 'Draft'
        OPEN = 'OPEN', 'Open for Proposals'
        ACTIVE = 'ACTIVE', 'Active in Production'
        COMPLETED = 'COMPLETED', 'Completed'
        CANCELLED = 'CANCELLED', 'Cancelled'

    business = models.ForeignKey(BusinessProfile, on_delete=models.CASCADE, related_name='briefs')
    title = models.CharField(max_length=255)
    description = models.TextField()
    target_category = models.ForeignKey(CreativeCategory, on_delete=models.SET_NULL, null=True, blank=True, related_name='business_briefs')
    budget = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    currency = models.CharField(max_length=10, default='USD')
    deadline = models.DateTimeField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.OPEN)

    def __str__(self):
        return f"{self.title} - {self.business.company_name}"


class BriefApplication(BaseAuditableModel):
    """Proposal or application submitted by a user or creative to a business brief."""
    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Pending Review'
        ACCEPTED = 'ACCEPTED', 'Accepted'
        DECLINED = 'DECLINED', 'Declined'

    brief = models.ForeignKey(CollaborationBrief, on_delete=models.CASCADE, related_name='applications')
    applicant = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='brief_applications')
    pitch = models.TextField()
    portfolio_links = models.JSONField(default=list, blank=True)
    proposed_rate = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)

    class Meta:
        unique_together = ('brief', 'applicant')

    def __str__(self):
        return f"{self.applicant.email} -> {self.brief.title}"
