from django.db import models
from django.conf import settings
from apps.core.models import BaseAuditableModel

class ServiceListing(BaseAuditableModel):
    """Professional services, creative sessions, errands, and event hires."""
    class PricingUnit(models.TextChoices):
        HOURLY = 'HOURLY', 'Per Hour'
        FIXED = 'FIXED', 'Fixed Project Rate'
        DAILY = 'DAILY', 'Per Day'
        TASK = 'TASK', 'Per Task / Errand'

    provider = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='services')
    title = models.CharField(max_length=200)
    category = models.CharField(max_length=100, default='Photography & Videography')
    description = models.TextField()
    price = models.DecimalField(max_digits=12, decimal_places=2)
    pricing_unit = models.CharField(max_length=20, choices=PricingUnit.choices, default=PricingUnit.HOURLY)
    currency = models.CharField(max_length=10, default='USD')
    location_city = models.CharField(max_length=100, default='Harare')
    is_available = models.BooleanField(default=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} by {self.provider.email} (${self.price} {self.pricing_unit})"


class ServiceBooking(BaseAuditableModel):
    """Booking request between client and service provider."""
    class Status(models.TextChoices):
        REQUESTED = 'REQUESTED', 'Requested'
        CONFIRMED = 'CONFIRMED', 'Confirmed by Provider'
        COMPLETED = 'COMPLETED', 'Completed'
        CANCELLED = 'CANCELLED', 'Cancelled'

    service = models.ForeignKey(ServiceListing, on_delete=models.CASCADE, related_name='bookings')
    client = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='service_bookings')
    booking_date = models.DateField()
    time_slot = models.CharField(max_length=100, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.REQUESTED)
    total_fee = models.DecimalField(max_digits=12, decimal_places=2)
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ['-booking_date']

    def __str__(self):
        return f"Booking {self.service.title} on {self.booking_date} ({self.status})"
