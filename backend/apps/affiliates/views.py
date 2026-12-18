from rest_framework import generics, permissions, status
from rest_framework.response import Response
from django.utils import timezone
from django.db import transaction
from decimal import Decimal
import uuid

from apps.affiliates.models import AffiliateAccount, AffiliateCommission
from apps.affiliates.serializers import (
    AffiliateAccountSerializer,
    AffiliateCommissionSerializer,
    VerifyAffiliateCommissionSerializer,
    PayoutRequestSerializer,
)
from apps.finance.models import FinancialTransaction
from apps.core.permissions import IsFinanceOfficer


class MyAffiliateAccountView(generics.RetrieveAPIView):
    """Retrieve or automatically register an affiliate account for the logged-in user."""
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AffiliateAccountSerializer

    def get_object(self):
        account, _ = AffiliateAccount.objects.get_or_create(
            user=self.request.user,
            defaults={'referral_code': f"GEM-{str(uuid.uuid4())[:8].upper()}"}
        )
        return account


class AffiliateCommissionQueueView(generics.ListAPIView):
    """Supervisory queue for Finance Officers to review pending referral commissions."""
    permission_classes = [IsFinanceOfficer]
    serializer_class = AffiliateCommissionSerializer

    def get_queryset(self):
        return AffiliateCommission.objects.filter(
            status=AffiliateCommission.Status.PENDING
        ).select_related('affiliate__user')


class VerifyAffiliateCommissionView(generics.GenericAPIView):
    """Finance Officer approval or rejection of pending affiliate commission."""
    permission_classes = [IsFinanceOfficer]
    serializer_class = VerifyAffiliateCommissionSerializer

    @transaction.atomic
    def post(self, request, pk):
        commission = generics.get_object_or_404(AffiliateCommission, pk=pk)

        # Anti-fraud guardrail: affiliate cannot self-verify own commissions
        if commission.affiliate.user == request.user and not request.user.is_superuser:
            return Response(
                {'detail': 'Affiliates cannot self-verify their own referral commissions.'},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        new_status = serializer.validated_data['verification_status']
        if new_status == 'APPROVED':
            if commission.status != AffiliateCommission.Status.APPROVED:
                commission.status = AffiliateCommission.Status.APPROVED
                commission.save(update_fields=['status'])
                affiliate = commission.affiliate
                affiliate.total_earned += commission.commission_amount
                affiliate.save(update_fields=['total_earned'])
        elif new_status == 'REJECTED':
            commission.status = AffiliateCommission.Status.REJECTED
            commission.save(update_fields=['status'])

        return Response(AffiliateCommissionSerializer(commission).data)


class RequestAffiliatePayoutView(generics.GenericAPIView):
    """Request payout of accumulated affiliate commissions once meeting the $50 threshold."""
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PayoutRequestSerializer

    @transaction.atomic
    def post(self, request):
        try:
            affiliate = request.user.affiliate_account
        except AffiliateAccount.DoesNotExist:
            return Response(
                {'detail': 'No active affiliate account found for this user.'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        amount = serializer.validated_data['amount']
        MINIMUM_PAYOUT = Decimal('50.00')

        if affiliate.total_earned < MINIMUM_PAYOUT:
            return Response(
                {
                    'detail': f'Minimum payout threshold is ${MINIMUM_PAYOUT} USD. Current earned balance: ${affiliate.total_earned} USD.'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if amount > affiliate.total_earned:
            return Response(
                {
                    'detail': f'Requested payout of ${amount} USD exceeds available earned balance of ${affiliate.total_earned} USD.'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Deduct requested amount from affiliate balance atomically
        affiliate.total_earned -= amount
        affiliate.save(update_fields=['total_earned'])

        # Create auditable FinancialTransaction record for Finance disbursement
        channel_name = serializer.validated_data['payment_channel']
        tx_channel = getattr(
            FinancialTransaction.Channel,
            channel_name,
            FinancialTransaction.Channel.ECOCASH
        )

        tx = FinancialTransaction.objects.create(
            user=request.user,
            transaction_type=FinancialTransaction.TransactionType.AFFILIATE_COMMISSION,
            amount=amount,
            currency=affiliate.currency,
            channel=tx_channel,
            status=FinancialTransaction.Status.PENDING,
            reference_id=f"PAYOUT-AFF-{str(uuid.uuid4())[:8].upper()}",
            gateway_response={'account_details': serializer.validated_data['account_details']}
        )

        return Response(
            {
                'detail': f'Payout request for ${amount} {affiliate.currency} successfully submitted to Finance for reconciliation.',
                'reference_id': tx.reference_id,
                'remaining_balance': str(affiliate.total_earned)
            },
            status=status.HTTP_201_CREATED
        )
