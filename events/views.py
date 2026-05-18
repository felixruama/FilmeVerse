from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.contrib.auth.models import User
from django.db.models import Q, Max
from .models import Event, Message
from .serializers import (
    EventSerializer, EventCreateSerializer,
    MessageSerializer, MessageCreateSerializer, ConversationSerializer
)


@api_view(['GET', 'POST'])
def event_list_create(request):
    if request.method == 'GET':
        filter_type = request.GET.get('filter', 'all')
        query = request.GET.get('search', '')

        if filter_type == 'mine' and request.user.is_authenticated:
            events = Event.objects.filter(creator=request.user)
        else:
            events = Event.objects.filter(is_private=False)

            if request.user.is_authenticated:
                private_events = Event.objects.filter(is_private=True, creator=request.user)
                events = events | private_events
                my_private = Event.objects.filter(
                    is_private=True, attendees=request.user
                )
                events = events | my_private

                my_profile = request.user.profile
                mutual_ids = set(my_profile.following.values_list('id', flat=True)) & set(my_profile.followers.values_list('id', flat=True))
                if mutual_ids:
                    from_mutual = Event.objects.filter(is_private=True, creator__profile__id__in=mutual_ids)
                    events = events | from_mutual

        if query:
            events = events.filter(
                Q(title__icontains=query) | Q(description__icontains=query)
            )

        events = events.order_by('date_time').distinct()
        serializer = EventSerializer(events, many=True, context={'request': request})
        return Response(serializer.data)

    if request.method == 'POST':
        if not request.user.is_authenticated:
            return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

        serializer = EventCreateSerializer(data=request.data)
        if serializer.is_valid():
            event = serializer.save(creator=request.user)
            return Response(EventSerializer(event, context={'request': request}).data,
                            status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def event_detail(request, event_id):
    event = get_object_or_404(Event, id=event_id)

    if request.method == 'GET':
        if event.is_private and request.user != event.creator:
            if request.user not in event.attendees.all():
                my_profile = request.user.profile
                creator_profile = event.creator.profile
                is_mutual = (
                    my_profile.following.filter(id=creator_profile.id).exists() and
                    my_profile.followers.filter(id=creator_profile.id).exists()
                )
                if not is_mutual:
                    return Response({'error': 'Private event'}, status=status.HTTP_403_FORBIDDEN)
        serializer = EventSerializer(event, context={'request': request})
        return Response(serializer.data)

    if request.method == 'PUT':
        if not request.user.is_authenticated:
            return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)
        if request.user != event.creator and not request.user.is_staff:
            return Response({'error': 'Not authorized'}, status=status.HTTP_403_FORBIDDEN)

        serializer = EventCreateSerializer(event, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(EventSerializer(event, context={'request': request}).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    if request.method == 'DELETE':
        if not request.user.is_authenticated:
            return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)
        if request.user != event.creator and not request.user.is_staff:
            return Response({'error': 'Not authorized'}, status=status.HTTP_403_FORBIDDEN)

        event.delete()
        return Response({'message': 'Event deleted'}, status=status.HTTP_204_NO_CONTENT)


@api_view(['POST', 'DELETE'])
def event_rsvp(request, event_id):
    event = get_object_or_404(Event, id=event_id)

    if not request.user.is_authenticated:
        return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

    if request.method == 'POST':
        if event.attendees.filter(id=request.user.id).exists():
            return Response({'error': 'Already attending'}, status=status.HTTP_400_BAD_REQUEST)
        event.attendees.add(request.user)
        return Response({'message': 'Attendance confirmed'})

    if request.method == 'DELETE':
        event.attendees.remove(request.user)
        return Response({'message': 'Attendance cancelled'})


@api_view(['POST'])
def event_share(request, event_id, user_id):
    event = get_object_or_404(Event, id=event_id)
    receiver = get_object_or_404(User, id=user_id)

    if not request.user.is_authenticated:
        return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

    content = f"Check out this event: {event.title} on {event.date_time.strftime('%d/%m/%Y %H:%M')}"
    message = Message.objects.create(
        sender=request.user,
        receiver=receiver,
        content=content
    )
    serializer = MessageSerializer(message)
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(['GET'])
def conversation_list(request):
    if not request.user.is_authenticated:
        return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

    user = request.user
    profile = user.profile
    following_ids = set(profile.following.values_list('id', flat=True))
    follower_ids = set(profile.followers.values_list('id', flat=True))
    mutual_ids = following_ids & follower_ids

    sent = Message.objects.filter(sender=user).values('receiver').distinct()
    received = Message.objects.filter(receiver=user).values('sender').distinct()

    interlocutor_ids = set()
    for s in sent:
        interlocutor_ids.add(s['receiver'])
    for r in received:
        interlocutor_ids.add(r['sender'])

    interlocutor_ids = interlocutor_ids & set(
        User.objects.filter(profile__id__in=mutual_ids).values_list('id', flat=True)
    )

    conversations = []
    for uid in interlocutor_ids:
        other_user = User.objects.get(id=uid)
        last_msg = Message.objects.filter(
            (Q(sender=user) & Q(receiver=other_user)) |
            (Q(sender=other_user) & Q(receiver=user))
        ).order_by('-sent_at').first()

        unread = Message.objects.filter(
            sender=other_user, receiver=user, is_read=False
        ).count()

        avatar = None
        if hasattr(other_user, 'profile') and other_user.profile.avatar:
            avatar = request.build_absolute_uri(other_user.profile.avatar.url)

        conversations.append({
            'user_id': other_user.id,
            'username': other_user.username,
            'avatar': avatar,
            'last_message': last_msg.content[:100] if last_msg else '',
            'last_message_time': last_msg.sent_at if last_msg else None,
            'unread_count': unread,
        })

    conversations.sort(key=lambda x: x['last_message_time'] or '', reverse=True)
    return Response(conversations)


@api_view(['GET', 'POST'])
def chat_messages(request, user_id):
    if not request.user.is_authenticated:
        return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

    other_user = get_object_or_404(User, id=user_id)

    profile = request.user.profile
    other_profile = other_user.profile
    is_mutual = (
        profile.following.filter(id=other_profile.id).exists() and
        profile.followers.filter(id=other_profile.id).exists()
    )

    if request.method == 'GET':
        messages = Message.objects.filter(
            (Q(sender=request.user) & Q(receiver=other_user)) |
            (Q(sender=other_user) & Q(receiver=request.user))
        ).order_by('sent_at')

        unread = messages.filter(sender=other_user, receiver=request.user, is_read=False)
        unread.update(is_read=True)

        serializer = MessageSerializer(messages, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        if not is_mutual:
            return Response({'error': 'You can only message mutual friends'}, status=status.HTTP_403_FORBIDDEN)
        serializer = MessageCreateSerializer(data=request.data)
        if serializer.is_valid():
            message = Message.objects.create(
                sender=request.user,
                receiver=other_user,
                content=serializer.validated_data['content']
            )
            return Response(MessageSerializer(message).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
