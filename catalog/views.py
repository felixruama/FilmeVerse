from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db.models import Count
from .models import Genre, Actor, Movie, Review
from .serializers import (
    GenreSerializer, ActorSerializer, MovieListSerializer,
    MovieDetailSerializer, ReviewSerializer, ReviewCreateSerializer
)
from .omdb import search_omdb, import_movie_by_id


@api_view(['GET'])
@permission_classes([AllowAny])
def movie_list(request):
    query = request.GET.get('search', '')
    genre_id = request.GET.get('genre', '')
    sort = request.GET.get('sort', '-created_at')
    min_rating = request.GET.get('min_rating', '')

    movies = Movie.objects.all()

    if 'review_count' in sort:
        movies = movies.annotate(rc=Count('review'))
        sort = sort.replace('review_count', 'rc')

    if query:
        movies = movies.filter(title__icontains=query)
    if genre_id:
        movies = movies.filter(genres__id=genre_id)
    if min_rating:
        movies = movies.filter(imdb_rating__gte=float(min_rating))

    movies = movies.order_by(sort)
    serializer = MovieListSerializer(movies, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def movie_detail(request, movie_id):
    movie = get_object_or_404(Movie.objects.prefetch_related('genres', 'actors'), id=movie_id)
    serializer = MovieDetailSerializer(movie)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def genre_list(request):
    genres = Genre.objects.all()
    serializer = GenreSerializer(genres, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def actor_list(request):
    actors = Actor.objects.all()
    serializer = ActorSerializer(actors, many=True)
    return Response(serializer.data)


@api_view(['GET', 'POST'])
def review_list_create(request, movie_id):
    movie = get_object_or_404(Movie, id=movie_id)

    if request.method == 'GET':
        reviews = Review.objects.filter(movie=movie).order_by('-created_at')
        serializer = ReviewSerializer(reviews, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        if not request.user.is_authenticated:
            return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

        existing = Review.objects.filter(user=request.user, movie=movie).first()
        if existing:
            return Response({'error': 'You have already reviewed this movie', 'review_id': existing.id},
                            status=status.HTTP_400_BAD_REQUEST)

        serializer = ReviewCreateSerializer(data=request.data)
        if serializer.is_valid():
            review = serializer.save(user=request.user, movie=movie)
            request.user.profile.watched_movies.add(movie)
            return Response(ReviewSerializer(review).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PUT', 'DELETE'])
def review_update_delete(request, review_id):
    review = get_object_or_404(Review, id=review_id)

    if not request.user.is_authenticated:
        return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

    if review.user != request.user and not request.user.is_staff:
        return Response({'error': 'Not authorized'}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'PUT':
        serializer = ReviewCreateSerializer(review, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(ReviewSerializer(review).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    if request.method == 'DELETE':
        review.delete()
        return Response({'message': 'Review deleted'}, status=status.HTTP_204_NO_CONTENT)


@api_view(['POST'])
def omdb_search(request):
    if not request.user.is_staff:
        return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)

    title = request.data.get('title', '')
    if not title:
        return Response({'error': 'Title required'}, status=status.HTTP_400_BAD_REQUEST)

    results = search_omdb(title)
    return Response(results)


@api_view(['POST'])
def omdb_import(request):
    if not request.user.is_staff:
        return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)

    imdb_id = request.data.get('imdb_id', '')
    if not imdb_id:
        return Response({'error': 'imdb_id required'}, status=status.HTTP_400_BAD_REQUEST)

    movie = import_movie_by_id(imdb_id)
    if movie:
        serializer = MovieDetailSerializer(movie)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response({'error': 'Failed to import movie'}, status=status.HTTP_400_BAD_REQUEST)
