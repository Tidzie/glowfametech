from django.urls import path
from apps.marketplace.views import (
    CategoryListView,
    StoreListCreateView,
    StoreDetailView,
    ProductListCreateView,
    ProductDetailView,
    CheckoutView,
    OrderListView
)

urlpatterns = [
    path('categories/', CategoryListView.as_view(), name='product-category-list'),
    path('stores/', StoreListCreateView.as_view(), name='store-list'),
    path('stores/<uuid:pk>/', StoreDetailView.as_view(), name='store-detail'),
    path('products/', ProductListCreateView.as_view(), name='product-list'),
    path('products/<uuid:pk>/', ProductDetailView.as_view(), name='product-detail'),
    path('checkout/', CheckoutView.as_view(), name='marketplace-checkout'),
    path('orders/', OrderListView.as_view(), name='order-list'),
]
