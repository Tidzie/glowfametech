from rest_framework import serializers
from apps.messaging.models import Conversation, Message, Notification

class MessageSerializer(serializers.ModelSerializer):
    sender_email = serializers.EmailField(source='sender.email', read_only=True)

    class Meta:
        model = Message
        fields = ['id', 'conversation', 'sender', 'sender_email', 'content', 'attachment_url', 'is_read', 'created_at']
        read_only_fields = ['id', 'sender', 'sender_email', 'created_at']


class ConversationSerializer(serializers.ModelSerializer):
    messages = MessageSerializer(many=True, read_only=True)
    participants_emails = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = ['id', 'title', 'is_group', 'participants', 'participants_emails', 'messages', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_participants_emails(self, obj):
        return list(obj.participants.values_list('email', flat=True))


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'title', 'message', 'notification_type', 'link_url', 'is_read', 'created_at']
        read_only_fields = ['id', 'created_at']
