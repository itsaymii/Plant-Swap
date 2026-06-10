from django.core.management.base import BaseCommand
from decimal import Decimal
from api.models import SubscriptionTier


class Command(BaseCommand):
    help = 'Create subscription tiers'

    def handle(self, *args, **options):
        tiers = [
            {
                'tier': 'free',
                'name': 'Free',
                'price': Decimal('0.00'),
                'commission_rate': Decimal('0.05'),
                'monthly_bonus_points': 0,
                'active_listings': 5,
                'featured_listings_per_month': 0,
                'featured_listing_duration_days': 0,
                'has_advanced_analytics': False,
                'has_full_dashboard': False,
                'trade_insurance_limit': Decimal('0.00'),
                'badge_emoji': '',
                'priority_support': False,
                'vip_support': False,
                'early_access': False,
                'description': 'Get started with PlantSwap. List up to 5 plants and start trading!'
            },
            {
                'tier': 'seedling',
                'name': '₱59 Seedling',
                'price': Decimal('59.00'),
                'commission_rate': Decimal('0.04'),  # 4%
                'monthly_bonus_points': 100,
                'active_listings': 15,
                'featured_listings_per_month': 1,
                'featured_listing_duration_days': 3,
                'has_advanced_analytics': False,
                'has_full_dashboard': False,
                'trade_insurance_limit': Decimal('0.00'),
                'badge_emoji': '🌱',
                'priority_support': True,
                'vip_support': False,
                'early_access': False,
                'description': 'Perfect for casual plant hobbyists. Get commission savings and more listings!'
            },
            {
                'tier': 'plantito',
                'name': '₱99 Plantito/Plantita',
                'price': Decimal('99.00'),
                'commission_rate': Decimal('0.03'),  # 3%
                'monthly_bonus_points': 250,
                'active_listings': 999,  # Unlimited (high number)
                'featured_listings_per_month': 1,
                'featured_listing_duration_days': 3,
                'has_advanced_analytics': True,
                'has_full_dashboard': False,
                'trade_insurance_limit': Decimal('1000.00'),
                'badge_emoji': '🪴',
                'priority_support': True,
                'vip_support': False,
                'early_access': False,
                'description': 'The most popular tier! Advanced analytics, trade insurance, and featured listings.'
            },
            {
                'tier': 'master',
                'name': '₱199 Plant Master',
                'price': Decimal('199.00'),
                'commission_rate': Decimal('0.02'),  # 2%
                'monthly_bonus_points': 500,
                'active_listings': 999,  # Unlimited
                'featured_listings_per_month': 1,
                'featured_listing_duration_days': 7,
                'has_advanced_analytics': True,
                'has_full_dashboard': True,
                'trade_insurance_limit': Decimal('5000.00'),
                'badge_emoji': '👑',
                'priority_support': True,
                'vip_support': True,
                'early_access': True,
                'description': 'For serious plant entrepreneurs. Full dashboard, VIP support, and premium features!'
            },
        ]

        for tier_data in tiers:
            tier, created = SubscriptionTier.objects.get_or_create(
                tier=tier_data['tier'],
                defaults=tier_data
            )
            if created:
                self.stdout.write(
                    self.style.SUCCESS(f'✅ Created {tier.name}')
                )
            else:
                self.stdout.write(
                    self.style.WARNING(f'ℹ️  {tier.name} already exists')
                )

        self.stdout.write(self.style.SUCCESS('\n✅ Subscription tiers setup complete!'))
