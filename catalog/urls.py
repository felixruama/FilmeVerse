from django.urls import path
from . import views

urlpatterns = [
    path('movies/', views.movie_list, name='movie_list'),
    path('movies/<int:movie_id>/', views.movie_detail, name='movie_detail'),
    path('genres/', views.genre_list, name='genre_list'),
    path('actors/', views.actor_list, name='actor_list'),
    path('movies/<int:movie_id>/reviews/', views.review_list_create, name='review_list_create'),
    path('reviews/<int:review_id>/', views.review_update_delete, name='review_update_delete'),
]
