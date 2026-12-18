from rest_framework import serializers
from decimal import Decimal
from apps.affiliates.models import AffiliateAccount, AffiliateCommission

class AffiliateCommissionSerializer(serializers.ModelSerializer):
    affiliate_code = serializers.CharField(source='affiliate.referral_code', read_only=True)
    affiliate_email = serializers.EmailField(source='affiliate.user.email', read_only=True)

    class Meta:
        model = AffiliateCommission
        fields = [
            'id',
            'affiliate_code',
            'affiliate_email',
            'reference_order_id',
            'transaction_amount',
            'commission_amount',
            'currency',
            'status',
            'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class AffiliateAccountSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(source='user.email', read_only=True)
    commissions = AffiliateCommissionSerializer(many=True, read_only=True)

    class Meta:
        model = AffiliateAccount
        fields = [
            'id',
            'user_email',
            'referral_code',
            'commission_rate_percent',
            'total_earned',
            'currency',
            'is_active',
            'commissions',
            'created_at'
        ]
        read_only_fields = ['id', 'user_email', 'total_earned', 'created_at']


class VerifyAffiliateCommissionSerializer(serializers.Serializer):
    verification_status = serializers.ChoiceField(choices=['APPROVED', 'REJECTED'])
    audit_notes = serializers.CharField(required=False, allow_blank=True)


class PayoutRequestSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=Decimal('1.00'))
    payment_channel = serializers.ChoiceField(
        choices=['ECOCASH', 'ONEMONEY', 'INNBUCKS', 'CARD', 'BANK_TRANSFER'],
        default='ECOCASH'
    )
    account_details = serializers.CharField(max_length=255)
