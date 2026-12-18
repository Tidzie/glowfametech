"""
G.Empire URL Configuration
GlowFameTech (GFT)
"""

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

urlpatterns = [
    path('admin/', admin.site.urls),

    # OpenAPI 3.0 Documentation
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),

    # G.Empire Modular Domains
    path('api/auth/', include('apps.accounts.urls')),
    path('api/creative/', include('apps.creative.urls')),
    path('api/businesses/', include('apps.businesses.urls')),
    path('api/projects/', include('apps.projects.urls')),
    path('api/marketplace/', include('apps.marketplace.urls')),
    path('api/services/', include('apps.services.urls')),
    path('api/city-grid/', include('apps.city_grid.urls')),
    path('api/seeding/', include('apps.seeding.urls')),
    path('api/finance/', include('apps.finance.urls')),
    path('api/affiliates/', include('apps.affiliates.urls')),
    path('api/rewards/', include('apps.rewards.urls')),
    path('api/messaging/', include('apps.messaging.urls')),
    path('api/moderation/', include('apps.moderation.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
