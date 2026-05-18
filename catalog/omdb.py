from urllib.request import urlopen
from urllib.parse import urlencode
import json
from django.conf import settings
from .models import Movie, Genre, Actor

OMDB_BASE_URL = "http://www.omdbapi.com/"


def _parse_rating(value):
    try:
        return float(value)
    except (ValueError, TypeError):
        return None


def _omdb_request(params):
    params['apikey'] = settings.OMDB_API_KEY
    url = OMDB_BASE_URL + '?' + urlencode(params)
    try:
        response = urlopen(url, timeout=10)
        return json.loads(response.read())
    except Exception as e:
        return {'Response': 'False', 'Error': str(e)}


def search_omdb(title):
    data = _omdb_request({'s': title})
    if data.get('Response') == 'True':
        return data.get('Search', [])
    return []


def import_movie_by_id(imdb_id):
    data = _omdb_request({'i': imdb_id})
    if data.get('Response') != 'True':
        return None

    existing = Movie.objects.filter(imdb_id=imdb_id).first()
    if existing:
        if existing.imdb_rating is None:
            existing.imdb_rating = _parse_rating(data.get('imdbRating', ''))
            existing.save()
        return existing

    movie = Movie.objects.create(
        title=data.get('Title', 'Unknown'),
        year=int(data.get('Year', 0)) if data.get('Year', '').isdigit() else None,
        plot=data.get('Plot', ''),
        poster_url=data.get('Poster', ''),
        imdb_id=imdb_id,
        imdb_rating=_parse_rating(data.get('imdbRating', '')),
        runtime=data.get('Runtime', ''),
        director=data.get('Director', ''),
    )

    genre_names = data.get('Genre', '').split(', ')
    for name in genre_names:
        if name:
            genre, _ = Genre.objects.get_or_create(name=name.strip())
            movie.genres.add(genre)

    actor_names = data.get('Actors', '').split(', ')
    for name in actor_names:
        if name:
            actor, _ = Actor.objects.get_or_create(name=name.strip())
            movie.actors.add(actor)

    return movie
