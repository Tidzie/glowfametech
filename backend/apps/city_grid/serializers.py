from rest_framework import serializers
from datetime import date
from django.db.models import Q
from apps.city_grid.models import AccommodationProperty, RoomUnit, AccommodationBooking

class RoomUnitSerializer(serializers.ModelSerializer):
    class Meta:
        model = RoomUnit
        fields = ['id', 'property', 'unit_name', 'capacity', 'base_rate_per_night', 'currency', 'total_quantity']


class AccommodationPropertySerializer(serializers.ModelSerializer):
    host_email = serializers.EmailField(source='host.email', read_only=True)
    room_units = RoomUnitSerializer(many=True, read_only=True)

    class Meta:
        model = AccommodationProperty
        fields = [
            'id', 'host', 'host_email', 'name', 'property_type', 'description', 'address',
            'city', 'country', 'latitude', 'longitude', 'amenities', 'rules', 'photos',
            'check_in_time', 'check_out_time', 'cancellation_policy', 'is_verified', 'is_active',
            'room_units', 'created_at'
        ]
        read_only_fields = ['id', 'host', 'host_email', 'is_verified', 'created_at']


class AccommodationBookingSerializer(serializers.ModelSerializer):
    property_name = serializers.CharField(source='property.name', read_only=True)
    unit_name = serializers.CharField(source='unit.unit_name', read_only=True)
    guest_email = serializers.EmailField(source='guest.email', read_only=True)

    class Meta:
        model = AccommodationBooking
        fields = [
            'id', 'property', 'property_name', 'unit', 'unit_name', 'guest', 'guest_email',
            'check_in_date', 'check_out_date', 'guests_count', 'total_nights', 'total_price',
            'currency', 'status', 'special_requests', 'created_at'
        ]
        read_only_fields = ['id', 'guest', 'guest_email', 'property_name', 'unit_name', 'total_nights', 'total_price', 'created_at']

    def validate(self, attrs):
        check_in = attrs.get('check_in_date')
        check_out = attrs.get('check_out_date')
        unit = attrs.get('unit')

        if check_in and check_out:
            if check_in < date.today():
                raise serializers.ValidationError("Check-in date cannot be in the past.")
            if check_out <= check_in:
                raise serializers.ValidationError("Check-out date must be after check-in date.")

            # Validate date collision against confirmed reservations
            conflicts = AccommodationBooking.objects.filter(
                unit=unit,
                status=AccommodationBooking.Status.CONFIRMED,
                check_in_date__lt=check_out,
                check_out_date__gt=check_in
            ).count()

            if conflicts >= unit.total_quantity:
                raise serializers.ValidationError("This accommodation unit is fully booked for the selected dates.")

        return attrs

    def create(self, validated_data):
        guest = self.context['request'].user
        unit = validated_data['unit']
        prop = validated_data['property']
        check_in = validated_data['check_in_date']
        check_out = validated_data['check_out_date']

        total_nights = (check_out - check_in).days
        total_price = unit.base_rate_per_night * total_nights

        booking = AccommodationBooking.objects.create(
            guest=guest,
            total_nights=total_nights,
            total_price=total_price,
            currency=unit.currency,
            **validated_data
        )
        return booking
