from django.urls import path
from apps.businesses.views import (
    BusinessProfileListCreateView,
    BusinessProfileDetailView,
    CollaborationBriefListCreateView,
    BriefApplicationCreateView
)

urlpatterns = [
    path('profiles/', BusinessProfileListCreateView.as_view(), name='business-profile-list'),
    path('profiles/<uuid:pk>/', BusinessProfileDetailView.as_view(), name='business-profile-detail'),
    path('briefs/', CollaborationBriefListCreateView.as_view(), name='collaboration-brief-list'),
    path('briefs/<uuid:pk>/apply/', BriefApplicationCreateView.as_view(), name='collaboration-brief-apply'),
]
