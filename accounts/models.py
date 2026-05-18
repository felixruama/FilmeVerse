from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver
import random
import string


def generate_friend_code():
    while True:
        code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))
        if not Profile.objects.filter(friend_code=code).exists():
            return code


class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)
    bio = models.CharField(max_length=500, blank=True)
    friend_code = models.CharField(max_length=8, default=generate_friend_code, blank=True)
    following = models.ManyToManyField('self', symmetrical=False, blank=True, related_name='followers')
    favorite_movies = models.ManyToManyField('catalog.Movie', blank=True, related_name='favorited_by')
    favorite_genres = models.ManyToManyField('catalog.Genre', blank=True, related_name='favorited_by')
    favorite_actors = models.ManyToManyField('catalog.Actor', blank=True, related_name='favorited_by')
    watched_movies = models.ManyToManyField('catalog.Movie', blank=True, related_name='watched_by')

    def __str__(self):
        return self.user.username


class FriendRequest(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('rejected', 'Rejected'),
    ]
    from_user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_requests')
    to_user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='received_requests')
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('from_user', 'to_user')

    def __str__(self):
        return f"{self.from_user.username} -> {self.to_user.username} ({self.status})"


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        code = generate_friend_code()
        Profile.objects.create(user=instance, friend_code=code)


@receiver(post_save, sender=User)
def save_user_profile(sender, instance, **kwargs):
    instance.profile.save()
