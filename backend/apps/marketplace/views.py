from rest_framework import generics, permissions, status
from rest_framework.response import Response
from apps.marketplace.models import ProductCategory, Store, Product, Order
from apps.marketplace.serializers import (
    ProductCategorySerializer,
    StoreSerializer,
    ProductSerializer,
    OrderSerializer,
    CheckoutSerializer
)

class CategoryListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    queryset = ProductCategory.objects.all()
    serializer_class = ProductCategorySerializer


class StoreListCreateView(generics.ListCreateAPIView):
    queryset = Store.objects.filter(is_active=True).prefetch_related('products')
    serializer_class = StoreSerializer

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]


class StoreDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.AllowAny]
    queryset = Store.objects.filter(is_active=True).prefetch_related('products')
    serializer_class = StoreSerializer


class ProductListCreateView(generics.ListCreateAPIView):
    queryset = Product.objects.filter(is_published=True).select_related('store', 'category')
    serializer_class = ProductSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]


class ProductDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.AllowAny]
    queryset = Product.objects.filter(is_published=True).select_related('store', 'category')
    serializer_class = ProductSerializer


class CheckoutView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CheckoutSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class OrderListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderSerializer

    def get_queryset(self):
        return Order.objects.filter(customer=self.request.user).select_related('store').prefetch_related('items__product')
