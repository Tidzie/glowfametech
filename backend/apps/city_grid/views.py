from rest_framework import generics, permissions
from django.db.models import Q
from apps.city_grid.models import AccommodationProperty, RoomUnit, AccommodationBooking
from apps.city_grid.serializers import (
    AccommodationPropertySerializer,
    RoomUnitSerializer,
    AccommodationBookingSerializer
)

class PropertyListCreateView(generics.ListCreateAPIView):
    queryset = AccommodationProperty.objects.filter(is_active=True).select_related('host').prefetch_related('room_units')
    serializer_class = AccommodationPropertySerializer

    def perform_create(self, serializer):
        serializer.save(host=self.request.user)

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]


class PropertyDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.AllowAny]
    queryset = AccommodationProperty.objects.filter(is_active=True).select_related('host').prefetch_related('room_units')
    serializer_class = AccommodationPropertySerializer


class RoomUnitCreateView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = RoomUnitSerializer


class BookingListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AccommodationBookingSerializer

    def get_queryset(self):
        user = self.request.user
        return AccommodationBooking.objects.filter(
            Q(guest=user) | Q(property__host=user)
        ).select_related('property', 'unit', 'guest')
