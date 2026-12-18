from rest_framework import generics, permissions, status
from rest_framework.response import Response
from apps.creative.models import (
    CreativeCategory,
    CreativeProfile,
    PortfolioItem,
    CastingCall,
    CastingApplication
)
from apps.creative.serializers import (
    CreativeCategorySerializer,
    CreativeProfileSerializer,
    PortfolioItemSerializer,
    CastingCallSerializer,
    CastingApplicationSerializer
)

class CategoryListCreateView(generics.ListCreateAPIView):
    queryset = CreativeCategory.objects.filter(is_active=True)
    serializer_class = CreativeCategorySerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAdminUser()]
        return [permissions.AllowAny()]


class CreativeProfileListCreateView(generics.ListCreateAPIView):
    queryset = CreativeProfile.objects.all().select_related('user', 'category').prefetch_related('portfolio_items')
    serializer_class = CreativeProfileSerializer
    filterset_fields = ['category__slug', 'experience_level', 'is_available_for_hire', 'location_city']
    search_fields = ['stage_name', 'headline', 'biography', 'skills']

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]


class CreativeProfileDetailView(generics.RetrieveUpdateAPIView):
    queryset = CreativeProfile.objects.all().select_related('user', 'category').prefetch_related('portfolio_items')
    serializer_class = CreativeProfileSerializer

    def get_permissions(self):
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]


class PortfolioItemCreateView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PortfolioItemSerializer

    def perform_create(self, serializer):
        profile = self.request.user.creative_profile
        serializer.save(creative_profile=profile)


class CastingCallListCreateView(generics.ListCreateAPIView):
    queryset = CastingCall.objects.all().select_related('posted_by', 'category').prefetch_related('applications')
    serializer_class = CastingCallSerializer

    def perform_create(self, serializer):
        serializer.save(posted_by=self.request.user)

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]


class CastingApplicationCreateView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CastingApplicationSerializer

    def perform_create(self, serializer):
        profile = getattr(self.request.user, 'creative_profile', None)
        if not profile:
            raise permissions.exceptions.PermissionDenied("You must activate and create a Creative Profile first.")
        serializer.save(creative=profile)
