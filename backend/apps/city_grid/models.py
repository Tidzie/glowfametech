from django.db import models
from django.conf import settings
from apps.core.models import BaseAuditableModel

class AccommodationProperty(BaseAuditableModel):
    """Accommodation properties listed on City Grid."""
    class PropertyType(models.TextChoices):
        LODGE = 'LODGE', 'Safari / Nature Lodge'
        VILLA = 'VILLA', 'Private Villa'
        BED_AND_BREAKFAST = 'B_AND_B', 'Bed & Breakfast'
        GUESTHOUSE = 'GUESTHOUSE', 'Guesthouse'
        HOTEL = 'HOTEL', 'Hotel'
        RESORT = 'RESORT', 'Resort'
        APARTMENT = 'APARTMENT', 'Serviced Apartment'

    host = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='properties')
    name = models.CharField(max_length=255)
    property_type = models.CharField(max_length=30, choices=PropertyType.choices, default=PropertyType.GUESTHOUSE)
    description = models.TextField()
    address = models.CharField(max_length=255)
    city = models.CharField(max_length=100, default='Harare')
    country = models.CharField(max_length=100, default='Zimbabwe')
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    amenities = models.JSONField(default=list, blank=True)
    rules = models.JSONField(default=list, blank=True)
    photos = models.JSONField(default=list, blank=True)
    check_in_time = models.CharField(max_length=50, default='14:00')
    check_out_time = models.CharField(max_length=50, default='10:00')
    cancellation_policy = models.TextField(default='Free cancellation up to 48 hours before check-in.')
    is_verified = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name_plural = 'Accommodation Properties'
        ordering = ['-is_verified', 'name']

    def __str__(self):
        return f"{self.name} ({self.city}) - {self.property_type}"


class RoomUnit(BaseAuditableModel):
    """Specific room or unit configuration within an accommodation property."""
    property = models.ForeignKey(AccommodationProperty, on_delete=models.CASCADE, related_name='room_units')
    unit_name = models.CharField(max_length=150)
    capacity = models.PositiveIntegerField(default=2)
    base_rate_per_night = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=10, default='USD')
    total_quantity = models.PositiveIntegerField(default=1)

    def __str__(self):
        return f"{self.unit_name} at {self.property.name} (${self.base_rate_per_night}/night)"


class AccommodationBooking(BaseAuditableModel):
    """Guest reservation with strict date-based collision prevention."""
    class Status(models.TextChoices):
        REQUESTED = 'REQUESTED', 'Requested / Pending Host Approval'
        CONFIRMED = 'CONFIRMED', 'Confirmed & Reserved'
        CANCELLED = 'CANCELLED', 'Cancelled'
        COMPLETED = 'COMPLETED', 'Stay Completed'

    property = models.ForeignKey(AccommodationProperty, on_delete=models.CASCADE, related_name='bookings')
    unit = models.ForeignKey(RoomUnit, on_delete=models.CASCADE, related_name='bookings')
    guest = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='accommodation_bookings')
    check_in_date = models.DateField()
    check_out_date = models.DateField()
    guests_count = models.PositiveIntegerField(default=1)
    total_nights = models.PositiveIntegerField()
    total_price = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=10, default='USD')
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.REQUESTED)
    special_requests = models.TextField(blank=True)

    class Meta:
        ordering = ['-check_in_date']

    def __str__(self):
        return f"Booking {self.property.name} by {self.guest.email} ({self.check_in_date} to {self.check_out_date})"
