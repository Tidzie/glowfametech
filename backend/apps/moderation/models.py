from django.db import models
from django.conf import settings
from apps.core.models import BaseAuditableModel, TimeStampedModel

class ModerationReport(BaseAuditableModel):
    """User complaints or safety reports for content review."""
    class TargetType(models.TextChoices):
        CREATIVE_PROFILE = 'CREATIVE_PROFILE', 'Creative Profile'
        BUSINESS_PROFILE = 'BUSINESS_PROFILE', 'Business Profile'
        PRODUCT = 'PRODUCT', 'Marketplace Product'
        PROPERTY = 'PROPERTY', 'City Grid Property'
        PROJECT = 'PROJECT', 'Project Collaboration'
        SEEDING = 'SEEDING', 'Seeding Campaign'

    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Pending Moderator Review'
        RESOLVED = 'RESOLVED', 'Resolved / Action Taken'
        DISMISSED = 'DISMISSED', 'Dismissed as Inapplicable'

    reported_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='filed_reports')
    target_type = models.CharField(max_length=30, choices=TargetType.choices)
    target_id = models.UUIDField()
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    resolved_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='resolved_reports')
    resolution_notes = models.TextField(blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Report on {self.target_type} ({self.status})"


class AuditLog(TimeStampedModel):
    """Immutable audit trail for compliance, security, and administrative actions."""
    id = models.BigAutoField(primary_key=True)
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='audit_actions')
    action = models.CharField(max_length=150)
    resource_type = models.CharField(max_length=100)
    resource_id = models.CharField(max_length=100)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    metadata = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        actor_email = self.actor.email if self.actor else 'System'
        return f"[{self.created_at}] {actor_email} -> {self.action} on {self.resource_type}:{self.resource_id}"
