from django.urls import path
from apps.messaging.views import (
    ConversationListCreateView,
    MessageCreateView,
    NotificationListView
)

urlpatterns = [
    path('conversations/', ConversationListCreateView.as_view(), name='conversation-list'),
    path('messages/', MessageCreateView.as_view(), name='message-create'),
    path('notifications/', NotificationListView.as_view(), name='notification-list'),
]
