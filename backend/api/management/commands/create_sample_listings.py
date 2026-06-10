from django.core.management.base import BaseCommand
from api.models import CustomUser, Plant


class Command(BaseCommand):
    help = 'Create sample plant listings for each user account.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--per-user',
            type=int,
            default=2,
            help='Number of sample listings to ensure per user account.',
        )
        parser.add_argument(
            '--force',
            action='store_true',
            help='Create sample listings even if the user already has listings.',
        )

    def handle(self, *args, **options):
        per_user = options['per_user']
        force = options['force']

        sample_plants = [
            {
                'name': 'Monstera Deliciosa',
                'description': 'Lush Swiss cheese plant that thrives in bright, indirect light.',
                'image_url': 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6',
            },
            {
                'name': 'Philodendron Brasil',
                'description': 'Accent plant with vibrant yellow-green variegation and easy care.',
                'image_url': 'https://images.unsplash.com/photo-1514448557633-4a5f916f28b8',
            },
            {
                'name': 'String of Pearls',
                'description': 'Trailing succulent with delicate bead-like foliage and charm.',
                'image_url': 'https://images.unsplash.com/photo-1516387938699-a93567ec168e',
            },
            {
                'name': 'Peace Lily',
                'description': 'Elegant white blooms and glossy leaves for a calming display.',
                'image_url': 'https://images.unsplash.com/photo-1518717758536-85ae29035b6d',
            },
            {
                'name': 'ZZ Plant',
                'description': 'Low-maintenance houseplant with shiny dark green leaves.',
                'image_url': 'https://images.unsplash.com/photo-1482517968134-0f1607f0b6b2',
            },
            {
                'name': 'Fiddle Leaf Fig',
                'description': 'Iconic statement plant with large, violin-shaped leaves.',
                'image_url': 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6',
            },
            {
                'name': 'Snake Plant',
                'description': 'Very easy-care plant that tolerates low light and irregular watering.',
                'image_url': 'https://images.unsplash.com/photo-1524594154900-1467b766560f',
            },
            {
                'name': 'Pothos Marble',
                'description': 'A fast-growing vining plant with marbled green and cream leaves.',
                'image_url': 'https://images.unsplash.com/photo-1513953228005-1e5bfd2c1f5b',
            },
            {
                'name': 'Bird of Paradise',
                'description': 'Tropical room plant with dramatic broad leaves and strong presence.',
                'image_url': 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d',
            },
            {
                'name': 'Rubber Plant',
                'description': 'Glossy dark foliage with an elegant, architectural habit.',
                'image_url': 'https://images.unsplash.com/photo-1494515130415-0d5b5a9e6962',
            },
            {
                'name': 'Calathea Orbifolia',
                'description': 'Beautiful striped leaves that move with the light during the day.',
                'image_url': 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6',
            },
            {
                'name': 'Spider Plant',
                'description': 'A classic beginner plant with graceful arching leaves and plantlets.',
                'image_url': 'https://images.unsplash.com/photo-1486925916504-3a57d4beba0c',
            },
            {
                'name': 'String of Hearts',
                'description': 'Delicate heart-shaped leaves cascade from trailing vines.',
                'image_url': 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6',
            },
            {
                'name': 'Bird’s Nest Fern',
                'description': 'Radiant rosette of wavy fronds that brightens any room.',
                'image_url': 'https://images.unsplash.com/photo-1518717758536-85ae29035b6d',
            },
            {
                'name': 'Pilea Peperomioides',
                'description': 'Rounded pancake leaves make this plant an instant conversation starter.',
                'image_url': 'https://images.unsplash.com/photo-1514448557633-4a5f916f28b8',
            },
        ]

        users = CustomUser.objects.filter(is_superuser=False).order_by('username')
        if not users.exists():
            self.stdout.write(self.style.WARNING('No non-admin users found.'))
            return

        total_needed = users.count() * per_user
        pool = sample_plants.copy()
        extra_counter = 1
        while len(pool) < total_needed:
            base_sample = sample_plants[(len(pool) - len(sample_plants)) % len(sample_plants)]
            pool.append({
                'name': f"{base_sample['name']} Variety {extra_counter}",
                'description': base_sample['description'],
                'image_url': base_sample['image_url'],
            })
            extra_counter += 1

        for user_index, user in enumerate(users):
            current_count = Plant.objects.filter(owner=user, status='available').count()
            if current_count >= per_user and not force:
                self.stdout.write(self.style.SUCCESS(
                    f'{user.username} already has {current_count} available listing(s). Skipping.'
                ))
                continue

            target_count = per_user if not force else per_user
            plants_to_create = max(0, target_count - current_count)
            if force:
                plants_to_create = per_user

            existing_names = set(
                Plant.objects.filter(owner=user).values_list('name', flat=True)
            )
            start_index = user_index * per_user
            created = 0
            candidate_index = start_index

            for _ in range(plants_to_create):
                # Find the next pool item that this user does not already own
                while pool[candidate_index % len(pool)]['name'] in existing_names:
                    candidate_index += 1

                sample = pool[candidate_index % len(pool)]
                plant_name = sample['name']

                if Plant.objects.filter(owner=user, name=plant_name).exists():
                    candidate_index += 1
                    continue

                Plant.objects.create(
                    owner=user,
                    name=plant_name,
                    description=sample['description'],
                    image_url=sample['image_url'],
                    status='available',
                )
                existing_names.add(plant_name)
                created += 1
                candidate_index += 1

            self.stdout.write(self.style.SUCCESS(
                f'Created {created} sample listing(s) for {user.username}.'
            ))

        self.stdout.write(self.style.SUCCESS('\n Sample plant listings have been seeded for user accounts.'))
