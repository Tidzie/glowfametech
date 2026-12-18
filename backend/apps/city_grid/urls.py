from django.urls import path
from apps.city_grid.views import (
    PropertyListCreateView,
    PropertyDetailView,
    RoomUnitCreateView,
    BookingListCreateView
)

urlpatterns = [
    path('properties/', PropertyListCreateView.as_view(), name='property-list'),
    path('properties/<uuid:pk>/', PropertyDetailView.as_view(), name='property-detail'),
    path('units/', RoomUnitCreateView.as_view(), name='room-unit-create'),
    path('bookings/', BookingListCreateView.as_view(), name='accommodation-booking-list'),
]
