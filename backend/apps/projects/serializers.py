from rest_framework import serializers
from apps.projects.models import Project, ProjectMember, ProjectMilestone, ProjectTask

class ProjectMemberSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(source='user.email', read_only=True)

    class Meta:
        model = ProjectMember
        fields = ['id', 'user', 'user_email', 'role_title', 'status', 'created_at']
        read_only_fields = ['id', 'created_at']


class ProjectMilestoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectMilestone
        fields = ['id', 'project', 'title', 'description', 'due_date', 'status', 'order_index', 'created_at']
        read_only_fields = ['id', 'created_at']


class ProjectTaskSerializer(serializers.ModelSerializer):
    assignee_email = serializers.EmailField(source='assignee.email', read_only=True)

    class Meta:
        model = ProjectTask
        fields = ['id', 'project', 'milestone', 'assignee', 'assignee_email', 'title', 'description', 'priority', 'status', 'due_date', 'created_at']
        read_only_fields = ['id', 'assignee_email', 'created_at']


class ProjectSerializer(serializers.ModelSerializer):
    owner_email = serializers.EmailField(source='owner.email', read_only=True)
    members_count = serializers.IntegerField(source='members.count', read_only=True)
    milestones = ProjectMilestoneSerializer(many=True, read_only=True)
    tasks = ProjectTaskSerializer(many=True, read_only=True)

    class Meta:
        model = Project
        fields = [
            'id', 'owner_email', 'title', 'summary', 'category', 'budget', 'currency',
            'start_date', 'target_end_date', 'status', 'visibility', 'members_count',
            'milestones', 'tasks', 'created_at'
        ]
        read_only_fields = ['id', 'owner_email', 'members_count', 'created_at']
