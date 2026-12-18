import uuid
from decimal import Decimal
from datetime import date, timedelta
from django.core.management.base import BaseCommand
from apps.accounts.models import User, UserRole, UserProfile
from apps.creative.models import CreativeCategory, CreativeProfile, PortfolioItem, CastingCall
from apps.businesses.models import BusinessProfile, CollaborationBrief
from apps.marketplace.models import ProductCategory, Store, Product
from apps.services.models import ServiceListing
from apps.city_grid.models import AccommodationProperty, RoomUnit
from apps.projects.models import Project, ProjectMilestone, ProjectTask
from apps.seeding.models import SeedingCampaign
from apps.rewards.models import RewardTask, Coupon
from apps.finance.models import FinancialTransaction
from apps.affiliates.models import AffiliateAccount, AffiliateCommission

class Command(BaseCommand):
    help = 'Seeds initial foundational data for G.Empire ecosystem'

    def handle(self, *args, **options):
        self.stdout.write("Seeding G.Empire ecosystem data...")

        # 1. Admin User
        admin_user, created = User.objects.get_or_create(
            email='admin@gempire.co.zw',
            defaults={
                'username': 'admin',
                'is_staff': True,
                'is_superuser': True,
                'is_verified': True
            }
        )
        if created:
            admin_user.set_password('AdminPass123!')
            admin_user.save()
            UserProfile.objects.get_or_create(user=admin_user, full_name='Platform Administrator')
            UserRole.objects.get_or_create(user=admin_user, role_name=UserRole.RoleChoices.ADMIN, status=UserRole.StatusChoices.ACTIVE)
            UserRole.objects.get_or_create(user=admin_user, role_name=UserRole.RoleChoices.FINANCE, status=UserRole.StatusChoices.ACTIVE)
            UserRole.objects.get_or_create(user=admin_user, role_name=UserRole.RoleChoices.MODERATOR, status=UserRole.StatusChoices.ACTIVE)

        # 2. Creative User
        creative_user, created = User.objects.get_or_create(
            email='creative@gempire.co.zw',
            defaults={'username': 'tariro_music', 'is_verified': True}
        )
        if created:
            creative_user.set_password('CreativePass123!')
            creative_user.save()
            UserProfile.objects.get_or_create(user=creative_user, full_name='Tariro Chengeto', bio='Afro-fusion recording artist & vocal producer from Harare.')
            UserRole.objects.get_or_create(user=creative_user, role_name=UserRole.RoleChoices.CREATIVE, status=UserRole.StatusChoices.ACTIVE)

        # 3. Business User
        biz_user, created = User.objects.get_or_create(
            email='business@gempire.co.zw',
            defaults={'username': 'glow_media', 'is_verified': True}
        )
        if created:
            biz_user.set_password('BizPass123!')
            biz_user.save()
            UserProfile.objects.get_or_create(user=biz_user, full_name='Farai Mataranyika')
            UserRole.objects.get_or_create(user=biz_user, role_name=UserRole.RoleChoices.BUSINESS, status=UserRole.StatusChoices.ACTIVE)

        # 4. Host User
        host_user, created = User.objects.get_or_create(
            email='host@gempire.co.zw',
            defaults={'username': 'vicfalls_lodges', 'is_verified': True}
        )
        if created:
            host_user.set_password('HostPass123!')
            host_user.save()
            UserProfile.objects.get_or_create(user=host_user, full_name='Sipho Ndlovu')
            UserRole.objects.get_or_create(user=host_user, role_name=UserRole.RoleChoices.HOST, status=UserRole.StatusChoices.ACTIVE)

        # 5. Agent User
        agent_user, created = User.objects.get_or_create(
            email='agent@gempire.co.zw',
            defaults={'username': 'harare_agent', 'is_verified': True}
        )
        if created:
            agent_user.set_password('AgentPass123!')
            agent_user.save()
            UserProfile.objects.get_or_create(user=agent_user, full_name='Tendai Moyo')
            UserRole.objects.get_or_create(user=agent_user, role_name=UserRole.RoleChoices.AGENT, status=UserRole.StatusChoices.ACTIVE)

        # 6. Customer User
        cust_user, created = User.objects.get_or_create(
            email='customer@gempire.co.zw',
            defaults={'username': 'nyasha_shopper', 'is_verified': True}
        )
        if created:
            cust_user.set_password('CustomerPass123!')
            cust_user.save()
            UserProfile.objects.get_or_create(user=cust_user, full_name='Nyasha Chitepo')

        # Creative Categories
        cat_music, _ = CreativeCategory.objects.get_or_create(name='Singing & Music', defaults={'description': 'Vocalists, producers, instrumentalists, and composers.', 'icon': 'Music'})
        cat_film, _ = CreativeCategory.objects.get_or_create(name='Acting & Film', defaults={'description': 'Actors, film directors, and scriptwriters.', 'icon': 'Film'})
        cat_photo, _ = CreativeCategory.objects.get_or_create(name='Photography & Videography', defaults={'description': 'Commercial shoots, events, and portraiture.', 'icon': 'Camera'})
        cat_fashion, _ = CreativeCategory.objects.get_or_create(name='Modelling & Fashion', defaults={'description': 'Runway models, fashion designers, and stylists.', 'icon': 'Sparkles'})

        # Creative Profile
        c_prof, _ = CreativeProfile.objects.get_or_create(
            user=creative_user,
            defaults={
                'category': cat_music,
                'stage_name': 'Tariro Gold',
                'headline': 'Afro-Jazz & Fusion Vocalist | 3x ZIMA Nominee',
                'biography': 'Specializing in contemporary African rhythm, stage performance, and brand soundtracks.',
                'experience_level': CreativeProfile.ExperienceLevel.ESTABLISHED,
                'skills': ['Vocal Arrangement', 'Acoustic Guitar', 'Studio Recording', 'Stage Performance'],
                'hourly_rate': Decimal('85.00'),
                'is_featured': True,
                'location_city': 'Harare'
            }
        )
        PortfolioItem.objects.get_or_create(
            creative_profile=c_prof,
            title='Harare Lights (Official Audio Stream)',
            defaults={
                'media_type': PortfolioItem.MediaType.AUDIO,
                'media_url': 'https://example.com/audio/harare-lights.mp3',
                'description': 'Lead single with over 500k community plays.',
                'is_featured': True
            }
        )

        # Business Profile & Brief
        biz_prof, _ = BusinessProfile.objects.get_or_create(
            user=biz_user,
            defaults={
                'company_name': 'GlowFame Lifestyle Brands',
                'registration_number': 'ZW-2024-8849',
                'industry_category': 'Creative Marketing & Apparel',
                'description': 'Premier Zimbabwean lifestyle, arts, and creative commerce group.',
                'website': 'https://glowfametech.com',
                'is_verified': True,
                'city': 'Harare'
            }
        )
        CollaborationBrief.objects.get_or_create(
            business=biz_prof,
            title='National Summer Brand Anthem Campaign',
            defaults={
                'description': 'Seeking an authentic vocal lead and visual content creators for our 2026 Summer campaign.',
                'target_category': cat_music,
                'budget': Decimal('2500.00'),
                'currency': 'USD',
                'deadline': date.today() + timedelta(days=30),
                'status': CollaborationBrief.Status.OPEN
            }
        )

        # Marketplace Store & Products
        prod_cat_apparel, _ = ProductCategory.objects.get_or_create(name='Apparel & Fashion', defaults={'description': 'Designer streetwear, festival fashion, and merchandise.'})
        prod_cat_tech, _ = ProductCategory.objects.get_or_create(name='Audio & Studio Gear', defaults={'description': 'Microphones, studio monitors, and instruments.'})

        store, _ = Store.objects.get_or_create(
            owner=biz_user,
            name='GlowFame Concept Store',
            defaults={
                'business': biz_prof,
                'description': 'Official merchandise, studio gear, and handcrafted luxury streetwear.',
                'is_active': True
            }
        )
        Product.objects.get_or_create(
            store=store,
            sku='GFT-HOOD-001',
            defaults={
                'category': prod_cat_apparel,
                'title': 'G.Empire Obsidian Gold Signature Hoodie',
                'description': 'Heavyweight 450gsm organic cotton hoodie featuring embroidered G.Empire gold monogram.',
                'price': Decimal('65.00'),
                'stock_quantity': 45,
                'images': ['https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80'],
                'is_published': True
            }
        )
        Product.objects.get_or_create(
            store=store,
            sku='GFT-MIC-002',
            defaults={
                'category': prod_cat_tech,
                'title': 'GFT Pro Studio Condenser Microphone',
                'description': 'Cardioid studio condenser microphone calibrated for vocals and acoustic sessions.',
                'price': Decimal('180.00'),
                'stock_quantity': 18,
                'images': ['https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=800&q=80'],
                'is_published': True
            }
        )

        # City Grid Accommodation
        prop, _ = AccommodationProperty.objects.get_or_create(
            host=host_user,
            name='Zambezi Horizon Eco Safari Lodge',
            defaults={
                'property_type': AccommodationProperty.PropertyType.LODGE,
                'description': 'Luxury safari lodge overlooking the Zambezi river gorge with private viewing decks.',
                'address': 'Stand 44 Batoka Gorge Way',
                'city': 'Victoria Falls',
                'amenities': ['Solar Power', 'Infinity Pool', 'Starlink WiFi', 'Full Safari Dining', 'Airport Shuttle'],
                'is_verified': True,
                'is_active': True
            }
        )
        RoomUnit.objects.get_or_create(
            property=prop,
            unit_name='Deluxe Riverview Chalet',
            defaults={
                'capacity': 2,
                'base_rate_per_night': Decimal('220.00'),
                'total_quantity': 6
            }
        )

        # Project & Seeding Campaign
        proj, _ = Project.objects.get_or_create(
            owner=creative_user,
            title='Harare Arts Heritage Documentary Series',
            defaults={
                'summary': 'A 4-part cinematic documentary uncovering 50 years of Zimbabwean musical and visual culture.',
                'category': 'Film & Heritage',
                'budget': Decimal('15000.00'),
                'status': Project.Status.ACTIVE,
                'visibility': Project.Visibility.PUBLIC
            }
        )
        ProjectMilestone.objects.get_or_create(
            project=proj,
            title='Episode 1 Pilot Shoot: Mbare Jazz Roots',
            defaults={
                'description': 'On-location filming with pioneering jazz instrumentalists.',
                'due_date': date.today() + timedelta(days=20),
                'status': ProjectMilestone.Status.IN_PROGRESS,
                'order_index': 1
            }
        )
        SeedingCampaign.objects.get_or_create(
            project=proj,
            title='Community Support for Harare Arts Heritage Film',
            defaults={
                'pitch': 'Help us preserve and record archival interviews and rare footage for future generations.',
                'intended_use_of_funds': 'Production gear rental, archival licensing, sound mastering, and artist honorariums.',
                'funding_goal': Decimal('5000.00'),
                'amount_pledged': Decimal('2850.00'),
                'amount_verified': Decimal('2400.00'),
                'deadline': date.today() + timedelta(days=45),
                'status': SeedingCampaign.Status.ACTIVE,
                'participant_benefits_note': 'Credited as Community Film Patron + invitation to private Harare premiere.'
            }
        )

        # Rewards Task & Coupon
        RewardTask.objects.get_or_create(
            title='Complete Creative Identity Verification & Portfolio',
            defaults={
                'description': 'Add your stage name, biography, at least 2 portfolio pieces, and verify your phone number.',
                'evidence_instructions': 'Submit your live profile link for review.',
                'points_reward': 150,
                'is_active': True
            }
        )
        Coupon.objects.get_or_create(
            code='GLOW2026',
            defaults={
                'discount_type': Coupon.DiscountType.PERCENTAGE,
                'discount_value': Decimal('15.00'),
                'min_purchase': Decimal('30.00'),
                'max_redemptions': 500,
                'is_active': True
            }
        )

        # 8. Affiliate Partner Account (Tariro Gold / Creative Persona)
        aff_account, _ = AffiliateAccount.objects.get_or_create(
            user=creative_user,
            defaults={
                'referral_code': 'GEM-TARIRO-2026',
                'commission_rate_percent': Decimal('5.00'),
                'total_earned': Decimal('18.75'),
                'currency': 'USD',
                'is_active': True,
            }
        )
        if aff_account.referral_code != 'GEM-TARIRO-2026':
            aff_account.referral_code = 'GEM-TARIRO-2026'
            aff_account.total_earned = Decimal('18.75')
            aff_account.save()

        if not aff_account.commissions.exists():
            AffiliateCommission.objects.create(
                affiliate=aff_account,
                reference_order_id=uuid.uuid4(),
                transaction_amount=Decimal('65.00'),
                commission_amount=Decimal('3.25'),
                currency='USD',
                status=AffiliateCommission.Status.APPROVED
            )
            AffiliateCommission.objects.create(
                affiliate=aff_account,
                reference_order_id=uuid.uuid4(),
                transaction_amount=Decimal('310.00'),
                commission_amount=Decimal('15.50'),
                currency='USD',
                status=AffiliateCommission.Status.APPROVED
            )
            AffiliateCommission.objects.create(
                affiliate=aff_account,
                reference_order_id=uuid.uuid4(),
                transaction_amount=Decimal('180.00'),
                commission_amount=Decimal('9.00'),
                currency='USD',
                status=AffiliateCommission.Status.PENDING
            )

        self.stdout.write(self.style.SUCCESS("G.Empire foundational ecosystem seeded successfully!"))
