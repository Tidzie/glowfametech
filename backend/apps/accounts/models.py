import uuid
from django.db import models
from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.utils.translation import gettext_lazy as _
from apps.core.models import TimeStampedModel


class UserManager(BaseUserManager):
    """Custom user manager where email is the unique identifier for auth."""

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError(_('The Email field must be set'))
        if password is None:
            raise ValueError(_('The Password field must be set'))

        email = self.normalize_email(email)
        extra_fields.setdefault('username', email.split('@')[0] + '-' + str(uuid.uuid4())[:6])
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)

        UserRole.objects.get_or_create(
            user=user,
            role_name=UserRole.RoleChoices.CUSTOMER,
            defaults={'status': UserRole.StatusChoices.ACTIVE}
        )
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_verified', True)

        if extra_fields.get('is_staff') is not True:
            raise ValueError(_('Superuser must have is_staff=True.'))
        if extra_fields.get('is_superuser') is not True:
            raise ValueError(_('Superuser must have is_superuser=True.'))

        user = self.create_user(email, password, **extra_fields)
        UserRole.objects.get_or_create(
            user=user,
            role_name=UserRole.RoleChoices.ADMIN,
            defaults={'status': UserRole.StatusChoices.ACTIVE}
        )
        return user


class User(AbstractUser):
    """Custom User model with UUID, unique email, and multi-role capabilities."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(_('email address'), unique=True)
    phone_number = models.CharField(max_length=30, blank=True, null=True)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    def has_role(self, role_name):
        """Check if user has an active specified role."""
        return self.roles.filter(
            role_name=role_name,
            status=UserRole.StatusChoices.ACTIVE
        ).exists()

    @property
    def active_roles(self):
        """Return list of role strings currently active for the user."""
        return list(self.roles.filter(
            status=UserRole.StatusChoices.ACTIVE
        ).values_list('role_name', flat=True))

    def __str__(self):
        return self.email


class UserRole(TimeStampedModel):
    """Represents a role granted to a user in the G.Empire ecosystem."""

    class RoleChoices(models.TextChoices):
        CUSTOMER = 'CUSTOMER', _('Customer / User')
        CREATIVE = 'CREATIVE', _('Creative Professional')
        BUSINESS = 'BUSINESS', _('Business & Brand Owner')
        ORGANISER = 'ORGANISER', _('Project Organiser')
        HOST = 'HOST', _('Accommodation Host')
        AGENT = 'AGENT', _('Physical Collection Agent')
        FINANCE = 'FINANCE', _('Finance Officer')
        MODERATOR = 'MODERATOR', _('Community Moderator')
        ADMIN = 'ADMIN', _('Platform Administrator')

    class StatusChoices(models.TextChoices):
        ACTIVE = 'ACTIVE', _('Active')
        PENDING = 'PENDING', _('Pending Verification')
        SUSPENDED = 'SUSPENDED', _('Suspended')

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='roles')
    role_name = models.CharField(max_length=30, choices=RoleChoices.choices)
    status = models.CharField(max_length=20, choices=StatusChoices.choices, default=StatusChoices.ACTIVE)
    notes = models.TextField(blank=True)

    class Meta:
        unique_together = ('user', 'role_name')
        indexes = [
            models.Index(fields=['user', 'role_name', 'status']),
        ]

    def __str__(self):
        return f"{self.user.email} - {self.role_name} ({self.status})"


class UserProfile(TimeStampedModel):
    """Detailed profile data for an ecosystem user."""
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile', primary_key=True)
    full_name = models.CharField(max_length=150, blank=True)
    avatar_url = models.URLField(max_length=500, blank=True)
    bio = models.TextField(blank=True)
    country = models.CharField(max_length=100, default='Zimbabwe')
    city = models.CharField(max_length=100, default='Harare')
    id_document_url = models.URLField(max_length=500, blank=True)
    communication_preferences = models.JSONField(default=dict, blank=True)

    def __str__(self):
        return f"Profile of {self.user.email}"
