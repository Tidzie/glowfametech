from rest_framework import status, views, permissions
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from apps.accounts.models import User, UserRole, UserProfile
from apps.accounts.serializers import (
    RegisterSerializer,
    LoginSerializer,
    UserSerializer,
    UserProfileSerializer,
    RoleActivationSerializer
)

class RegisterView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            refresh = RefreshToken.for_user(user)
            return Response({
                'user': UserSerializer(user).data,
                'tokens': {
                    'refresh': str(refresh),
                    'access': str(refresh.access_token),
                }
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            user = serializer.validated_data['user']
            refresh = RefreshToken.for_user(user)
            return Response({
                'user': UserSerializer(user).data,
                'tokens': {
                    'refresh': str(refresh),
                    'access': str(refresh.access_token),
                }
            }, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class MeView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        profile, _ = UserProfile.objects.get_or_create(user=request.user)
        serializer = UserProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(UserSerializer(request.user).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ActivateRoleView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = RoleActivationSerializer(data=request.data)
        if serializer.is_valid():
            role_name = serializer.validated_data['role_name']
            
            # Roles that require manual administrative verification
            restricted_roles = [
                UserRole.RoleChoices.FINANCE,
                UserRole.RoleChoices.MODERATOR,
                UserRole.RoleChoices.ADMIN,
                UserRole.RoleChoices.AGENT
            ]
            initial_status = (
                UserRole.StatusChoices.PENDING 
                if role_name in restricted_roles 
                else UserRole.StatusChoices.ACTIVE
            )

            role, created = UserRole.objects.get_or_create(
                user=request.user,
                role_name=role_name,
                defaults={'status': initial_status}
            )

            if not created and role.status == UserRole.StatusChoices.SUSPENDED:
                return Response({
                    'detail': f'Role {role_name} is currently suspended. Please contact platform administration.'
                }, status=status.HTTP_403_FORBIDDEN)

            return Response({
                'detail': f'Role {role_name} registered with status {role.status}.',
                'user': UserSerializer(request.user).data
            }, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
