from rest_framework import serializers
from django.utils import timezone
from apps.finance.models import FinancialTransaction, AgentCashCollection

class FinancialTransactionSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(source='user.email', read_only=True)

    class Meta:
        model = FinancialTransaction
        fields = [
            'id', 'user', 'user_email', 'transaction_type', 'amount', 'currency',
            'channel', 'status', 'reference_id', 'created_at'
        ]
        read_only_fields = ['id', 'user', 'user_email', 'created_at']


class AgentCashCollectionSerializer(serializers.ModelSerializer):
    agent_email = serializers.EmailField(source='agent.email', read_only=True)
    verified_by_email = serializers.EmailField(source='verified_by.email', read_only=True)

    class Meta:
        model = AgentCashCollection
        fields = [
            'id', 'agent', 'agent_email', 'transaction', 'amount_reported', 'currency',
            'receipt_number', 'agent_location', 'proof_photo_url', 'verification_status',
            'verified_by', 'verified_by_email', 'reconciled_at', 'audit_notes', 'created_at'
        ]
        read_only_fields = ['id', 'agent', 'agent_email', 'verified_by', 'verified_by_email', 'reconciled_at', 'created_at']


class VerifyAgentCashSerializer(serializers.Serializer):
    verification_status = serializers.ChoiceField(choices=['APPROVED', 'REJECTED'])
    audit_notes = serializers.CharField(required=False, allow_blank=True)
