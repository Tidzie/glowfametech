from rest_framework import generics, permissions, status
from rest_framework.response import Response
from django.utils import timezone
from apps.finance.models import FinancialTransaction, AgentCashCollection
from apps.finance.serializers import (
    FinancialTransactionSerializer,
    AgentCashCollectionSerializer,
    VerifyAgentCashSerializer
)
from apps.core.permissions import IsFinanceOfficer

class FinancialTransactionListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = FinancialTransactionSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_staff or user.has_role('FINANCE') or user.has_role('ADMIN'):
            return FinancialTransaction.objects.all().select_related('user')
        return FinancialTransaction.objects.filter(user=user)


class AgentCashSubmissionView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AgentCashCollectionSerializer

    def perform_create(self, serializer):
        # Create corresponding transaction
        tx = FinancialTransaction.objects.create(
            user=self.request.user,
            transaction_type=FinancialTransaction.TransactionType.ORDER_PAYMENT,
            amount=serializer.validated_data['amount_reported'],
            currency=serializer.validated_data.get('currency', 'USD'),
            channel=FinancialTransaction.Channel.AGENT_CASH,
            status=FinancialTransaction.Status.PENDING,
            reference_id=f"CASH-{serializer.validated_data['receipt_number']}"
        )
        serializer.save(agent=self.request.user, transaction=tx)


class AgentCashVerificationQueueView(generics.ListAPIView):
    permission_classes = [IsFinanceOfficer]
    queryset = AgentCashCollection.objects.filter(verification_status=AgentCashCollection.VerificationStatus.PENDING).select_related('agent', 'transaction')
    serializer_class = AgentCashCollectionSerializer


class VerifyAgentCashView(generics.GenericAPIView):
    permission_classes = [IsFinanceOfficer]
    serializer_class = VerifyAgentCashSerializer

    def post(self, request, pk):
        collection = generics.get_object_or_404(AgentCashCollection, pk=pk)

        # Agent cannot self-verify
        if collection.agent == request.user and not request.user.is_superuser:
            return Response({'detail': 'Physical agents cannot verify their own cash collections.'}, status=status.HTTP_403_FORBIDDEN)

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        new_status = serializer.validated_data['verification_status']
        collection.verification_status = new_status
        collection.verified_by = request.user
        collection.reconciled_at = timezone.now()
        collection.audit_notes = serializer.validated_data.get('audit_notes', '')
        collection.save()

        # Update underlying transaction status
        tx = collection.transaction
        if new_status == 'APPROVED':
            tx.status = FinancialTransaction.Status.VERIFIED
        else:
            tx.status = FinancialTransaction.Status.FAILED
        tx.save(update_fields=['status'])

        return Response(AgentCashCollectionSerializer(collection).data)
