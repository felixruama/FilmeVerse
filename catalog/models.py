from django.db import models
from django.contrib.auth.models import User


class Genre(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class Actor(models.Model):
    name = models.CharField(max_length=200)
    photo_url = models.URLField(blank=True)

    def __str__(self):
        return self.name


class Movie(models.Model):
    title = models.CharField(max_length=300)
    year = models.IntegerField(null=True, blank=True)
    plot = models.TextField(blank=True)
    poster_url = models.URLField(blank=True)
    imdb_id = models.CharField(max_length=20, unique=True, blank=True, null=True)
    imdb_rating = models.FloatField(null=True, blank=True)
    runtime = models.CharField(max_length=20, blank=True)
    director = models.CharField(max_length=200, blank=True)
    genres = models.ManyToManyField(Genre, blank=True, related_name='movies')
    actors = models.ManyToManyField(Actor, blank=True, related_name='movies')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} ({self.year})"

    @property
    def average_rating(self):
        reviews = self.review_set.all()
        if not reviews:
            return 0
        return round(sum(r.rating for r in reviews) / len(reviews), 1)

    @property
    def review_count(self):
        return self.review_set.count()


class Review(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    movie = models.ForeignKey(Movie, on_delete=models.CASCADE)
    rating = models.IntegerField(default=0)
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'movie')

    def __str__(self):
        return f"{self.user.username} - {self.movie.title} ({self.rating})"
