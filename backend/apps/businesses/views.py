from rest_framework import generics, permissions
from apps.businesses.models import BusinessProfile, CollaborationBrief, BriefApplication
from apps.businesses.serializers import (
    BusinessProfileSerializer,
    CollaborationBriefSerializer,
    BriefApplicationSerializer
)

class BusinessProfileListCreateView(generics.ListCreateAPIView):
    queryset = BusinessProfile.objects.all().prefetch_related('briefs')
    serializer_class = BusinessProfileSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]


class BusinessProfileDetailView(generics.RetrieveUpdateAPIView):
    queryset = BusinessProfile.objects.all().prefetch_related('briefs')
    serializer_class = BusinessProfileSerializer

    def get_permissions(self):
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]


class CollaborationBriefListCreateView(generics.ListCreateAPIView):
    queryset = CollaborationBrief.objects.all().select_related('business', 'target_category').prefetch_related('applications')
    serializer_class = CollaborationBriefSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]


class BriefApplicationCreateView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = BriefApplicationSerializer

    def perform_create(self, serializer):
        serializer.save(applicant=self.request.user)
