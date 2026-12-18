from django.urls import path
from apps.services.views import (
    ServiceListingListCreateView,
    ServiceListingDetailView,
    ServiceBookingListCreateView
)

urlpatterns = [
    path('listings/', ServiceListingListCreateView.as_view(), name='service-listing-list'),
    path('listings/<uuid:pk>/', ServiceListingDetailView.as_view(), name='service-listing-detail'),
    path('bookings/', ServiceBookingListCreateView.as_view(), name='service-booking-list'),
]
