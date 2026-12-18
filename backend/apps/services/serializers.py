from rest_framework import serializers
from apps.services.models import ServiceListing, ServiceBooking

class ServiceListingSerializer(serializers.ModelSerializer):
    provider_email = serializers.EmailField(source='provider.email', read_only=True)

    class Meta:
        model = ServiceListing
        fields = [
            'id', 'provider', 'provider_email', 'title', 'category', 'description',
            'price', 'pricing_unit', 'currency', 'location_city', 'is_available', 'created_at'
        ]
        read_only_fields = ['id', 'provider', 'provider_email', 'created_at']


class ServiceBookingSerializer(serializers.ModelSerializer):
    service_title = serializers.CharField(source='service.title', read_only=True)
    client_email = serializers.EmailField(source='client.email', read_only=True)
    provider_email = serializers.EmailField(source='service.provider.email', read_only=True)

    class Meta:
        model = ServiceBooking
        fields = [
            'id', 'service', 'service_title', 'client', 'client_email', 'provider_email',
            'booking_date', 'time_slot', 'status', 'total_fee', 'notes', 'created_at'
        ]
        read_only_fields = ['id', 'client', 'client_email', 'service_title', 'provider_email', 'created_at']
