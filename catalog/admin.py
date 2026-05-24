from django.contrib import admin
from django.urls import path
from django.shortcuts import render, redirect
from django.contrib import messages
from .models import Genre, Actor, Movie, Review
from .omdb import search_omdb, import_movie_by_id


@admin.register(Movie)
class MovieAdmin(admin.ModelAdmin):
    list_display = ['title', 'year', 'imdb_id', 'imdb_rating']
    search_fields = ['title', 'imdb_id']
    list_filter = ['genres']
    change_list_template = 'admin/catalog/movie/change_list.html'

    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path('omdb-import/', self.admin_site.admin_view(self.omdb_import_view), name='movie_omdb_import'),
        ]
        return custom_urls + urls

    def omdb_import_view(self, request):
        context = {
            'title': 'Import from OMDb',
            'has_permission': True,
            'opts': self.model._meta,
            'app_label': self.model._meta.app_label,
        }
        if request.method == 'POST':
            if 'search' in request.POST:
                title = request.POST.get('title', '')
                results = search_omdb(title)
                context['results'] = results
                context['query'] = title
                if not results:
                    messages.warning(request, 'No results found on OMDb')
            elif 'import' in request.POST:
                imdb_id = request.POST.get('imdb_id', '')
                movie = import_movie_by_id(imdb_id)
                if movie:
                    messages.success(request, f'Imported: {movie.title}')
                else:
                    messages.error(request, 'Import failed')
                return redirect('admin:catalog_movie_omdb_import')
        return render(request, 'admin/catalog/omdb_import.html', context)


admin.site.register(Genre)
admin.site.register(Actor)
admin.site.register(Review)
