from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.register_view, name='register'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('me/', views.me_view, name='me'),
    path('users/', views.user_list, name='user_list'),
    path('users/<int:user_id>/', views.user_detail, name='user_detail'),
    path('users/<int:user_id>/follow/', views.follow_user, name='follow_user'),
    path('users/<int:user_id>/following/', views.user_following, name='user_following'),
    path('users/<int:user_id>/followers/', views.user_followers, name='user_followers'),
    path('favorites/<int:movie_id>/', views.favorite_movie, name='favorite_movie'),
    path('me/reviews/', views.my_reviews, name='my_reviews'),
    path('watched/<int:movie_id>/', views.watched_movie, name='watched_movie'),
    path('me/watched/', views.my_watched, name='my_watched'),
    path('friend-requests/', views.friend_requests, name='friend_requests'),
    path('friend-requests/<int:request_id>/', views.friend_request_action, name='friend_request_action'),
    path('friends/', views.friends_list, name='friends_list'),
    path('me/code/', views.my_code, name='my_code'),
    path('users/<int:user_id>/friend-status/', views.friend_status, name='friend_status'),
    path('followers/reviews/', views.followers_reviews, name='followers_reviews'),
]
