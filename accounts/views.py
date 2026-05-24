from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.shortcuts import get_object_or_404
from .models import Profile, FriendRequest
from .serializers import (
    UserSerializer, ProfileSerializer, ProfileUpdateSerializer,
    RegisterSerializer, LoginSerializer, UserListSerializer
)
from catalog.models import Movie


@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        login(request, user)
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        user = authenticate(
            username=serializer.validated_data['username'],
            password=serializer.validated_data['password']
        )
        if user:
            login(request, user)
            return Response(UserSerializer(user).data)
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
def logout_view(request):
    logout(request)
    return Response({'message': 'Logged out'}, status=status.HTTP_200_OK)


@api_view(['GET', 'PUT'])
def me_view(request):
    if not request.user.is_authenticated:
        return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)

    if request.method == 'GET':
        user_data = UserSerializer(request.user).data
        profile_data = ProfileSerializer(request.user.profile, context={'request': request}).data
        return Response({'user': user_data, 'profile': profile_data})

    if request.method == 'PUT':
        profile = request.user.profile
        serializer = ProfileUpdateSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(ProfileSerializer(profile, context={'request': request}).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def user_list(request):
    query = request.GET.get('search', '')
    users = User.objects.filter(username__icontains=query).exclude(id=request.user.id).exclude(is_staff=True)
    serializer = UserListSerializer(users, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
def user_detail(request, user_id):
    user = get_object_or_404(User, id=user_id)
    profile = user.profile
    user_data = UserSerializer(user).data
    profile_data = ProfileSerializer(profile, context={'request': request}).data
    return Response({'user': user_data, 'profile': profile_data})


@api_view(['POST', 'DELETE'])
def follow_user(request, user_id):
    target = get_object_or_404(User, id=user_id)
    profile = request.user.profile
    target_profile = target.profile

    if request.method == 'POST':
        if target_profile == profile:
            return Response({'error': 'Cannot follow yourself'}, status=status.HTTP_400_BAD_REQUEST)
        profile.following.add(target_profile)
        return Response({'message': f'Now following {target.username}'})

    if request.method == 'DELETE':
        profile.following.remove(target_profile)
        return Response({'message': f'Unfollowed {target.username}'})


@api_view(['GET'])
def user_following(request, user_id):
    user = get_object_or_404(User, id=user_id)
    following = user.profile.following.all()
    users = [p.user for p in following]
    serializer = UserListSerializer(users, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
def user_followers(request, user_id):
    user = get_object_or_404(User, id=user_id)
    followers = user.profile.followers.all()
    users = [p.user for p in followers]
    serializer = UserListSerializer(users, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['POST', 'DELETE'])
def favorite_movie(request, movie_id):
    movie = get_object_or_404(Movie, id=movie_id)
    profile = request.user.profile

    if request.method == 'POST':
        profile.favorite_movies.add(movie)
        return Response({'message': f'{movie.title} added to favorites'})

    if request.method == 'DELETE':
        profile.favorite_movies.remove(movie)
        return Response({'message': f'{movie.title} removed from favorites'})


@api_view(['GET'])
def my_reviews(request):
    if not request.user.is_authenticated:
        return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

    from catalog.models import Review
    from catalog.serializers import ReviewSerializer
    reviews = Review.objects.filter(user=request.user).order_by('-created_at')
    serializer = ReviewSerializer(reviews, many=True)
    return Response(serializer.data)


@api_view(['POST', 'DELETE'])
def watched_movie(request, movie_id):
    movie = get_object_or_404(Movie, id=movie_id)
    profile = request.user.profile

    if request.method == 'POST':
        profile.watched_movies.add(movie)
        return Response({'message': f'{movie.title} marcado como visto'})

    if request.method == 'DELETE':
        profile.watched_movies.remove(movie)
        return Response({'message': f'{movie.title} removido dos vistos'})


@api_view(['GET'])
def my_watched(request):
    if not request.user.is_authenticated:
        return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

    profile = request.user.profile
    movies = profile.watched_movies.all()
    from catalog.serializers import MovieListSerializer
    serializer = MovieListSerializer(movies, many=True)
    return Response(serializer.data)


@api_view(['GET', 'POST'])
def friend_requests(request):
    if not request.user.is_authenticated:
        return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

    if request.method == 'GET':
        received = FriendRequest.objects.filter(to_user=request.user, status='pending')
        sent = FriendRequest.objects.filter(from_user=request.user, status='pending')
        data = {
            'received': [{'id': r.id, 'from_user_id': r.from_user.id, 'from_username': r.from_user.username, 'created_at': r.created_at} for r in received],
            'sent': [{'id': r.id, 'to_user_id': r.to_user.id, 'to_username': r.to_user.username, 'created_at': r.created_at} for r in sent],
        }
        return Response(data)

    if request.method == 'POST':
        to_user_id = request.data.get('to_user_id')
        friend_code = request.data.get('friend_code')

        if to_user_id:
            to_user = get_object_or_404(User, id=to_user_id)
        elif friend_code:
            profile = get_object_or_404(Profile, friend_code=friend_code)
            to_user = profile.user
        else:
            return Response({'error': 'Provide to_user_id or friend_code'}, status=status.HTTP_400_BAD_REQUEST)

        if to_user == request.user:
            return Response({'error': 'Cannot send request to yourself'}, status=status.HTTP_400_BAD_REQUEST)

        existing = FriendRequest.objects.filter(from_user=request.user, to_user=to_user).first()
        if existing:
            if existing.status == 'pending':
                return Response({'error': 'Request already sent'}, status=status.HTTP_400_BAD_REQUEST)
            existing.status = 'pending'
            existing.save()
            return Response({'message': 'Request re-sent', 'id': existing.id})

        fr = FriendRequest.objects.create(from_user=request.user, to_user=to_user)
        return Response({'message': 'Friend request sent', 'id': fr.id}, status=status.HTTP_201_CREATED)


@api_view(['POST'])
def friend_request_action(request, request_id):
    if not request.user.is_authenticated:
        return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

    fr = get_object_or_404(FriendRequest, id=request_id, to_user=request.user)
    action = request.data.get('action')

    if action == 'accept':
        fr.status = 'accepted'
        fr.save()
        request.user.profile.following.add(fr.from_user.profile)
        fr.from_user.profile.following.add(request.user.profile)
        return Response({'message': 'Friend request accepted'})

    if action == 'reject':
        fr.status = 'rejected'
        fr.save()
        return Response({'message': 'Friend request rejected'})

    return Response({'error': 'Invalid action'}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def friends_list(request):
    if not request.user.is_authenticated:
        return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

    profile = request.user.profile
    following_ids = set(profile.following.values_list('id', flat=True))
    follower_ids = set(profile.followers.values_list('id', flat=True))
    mutual_ids = following_ids & follower_ids

    users = User.objects.filter(profile__id__in=mutual_ids).exclude(is_staff=True)
    query = request.GET.get('search', '')
    if query:
        users = users.filter(username__icontains=query)

    serializer = UserListSerializer(users, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
def my_code(request):
    if not request.user.is_authenticated:
        return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

    return Response({'friend_code': request.user.profile.friend_code})


@api_view(['GET'])
def friend_status(request, user_id):
    if not request.user.is_authenticated:
        return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

    other = get_object_or_404(User, id=user_id)
    if other == request.user:
        return Response({'status': 'self'})

    pending_sent = FriendRequest.objects.filter(
        from_user=request.user, to_user=other, status='pending'
    ).exists()
    pending_received = FriendRequest.objects.filter(
        from_user=other, to_user=request.user, status='pending'
    ).exists()
    are_friends = request.user.profile.following.filter(id=other.profile.id).exists()

    if are_friends:
        return Response({'status': 'friends'})
    if pending_sent:
        return Response({'status': 'sent'})
    if pending_received:
        return Response({'status': 'received'})
    return Response({'status': 'none'})


@api_view(['GET'])
def followers_reviews(request):
    if not request.user.is_authenticated:
        return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

    from catalog.models import Review
    from catalog.serializers import ReviewSerializer

    following = request.user.profile.following.all()
    following_users = [p.user for p in following]
    reviews = Review.objects.filter(user__in=following_users).order_by('-created_at')[:10]
    serializer = ReviewSerializer(reviews, many=True)
    return Response(serializer.data)
