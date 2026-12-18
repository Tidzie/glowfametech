from rest_framework import generics, permissions
from apps.seeding.models import SeedingCampaign, SeedingPledge
from apps.seeding.serializers import SeedingCampaignSerializer, SeedingPledgeSerializer

class SeedingCampaignListCreateView(generics.ListCreateAPIView):
    queryset = SeedingCampaign.objects.filter(status=SeedingCampaign.Status.ACTIVE).select_related('project')
    serializer_class = SeedingCampaignSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]


class SeedingCampaignDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.AllowAny]
    queryset = SeedingCampaign.objects.all().select_related('project').prefetch_related('pledges')
    serializer_class = SeedingCampaignSerializer


class SeedingPledgeCreateView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SeedingPledgeSerializer

    def perform_create(self, serializer):
        pledge = serializer.save(backer=self.request.user)
        # Update pledged total (NOT verified cash)
        campaign = pledge.campaign
        campaign.amount_pledged += pledge.amount
        campaign.save(update_fields=['amount_pledged'])
