from django.db import models
from django.conf import settings
from apps.core.models import BaseAuditableModel

class Conversation(BaseAuditableModel):
    """Direct or group chat conversation thread."""
    participants = models.ManyToManyField(settings.AUTH_USER_MODEL, related_name='conversations')
    title = models.CharField(max_length=200, blank=True)
    is_group = models.BooleanField(default=False)

    class Meta:
        ordering = ['-updated_at']

    def __str__(self):
        return self.title or f"Chat ({self.participants.count()} members)"


class Message(BaseAuditableModel):
    """Message sent within a conversation."""
    conversation = models.ForeignKey(Conversation, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sent_messages')
    content = models.TextField()
    attachment_url = models.URLField(max_length=1000, blank=True)
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f"{self.sender.email}: {self.content[:30]}"


class Notification(BaseAuditableModel):
    """Transactional alert or update delivered to a user."""
    class NotificationType(models.TextChoices):
        ORDER = 'ORDER', 'Order Update'
        BOOKING = 'BOOKING', 'Booking Alert'
        REWARD = 'REWARD', 'Points & Reward Alert'
        AFFILIATE = 'AFFILIATE', 'Affiliate Commission'
        PROJECT = 'PROJECT', 'Project Collaboration'
        SYSTEM = 'SYSTEM', 'Platform Announcement'

    recipient = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=200)
    message = models.TextField()
    notification_type = models.CharField(max_length=20, choices=NotificationType.choices, default=NotificationType.SYSTEM)
    link_url = models.CharField(max_length=500, blank=True)
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Notification for {self.recipient.email}: {self.title}"
