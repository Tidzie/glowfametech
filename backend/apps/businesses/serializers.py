from rest_framework import serializers
from apps.businesses.models import BusinessProfile, CollaborationBrief, BriefApplication
from apps.creative.serializers import CreativeCategorySerializer

class BusinessProfileSerializer(serializers.ModelSerializer):
    owner_email = serializers.EmailField(source='user.email', read_only=True)
    briefs_count = serializers.IntegerField(source='briefs.count', read_only=True)

    class Meta:
        model = BusinessProfile
        fields = [
            'id', 'owner_email', 'company_name', 'registration_number', 'tax_number',
            'industry_category', 'description', 'website', 'logo_url', 'is_verified',
            'contact_phone', 'contact_email', 'city', 'country', 'briefs_count', 'created_at'
        ]
        read_only_fields = ['id', 'owner_email', 'is_verified', 'briefs_count', 'created_at']


class CollaborationBriefSerializer(serializers.ModelSerializer):
    business_name = serializers.CharField(source='business.company_name', read_only=True)
    business_logo = serializers.URLField(source='business.logo_url', read_only=True)
    target_category_detail = CreativeCategorySerializer(source='target_category', read_only=True)
    applications_count = serializers.IntegerField(source='applications.count', read_only=True)

    class Meta:
        model = CollaborationBrief
        fields = [
            'id', 'business', 'business_name', 'business_logo', 'title', 'description',
            'target_category', 'target_category_detail', 'budget', 'currency', 'deadline',
            'status', 'applications_count', 'created_at'
        ]
        read_only_fields = ['id', 'business_name', 'business_logo', 'applications_count', 'created_at']


class BriefApplicationSerializer(serializers.ModelSerializer):
    applicant_email = serializers.EmailField(source='applicant.email', read_only=True)

    class Meta:
        model = BriefApplication
        fields = ['id', 'brief', 'applicant', 'applicant_email', 'pitch', 'portfolio_links', 'proposed_rate', 'status', 'created_at']
        read_only_fields = ['id', 'applicant', 'applicant_email', 'status', 'created_at']
