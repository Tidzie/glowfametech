from django.urls import path
from apps.creative.views import (
    CategoryListCreateView,
    CreativeProfileListCreateView,
    CreativeProfileDetailView,
    PortfolioItemCreateView,
    CastingCallListCreateView,
    CastingApplicationCreateView
)

urlpatterns = [
    path('categories/', CategoryListCreateView.as_view(), name='creative-category-list'),
    path('profiles/', CreativeProfileListCreateView.as_view(), name='creative-profile-list'),
    path('profiles/<uuid:pk>/', CreativeProfileDetailView.as_view(), name='creative-profile-detail'),
    path('portfolio/', PortfolioItemCreateView.as_view(), name='creative-portfolio-create'),
    path('casting-calls/', CastingCallListCreateView.as_view(), name='casting-call-list'),
    path('casting-calls/<uuid:pk>/apply/', CastingApplicationCreateView.as_view(), name='casting-call-apply'),
]
