from rest_framework import generics, permissions
from apps.projects.models import Project, ProjectMember, ProjectMilestone, ProjectTask
from apps.projects.serializers import (
    ProjectSerializer,
    ProjectMemberSerializer,
    ProjectMilestoneSerializer,
    ProjectTaskSerializer
)

class ProjectListCreateView(generics.ListCreateAPIView):
    queryset = Project.objects.all().select_related('owner').prefetch_related('milestones', 'tasks', 'members')
    serializer_class = ProjectSerializer

    def perform_create(self, serializer):
        project = serializer.save(owner=self.request.user)
        # Add owner automatically as Admin Lead member
        ProjectMember.objects.create(
            project=project,
            user=self.request.user,
            role_title='Project Lead',
            status=ProjectMember.Status.ACCEPTED
        )

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]


class ProjectDetailView(generics.RetrieveUpdateAPIView):
    queryset = Project.objects.all().select_related('owner').prefetch_related('milestones', 'tasks', 'members')
    serializer_class = ProjectSerializer

    def get_permissions(self):
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]


class ProjectTaskCreateView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ProjectTaskSerializer


class ProjectMilestoneCreateView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ProjectMilestoneSerializer
