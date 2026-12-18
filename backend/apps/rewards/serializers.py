from rest_framework import serializers
from apps.rewards.models import PointsLedger, Coupon, RewardTask, TaskSubmission

class PointsLedgerSerializer(serializers.ModelSerializer):
    class Meta:
        model = PointsLedger
        fields = ['id', 'points', 'balance_after', 'source_type', 'description', 'reference_id', 'created_at']


class CouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = ['id', 'code', 'discount_type', 'discount_value', 'min_purchase', 'valid_until', 'is_active']


class RewardTaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = RewardTask
        fields = ['id', 'title', 'description', 'evidence_instructions', 'points_reward', 'is_active']


class TaskSubmissionSerializer(serializers.ModelSerializer):
    task_title = serializers.CharField(source='task.title', read_only=True)
    points_reward = serializers.IntegerField(source='task.points_reward', read_only=True)

    class Meta:
        model = TaskSubmission
        fields = ['id', 'task', 'task_title', 'points_reward', 'evidence_url', 'notes', 'status', 'created_at']
        read_only_fields = ['id', 'status', 'created_at']


class VerifyTaskSubmissionSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=['APPROVED', 'REJECTED'])
