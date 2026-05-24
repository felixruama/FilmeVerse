from rest_framework import serializers
from .models import Event, Message


class EventSerializer(serializers.ModelSerializer):
    creator_username = serializers.SerializerMethodField()
    attendee_count = serializers.SerializerMethodField()
    is_attending = serializers.SerializerMethodField()
    movie_title = serializers.SerializerMethodField()
    movie_poster = serializers.SerializerMethodField()
    attendees_list = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = ['id', 'title', 'description', 'date_time', 'location',
                  'movie', 'movie_title', 'movie_poster', 'creator', 'creator_username',
                  'is_private', 'attendees', 'attendee_count', 'attendees_list',
                  'is_attending', 'created_at']
        read_only_fields = ['creator', 'attendees']

    def get_creator_username(self, obj):
        return obj.creator.username

    def get_attendee_count(self, obj):
        return obj.attendee_count

    def get_is_attending(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.attendees.filter(id=request.user.id).exists()
        return False

    def get_movie_title(self, obj):
        if obj.movie:
            return obj.movie.title
        return None

    def get_movie_poster(self, obj):
        if obj.movie and obj.movie.poster_url and obj.movie.poster_url != 'N/A':
            return obj.movie.poster_url
        return None

    def get_attendees_list(self, obj):
        request = self.context.get('request')
        result = []
        for user in obj.attendees.all():
            avatar = None
            if hasattr(user, 'profile') and user.profile.avatar:
                if request:
                    avatar = request.build_absolute_uri(user.profile.avatar.url)
                else:
                    avatar = user.profile.avatar.url
            result.append({
                'id': user.id,
                'username': user.username,
                'avatar': avatar,
            })
        return result


class EventCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = ['title', 'description', 'date_time', 'location',
                  'movie', 'is_private']


class MessageSerializer(serializers.ModelSerializer):
    sender_username = serializers.SerializerMethodField()

    class Meta:
        model = Message
        fields = ['id', 'sender', 'sender_username', 'receiver',
                  'content', 'sent_at', 'is_read']
        read_only_fields = ['sender']

    def get_sender_username(self, obj):
        return obj.sender.username


class MessageCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ['content']


class ConversationSerializer(serializers.Serializer):
    user_id = serializers.IntegerField()
    username = serializers.CharField()
    avatar = serializers.URLField(allow_null=True)
    last_message = serializers.CharField()
    last_message_time = serializers.DateTimeField()
    unread_count = serializers.IntegerField()
