from decimal import Decimal
from rest_framework import serializers
from django.db import transaction
from apps.marketplace.models import ProductCategory, Store, Product, Order, OrderItem

class ProductCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductCategory
        fields = ['id', 'name', 'slug', 'description']


class StoreSerializer(serializers.ModelSerializer):
    owner_email = serializers.EmailField(source='owner.email', read_only=True)
    products_count = serializers.IntegerField(source='products.count', read_only=True)

    class Meta:
        model = Store
        fields = ['id', 'owner_email', 'business', 'name', 'slug', 'description', 'logo_url', 'banner_url', 'is_active', 'products_count', 'created_at']
        read_only_fields = ['id', 'owner_email', 'products_count', 'created_at']


class ProductSerializer(serializers.ModelSerializer):
    store_name = serializers.CharField(source='store.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Product
        fields = ['id', 'store', 'store_name', 'category', 'category_name', 'title', 'sku', 'description', 'price', 'currency', 'stock_quantity', 'images', 'is_published', 'created_at']
        read_only_fields = ['id', 'store_name', 'category_name', 'created_at']


class OrderItemSerializer(serializers.ModelSerializer):
    product_title = serializers.CharField(source='product.title', read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'product_title', 'quantity', 'unit_price', 'subtotal']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    customer_email = serializers.EmailField(source='customer.email', read_only=True)
    store_name = serializers.CharField(source='store.name', read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'customer', 'customer_email', 'store', 'store_name', 'total_amount', 'currency', 'status', 'shipping_address', 'contact_phone', 'items', 'created_at']
        read_only_fields = ['id', 'customer', 'customer_email', 'store_name', 'created_at']


class CheckoutItemInputSerializer(serializers.Serializer):
    product_id = serializers.UUIDField()
    quantity = serializers.IntegerField(min_value=1)


class CheckoutSerializer(serializers.Serializer):
    items = CheckoutItemInputSerializer(many=True)
    shipping_address = serializers.DictField()
    contact_phone = serializers.CharField(max_length=50)
    payment_channel = serializers.CharField(max_length=30, required=False, default='ECOCASH')
    referral_code = serializers.CharField(max_length=50, required=False, allow_blank=True, allow_null=True)

    @transaction.atomic
    def create(self, validated_data):
        customer = self.context['request'].user
        items_data = validated_data['items']
        shipping_address = validated_data['shipping_address']
        contact_phone = validated_data['contact_phone']
        payment_channel = validated_data.get('payment_channel', 'ECOCASH')
        referral_code = validated_data.get('referral_code')

        # Determine store from first product and validate stock
        first_product = Product.objects.select_for_update().get(id=items_data[0]['product_id'])
        store = first_product.store

        total_amount = Decimal('0.00')
        order = Order.objects.create(
            customer=customer,
            store=store,
            total_amount=Decimal('0.00'),
            currency=first_product.currency,
            shipping_address=shipping_address,
            contact_phone=contact_phone,
            status=Order.Status.PENDING
        )

        for item_data in items_data:
            product = Product.objects.select_for_update().get(id=item_data['product_id'])
            qty = item_data['quantity']

            if product.stock_quantity < qty:
                raise serializers.ValidationError(f"Insufficient stock for {product.title}. Available: {product.stock_quantity}")

            # Deduct inventory atomically
            product.stock_quantity -= qty
            product.save(update_fields=['stock_quantity'])

            subtotal = product.price * qty
            total_amount += subtotal

            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=qty,
                unit_price=product.price,
                subtotal=subtotal
            )

        order.total_amount = total_amount
        order.save(update_fields=['total_amount'])

        # Create corresponding FinancialTransaction in ledger
        from apps.finance.models import FinancialTransaction
        tx_channel = getattr(
            FinancialTransaction.Channel,
            str(payment_channel).upper(),
            FinancialTransaction.Channel.ECOCASH
        )
        FinancialTransaction.objects.create(
            user=customer,
            transaction_type=FinancialTransaction.TransactionType.ORDER_PAYMENT,
            amount=total_amount,
            currency=order.currency,
            channel=tx_channel,
            status=FinancialTransaction.Status.PENDING,
            reference_id=f"ORD-{str(order.id)[:8].upper()}"
        )

        # Process affiliate referral attribution if valid and not self-referred
        if referral_code and referral_code.strip():
            from apps.affiliates.models import AffiliateAccount, AffiliateCommission
            affiliate = AffiliateAccount.objects.filter(
                referral_code__iexact=referral_code.strip(),
                is_active=True
            ).first()

            # Anti-fraud check: self-referrals are rejected
            if affiliate and affiliate.user != customer:
                commission_amt = (total_amount * affiliate.commission_rate_percent) / Decimal('100.00')
                if commission_amt > Decimal('0.00'):
                    AffiliateCommission.objects.create(
                        affiliate=affiliate,
                        reference_order_id=order.id,
                        transaction_amount=total_amount,
                        commission_amount=commission_amt,
                        currency=order.currency,
                        status=AffiliateCommission.Status.PENDING
                    )

        return order
