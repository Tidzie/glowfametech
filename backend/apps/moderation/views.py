from rest_framework import generics, permissions, views
from rest_framework.response import Response
from django.db.models import Sum
from apps.moderation.models import ModerationReport, AuditLog
from apps.moderation.serializers import ModerationReportSerializer, AuditLogSerializer
from apps.core.permissions import IsPlatformAdmin, IsCommunityModerator
from apps.accounts.models import User
from apps.creative.models import CreativeProfile
from apps.businesses.models import BusinessProfile
from apps.marketplace.models import Store, Product, Order
from apps.projects.models import Project
from apps.city_grid.models import AccommodationProperty, AccommodationBooking
from apps.finance.models import FinancialTransaction, AgentCashCollection
from apps.seeding.models import SeedingCampaign

class ModerationReportListCreateView(generics.ListCreateAPIView):
    serializer_class = ModerationReportSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_staff or user.has_role('MODERATOR') or user.has_role('ADMIN'):
            return ModerationReport.objects.all().select_related('reported_by', 'resolved_by')
        return ModerationReport.objects.filter(reported_by=user)

    def perform_create(self, serializer):
        serializer.save(reported_by=self.request.user)

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [IsCommunityModerator()]


class AuditLogListView(generics.ListAPIView):
    permission_classes = [IsPlatformAdmin]
    queryset = AuditLog.objects.all().select_related('actor')
    serializer_class = AuditLogSerializer


class AdminOverviewStatsView(views.APIView):
    """Authoritative platform metrics queried live from PostgreSQL/SQLite."""
    permission_classes = [IsPlatformAdmin]

    def get(self, request):
        total_revenue = FinancialTransaction.objects.filter(
            status=FinancialTransaction.Status.VERIFIED
        ).aggregate(total=Sum('amount'))['total'] or 0.00

        total_pledged = SeedingCampaign.objects.aggregate(total=Sum('amount_pledged'))['total'] or 0.00
        total_verified_funding = SeedingCampaign.objects.aggregate(total=Sum('amount_verified'))['total'] or 0.00

        stats = {
            'users': {
                'total': User.objects.count(),
                'verified': User.objects.filter(is_verified=True).count(),
            },
            'ecosystem': {
                'creatives': CreativeProfile.objects.count(),
                'businesses': BusinessProfile.objects.count(),
                'stores': Store.objects.count(),
                'products': Product.objects.count(),
                'projects': Project.objects.count(),
                'accommodations': AccommodationProperty.objects.count(),
            },
            'operations': {
                'total_orders': Order.objects.count(),
                'confirmed_stays': AccommodationBooking.objects.filter(status=AccommodationBooking.Status.CONFIRMED).count(),
                'pending_cash_verifications': AgentCashCollection.objects.filter(verification_status='PENDING').count(),
                'pending_moderation_reports': ModerationReport.objects.filter(status='PENDING').count(),
            },
            'financials': {
                'verified_revenue_usd': str(total_revenue),
                'seeding_pledged_usd': str(total_pledged),
                'seeding_verified_usd': str(total_verified_funding),
            }
        }
        return Response(stats)
