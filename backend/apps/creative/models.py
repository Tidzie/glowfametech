from django.db import models
from django.conf import settings
from django.utils.text import slugify
from apps.core.models import BaseAuditableModel, TimeStampedModel

class CreativeCategory(TimeStampedModel):
    """Configurable creative categories (Modelling, Music, Acting, Videography, etc.)."""
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True, blank=True)
    description = models.TextField(blank=True)
    icon = models.CharField(max_length=50, blank=True, default='Sparkles')
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name_plural = 'Creative Categories'
        ordering = ['name']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class CreativeProfile(BaseAuditableModel):
    """Talent discovery profile linked directly to a unified User account."""
    class ExperienceLevel(models.TextChoices):
        EMERGING = 'EMERGING', 'Emerging Talent'
        INTERMEDIATE = 'INTERMEDIATE', 'Mid-Level Professional'
        ESTABLISHED = 'ESTABLISHED', 'Established / Veteran'

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='creative_profile')
    category = models.ForeignKey(CreativeCategory, on_delete=models.SET_NULL, null=True, related_name='creatives')
    stage_name = models.CharField(max_length=150)
    headline = models.CharField(max_length=255, blank=True)
    biography = models.TextField(blank=True)
    experience_level = models.CharField(max_length=20, choices=ExperienceLevel.choices, default=ExperienceLevel.EMERGING)
    skills = models.JSONField(default=list, blank=True)
    hourly_rate = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    currency = models.CharField(max_length=10, default='USD')
    location_city = models.CharField(max_length=100, default='Harare')
    is_available_for_hire = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)

    class Meta:
        ordering = ['-is_featured', '-created_at']

    def __str__(self):
        return f"{self.stage_name} ({self.category.name if self.category else 'General'})"


class PortfolioItem(BaseAuditableModel):
    """Media portfolio item: photos, showreels, audio samples, or press kits."""
    class MediaType(models.TextChoices):
        IMAGE = 'IMAGE', 'Photograph / Image'
        VIDEO = 'VIDEO', 'Showreel / Video'
        AUDIO = 'AUDIO', 'Audio Track / Sample'
        DOCUMENT = 'DOCUMENT', 'Resume / Document'

    creative_profile = models.ForeignKey(CreativeProfile, on_delete=models.CASCADE, related_name='portfolio_items')
    media_type = models.CharField(max_length=20, choices=MediaType.choices, default=MediaType.IMAGE)
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    media_url = models.URLField(max_length=1000)
    thumbnail_url = models.URLField(max_length=1000, blank=True)
    is_featured = models.BooleanField(default=False)

    class Meta:
        ordering = ['-is_featured', '-created_at']

    def __str__(self):
        return f"{self.title} - {self.creative_profile.stage_name}"


class CastingCall(BaseAuditableModel):
    """Auditions, casting calls, or creative opportunity briefs."""
    class Status(models.TextChoices):
        DRAFT = 'DRAFT', 'Draft'
        OPEN = 'OPEN', 'Open for Applications'
        REVIEWING = 'REVIEWING', 'Reviewing Applications'
        CLOSED = 'CLOSED', 'Closed'

    posted_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='casting_calls')
    title = models.CharField(max_length=255)
    description = models.TextField()
    category = models.ForeignKey(CreativeCategory, on_delete=models.SET_NULL, null=True, related_name='casting_calls')
    budget = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    currency = models.CharField(max_length=10, default='USD')
    location = models.CharField(max_length=150, default='Harare')
    deadline = models.DateTimeField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.OPEN)

    def __str__(self):
        return f"{self.title} ({self.status})"


class CastingApplication(BaseAuditableModel):
    """Application submitted by a creative to a casting call."""
    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Pending Review'
        SHORTLISTED = 'SHORTLISTED', 'Shortlisted'
        ACCEPTED = 'ACCEPTED', 'Accepted'
        REJECTED = 'REJECTED', 'Declined'

    casting_call = models.ForeignKey(CastingCall, on_delete=models.CASCADE, related_name='applications')
    creative = models.ForeignKey(CreativeProfile, on_delete=models.CASCADE, related_name='applications')
    pitch = models.TextField()
    requested_fee = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)

    class Meta:
        unique_together = ('casting_call', 'creative')

    def __str__(self):
        return f"{self.creative.stage_name} -> {self.casting_call.title}"
