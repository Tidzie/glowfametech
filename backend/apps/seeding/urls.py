from django.urls import path
from apps.seeding.views import (
    SeedingCampaignListCreateView,
    SeedingCampaignDetailView,
    SeedingPledgeCreateView
)

urlpatterns = [
    path('campaigns/', SeedingCampaignListCreateView.as_view(), name='seeding-campaign-list'),
    path('campaigns/<uuid:pk>/', SeedingCampaignDetailView.as_view(), name='seeding-campaign-detail'),
    path('pledges/', SeedingPledgeCreateView.as_view(), name='seeding-pledge-create'),
]
