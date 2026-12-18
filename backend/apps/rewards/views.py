from rest_framework import generics, permissions, status
from rest_framework.response import Response
from django.db import transaction
from apps.rewards.models import PointsLedger, Coupon, RewardTask, TaskSubmission
from apps.rewards.serializers import (
    PointsLedgerSerializer,
    CouponSerializer,
    RewardTaskSerializer,
    TaskSubmissionSerializer,
    VerifyTaskSubmissionSerializer
)

class MyPointsLedgerView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PointsLedgerSerializer

    def get_queryset(self):
        return PointsLedger.objects.filter(user=self.request.user)


class RewardTaskListCreateView(generics.ListCreateAPIView):
    queryset = RewardTask.objects.filter(is_active=True)
    serializer_class = RewardTaskSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAdminUser()]
        return [permissions.AllowAny()]


class TaskSubmissionListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = TaskSubmissionSerializer

    def get_queryset(self):
        return TaskSubmission.objects.filter(user=self.request.user).select_related('task')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class VerifyTaskSubmissionView(generics.GenericAPIView):
    permission_classes = [permissions.IsAdminUser]
    serializer_class = VerifyTaskSubmissionSerializer

    @transaction.atomic
    def post(self, request, pk):
        submission = generics.get_object_or_404(TaskSubmission, pk=pk)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        new_status = serializer.validated_data['status']
        if submission.status == TaskSubmission.Status.APPROVED:
            return Response({'detail': 'This task submission was already approved.'}, status=status.HTTP_400_BAD_REQUEST)

        submission.status = new_status
        submission.verified_by = request.user
        submission.save()

        if new_status == 'APPROVED':
            # Award points in ledger
            latest_entry = PointsLedger.objects.filter(user=submission.user).order_by('-created_at').first()
            current_balance = latest_entry.balance_after if latest_entry else 0
            new_balance = current_balance + submission.task.points_reward

            PointsLedger.objects.create(
                user=submission.user,
                points=submission.task.points_reward,
                balance_after=new_balance,
                source_type=PointsLedger.SourceType.TASK_COMPLETION,
                description=f"Reward for task: {submission.task.title}",
                reference_id=str(submission.id)
            )

        return Response(TaskSubmissionSerializer(submission).data)


class CouponValidationView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        code = request.data.get('code', '').strip().upper()
        amount = float(request.data.get('amount', 0))

        coupon = Coupon.objects.filter(code=code, is_active=True).first()
        if not coupon:
            return Response({'valid': False, 'detail': 'Invalid or expired coupon code.'}, status=status.HTTP_404_NOT_FOUND)

        is_valid, msg = coupon.is_valid(amount)
        if not is_valid:
            return Response({'valid': False, 'detail': msg}, status=status.HTTP_400_BAD_REQUEST)

        # Calculate discount
        discount = (
            (float(coupon.discount_value) / 100.0) * amount
            if coupon.discount_type == Coupon.DiscountType.PERCENTAGE
            else float(coupon.discount_value)
        )
        final_payable = max(0.0, amount - discount)

        return Response({
            'valid': True,
            'coupon_code': coupon.code,
            'discount_type': coupon.discount_type,
            'discount_value': str(coupon.discount_value),
            'discount_applied': f"{discount:.2f}",
            'final_payable': f"{final_payable:.2f}"
        })
