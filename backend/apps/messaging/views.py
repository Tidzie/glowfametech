from rest_framework import generics, permissions
from apps.messaging.models import Conversation, Message, Notification
from apps.messaging.serializers import (
    ConversationSerializer,
    MessageSerializer,
    NotificationSerializer
)

class ConversationListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ConversationSerializer

    def get_queryset(self):
        return Conversation.objects.filter(participants=self.request.user).prefetch_related('messages', 'participants')

    def perform_create(self, serializer):
        convo = serializer.save()
        convo.participants.add(self.request.user)


class MessageCreateView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = MessageSerializer

    def perform_create(self, serializer):
        serializer.save(sender=self.request.user)


class NotificationListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = NotificationSerializer

    def get_queryset(self):
        return Notification.objects.filter(recipient=self.request.user)
