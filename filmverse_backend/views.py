from rest_framework.decorators import api_view
from rest_framework.response import Response


@api_view(['GET'])
def api_root(request):
    return Response({
        'endpoints': {
            'admin': '/admin/',
            'auth': '/api/auth/',
            'accounts': '/api/accounts/',
            'catalog': '/api/catalog/',
            'events': '/api/events/',
            'messages': '/api/messages/',
        }
    })
