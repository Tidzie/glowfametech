from rest_framework import serializers
from apps.moderation.models import ModerationReport, AuditLog

class ModerationReportSerializer(serializers.ModelSerializer):
    reporter_email = serializers.EmailField(source='reported_by.email', read_only=True)
    resolved_by_email = serializers.EmailField(source='resolved_by.email', read_only=True)

    class Meta:
        model = ModerationReport
        fields = [
            'id', 'reported_by', 'reporter_email', 'target_type', 'target_id',
            'reason', 'status', 'resolved_by', 'resolved_by_email', 'resolution_notes', 'created_at'
        ]
        read_only_fields = ['id', 'reported_by', 'reporter_email', 'resolved_by', 'resolved_by_email', 'created_at']


class AuditLogSerializer(serializers.ModelSerializer):
    actor_email = serializers.EmailField(source='actor.email', read_only=True)

    class Meta:
        model = AuditLog
        fields = ['id', 'actor', 'actor_email', 'action', 'resource_type', 'resource_id', 'ip_address', 'metadata', 'created_at']
