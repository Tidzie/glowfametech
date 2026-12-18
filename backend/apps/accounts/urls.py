from django.urls import path
from apps.accounts.views import RegisterView, LoginView, MeView, ActivateRoleView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='account-register'),
    path('login/', LoginView.as_view(), name='account-login'),
    path('me/', MeView.as_view(), name='account-me'),
    path('activate-role/', ActivateRoleView.as_view(), name='account-activate-role'),
]
