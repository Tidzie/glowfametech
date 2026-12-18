from rest_framework import permissions

class IsPlatformAdmin(permissions.BasePermission):
    """Allows access only to authenticated users with the Platform Admin role."""
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            (request.user.is_superuser or request.user.has_role('ADMIN'))
        )


class IsFinanceOfficer(permissions.BasePermission):
    """Allows access to Finance Officers or Platform Admins."""
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            (request.user.is_superuser or request.user.has_role('FINANCE') or request.user.has_role('ADMIN'))
        )


class IsCommunityModerator(permissions.BasePermission):
    """Allows access to Moderators or Platform Admins."""
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            (request.user.is_superuser or request.user.has_role('MODERATOR') or request.user.has_role('ADMIN'))
        )


class IsOwnerOrReadOnly(permissions.BasePermission):
    """Custom permission to only allow owners of an object to edit it."""
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True

        # Check common owner attributes
        owner = getattr(obj, 'user', None) or getattr(obj, 'owner', None) or getattr(obj, 'creator', None)
        return owner == request.user
