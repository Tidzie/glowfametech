from django.urls import path
from apps.moderation.views import (
    ModerationReportListCreateView,
    AuditLogListView,
    AdminOverviewStatsView
)

urlpatterns = [
    path('reports/', ModerationReportListCreateView.as_view(), name='moderation-report-list'),
    path('audit-logs/', AuditLogListView.as_view(), name='audit-log-list'),
    path('stats/overview/', AdminOverviewStatsView.as_view(), name='admin-stats-overview'),
]
