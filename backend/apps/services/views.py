from rest_framework import generics, permissions
from apps.services.models import ServiceListing, ServiceBooking
from apps.services.serializers import ServiceListingSerializer, ServiceBookingSerializer

class ServiceListingListCreateView(generics.ListCreateAPIView):
    queryset = ServiceListing.objects.filter(is_available=True).select_related('provider')
    serializer_class = ServiceListingSerializer

    def perform_create(self, serializer):
        serializer.save(provider=self.request.user)

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]


class ServiceListingDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.AllowAny]
    queryset = ServiceListing.objects.filter(is_available=True).select_related('provider')
    serializer_class = ServiceListingSerializer


class ServiceBookingListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ServiceBookingSerializer

    def get_queryset(self):
        user = self.request.user
        return ServiceBooking.objects.filter(models.Q(client=user) | models.Q(service__provider=user)).select_related('service', 'client')

    def perform_create(self, serializer):
        service = serializer.validated_data['service']
        serializer.save(client=self.request.user, total_fee=service.price)
