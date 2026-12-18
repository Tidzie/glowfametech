from rest_framework import serializers
from django.contrib.auth import authenticate
from apps.accounts.models import User, UserRole, UserProfile


class UserRoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserRole
        fields = ['id', 'role_name', 'status', 'created_at']
        read_only_fields = ['id', 'created_at']


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ['full_name', 'avatar_url', 'bio', 'country', 'city', 'communication_preferences']


class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)
    roles = UserRoleSerializer(many=True, read_only=True)
    active_roles = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = ['id', 'email', 'username', 'phone_number', 'is_verified', 'active_roles', 'roles', 'profile', 'created_at']
        read_only_fields = ['id', 'is_verified', 'created_at']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    role = serializers.ChoiceField(choices=UserRole.RoleChoices.choices, default=UserRole.RoleChoices.CUSTOMER)
    full_name = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['email', 'password', 'phone_number', 'role', 'full_name']

    def create(self, validated_data):
        role_choice = validated_data.pop('role', UserRole.RoleChoices.CUSTOMER)
        full_name = validated_data.pop('full_name', '')
        password = validated_data.pop('password')
        email = validated_data.get('email')

        user = User.objects.create_user(email=email, password=password, **validated_data)
        UserProfile.objects.create(user=user, full_name=full_name)

        if role_choice != UserRole.RoleChoices.CUSTOMER:
            UserRole.objects.get_or_create(
                user=user,
                role_name=role_choice,
                defaults={'status': UserRole.StatusChoices.ACTIVE}
            )
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')

        if email and password:
            user = authenticate(request=self.context.get('request'), email=email, password=password)
            if not user:
                raise serializers.ValidationError('Invalid email or password.')
            if not user.is_active:
                raise serializers.ValidationError('This account has been disabled.')
            attrs['user'] = user
            return attrs
        raise serializers.ValidationError('Must include email and password.')


class RoleActivationSerializer(serializers.Serializer):
    role_name = serializers.ChoiceField(choices=UserRole.RoleChoices.choices)
