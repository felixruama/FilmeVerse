from django.urls import path
from . import views

event_urlpatterns = [
    path('', views.event_list_create, name='event_list_create'),
    path('<int:event_id>/', views.event_detail, name='event_detail'),
    path('<int:event_id>/rsvp/', views.event_rsvp, name='event_rsvp'),
    path('<int:event_id>/share/<int:user_id>/', views.event_share, name='event_share'),
]

message_urlpatterns = [
    path('', views.conversation_list, name='conversation_list'),
    path('<int:user_id>/', views.chat_messages, name='chat_messages'),
]
