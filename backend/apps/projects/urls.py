from django.urls import path
from apps.projects.views import (
    ProjectListCreateView,
    ProjectDetailView,
    ProjectTaskCreateView,
    ProjectMilestoneCreateView
)

urlpatterns = [
    path('', ProjectListCreateView.as_view(), name='project-list'),
    path('<uuid:pk>/', ProjectDetailView.as_view(), name='project-detail'),
    path('tasks/', ProjectTaskCreateView.as_view(), name='project-task-create'),
    path('milestones/', ProjectMilestoneCreateView.as_view(), name='project-milestone-create'),
]
