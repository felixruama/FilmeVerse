from rest_framework.serializers import ModelSerializer, SerializerMethodField
from .models import Genre, Actor, Movie, Review


class GenreSerializer(ModelSerializer):
    class Meta:
        model = Genre
        fields = ['id', 'name']


class ActorSerializer(ModelSerializer):
    class Meta:
        model = Actor
        fields = ['id', 'name', 'photo_url']


class MovieListSerializer(ModelSerializer):
    genres = GenreSerializer(many=True, read_only=True)
    average_rating = SerializerMethodField()
    review_count = SerializerMethodField()

    class Meta:
        model = Movie
        fields = ['id', 'title', 'year', 'poster_url', 'genres',
                  'imdb_rating', 'average_rating', 'review_count', 'created_at']

    def get_average_rating(self, obj):
        return obj.average_rating

    def get_review_count(self, obj):
        return obj.review_count


class MovieDetailSerializer(ModelSerializer):
    genres = GenreSerializer(many=True, read_only=True)
    actors = ActorSerializer(many=True, read_only=True)
    average_rating = SerializerMethodField()
    review_count = SerializerMethodField()

    class Meta:
        model = Movie
        fields = ['id', 'title', 'year', 'plot', 'poster_url', 'imdb_id',
                  'imdb_rating', 'runtime', 'director', 'genres', 'actors',
                  'average_rating', 'review_count', 'created_at']

    def get_average_rating(self, obj):
        return obj.average_rating

    def get_review_count(self, obj):
        return obj.review_count


class ReviewSerializer(ModelSerializer):
    user_username = SerializerMethodField()

    class Meta:
        model = Review
        fields = ['id', 'user', 'user_username', 'movie', 'rating', 'comment', 'created_at']
        read_only_fields = ['user', 'movie']

    def get_user_username(self, obj):
        return obj.user.username


class ReviewCreateSerializer(ModelSerializer):
    class Meta:
        model = Review
        fields = ['rating', 'comment']
