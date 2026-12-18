from rest_framework import serializers
from apps.creative.models import (
    CreativeCategory,
    CreativeProfile,
    PortfolioItem,
    CastingCall,
    CastingApplication
)

class CreativeCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = CreativeCategory
        fields = ['id', 'name', 'slug', 'description', 'icon', 'is_active']


class PortfolioItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = PortfolioItem
        fields = ['id', 'media_type', 'title', 'description', 'media_url', 'thumbnail_url', 'is_featured', 'created_at']


class CreativeProfileSerializer(serializers.ModelSerializer):
    category = CreativeCategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=CreativeCategory.objects.all(), source='category', write_only=True, required=False
    )
    portfolio_items = PortfolioItemSerializer(many=True, read_only=True)
    user_email = serializers.EmailField(source='user.email', read_only=True)

    class Meta:
        model = CreativeProfile
        fields = [
            'id', 'user_email', 'category', 'category_id', 'stage_name', 'headline',
            'biography', 'experience_level', 'skills', 'hourly_rate', 'currency',
            'location_city', 'is_available_for_hire', 'is_featured', 'portfolio_items',
            'created_at'
        ]
        read_only_fields = ['id', 'user_email', 'created_at']


class CastingCallSerializer(serializers.ModelSerializer):
    category = CreativeCategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=CreativeCategory.objects.all(), source='category', write_only=True, required=False
    )
    posted_by_email = serializers.EmailField(source='posted_by.email', read_only=True)
    applications_count = serializers.IntegerField(source='applications.count', read_only=True)

    class Meta:
        model = CastingCall
        fields = [
            'id', 'posted_by_email', 'title', 'description', 'category', 'category_id',
            'budget', 'currency', 'location', 'deadline', 'status', 'applications_count',
            'created_at'
        ]
        read_only_fields = ['id', 'posted_by_email', 'applications_count', 'created_at']


class CastingApplicationSerializer(serializers.ModelSerializer):
    creative = CreativeProfileSerializer(read_only=True)

    class Meta:
        model = CastingApplication
        fields = ['id', 'casting_call', 'creative', 'pitch', 'requested_fee', 'status', 'created_at']
        read_only_fields = ['id', 'creative', 'status', 'created_at']
