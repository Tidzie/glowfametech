from rest_framework import serializers
from apps.seeding.models import SeedingCampaign, SeedingPledge

class SeedingPledgeSerializer(serializers.ModelSerializer):
    backer_email = serializers.SerializerMethodField()

    class Meta:
        model = SeedingPledge
        fields = ['id', 'campaign', 'backer', 'backer_email', 'amount', 'currency', 'status', 'reward_tier_note', 'is_anonymous', 'created_at']
        read_only_fields = ['id', 'backer', 'backer_email', 'status', 'created_at']

    def get_backer_email(self, obj):
        if obj.is_anonymous:
            return 'Anonymous Supporter'
        return obj.backer.email


class SeedingCampaignSerializer(serializers.ModelSerializer):
    project_title = serializers.CharField(source='project.title', read_only=True)
    pledges_count = serializers.IntegerField(source='pledges.count', read_only=True)
    percent_funded = serializers.SerializerMethodField()

    class Meta:
        model = SeedingCampaign
        fields = [
            'id', 'project', 'project_title', 'title', 'pitch', 'intended_use_of_funds',
            'funding_goal', 'amount_pledged', 'amount_verified', 'currency', 'deadline',
            'status', 'participant_benefits_note', 'pledges_count', 'percent_funded', 'created_at'
        ]
        read_only_fields = ['id', 'amount_pledged', 'amount_verified', 'pledges_count', 'percent_funded', 'created_at']

    def get_percent_funded(self, obj):
        if obj.funding_goal > 0:
            return round((obj.amount_verified / obj.funding_goal) * 100, 1)
        return 0.0
