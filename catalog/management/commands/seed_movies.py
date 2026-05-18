from django.core.management.base import BaseCommand
from catalog.models import Movie
from catalog.omdb import import_movie_by_id

IMDB_IDS = [
    'tt0111161',  # The Shawshank Redemption
    'tt0068646',  # The Godfather
    'tt0468569',  # The Dark Knight
    'tt0110912',  # Pulp Fiction
    'tt0137523',  # Fight Club
    'tt0109830',  # Forrest Gump
    'tt0133093',  # The Matrix
    'tt1375666',  # Inception
    'tt0816692',  # Interstellar
    'tt6751668',  # Parasite
    'tt0120737',  # The Lord of the Rings: The Fellowship of the Ring
    'tt0080684',  # Star Wars: Episode V - The Empire Strikes Back
    'tt0071562',  # The Godfather Part II
    'tt0108052',  # Schindler's List
    'tt0099685',  # Goodfellas
    'tt0118799',  # Life Is Beautiful
    'tt0209144',  # Memento
    'tt0172495',  # Gladiator
    'tt0482571',  # The Prestige
    'tt2582802',  # Whiplash
    'tt0110413',  # Leon: The Professional
    'tt0078788',  # Apocalypse Now
    'tt0034583',  # Casablanca
    'tt0056058',  # Harakiri
    'tt0078748',  # Alien
    'tt0081505',  # The Shining
    'tt0064116',  # Once Upon a Time in the West
    'tt0095765',  # Cinema Paradiso
    'tt0054215',  # Psycho
    'tt0114369',  # Se7en
    'tt0169547',  # American Beauty
    'tt0047478',  # Seven Samurai
    'tt0457430',  # Pan's Labyrinth
    'tt0073486',  # One Flew Over the Cuckoo's Nest
    'tt0102926',  # The Silence of the Lambs
    'tt0095327',  # Grave of the Fireflies
    'tt0027977',  # Modern Times
    'tt0407887',  # The Departed
    'tt0038650',  # It's a Wonderful Life
    'tt0050825',  # Paths of Glory
    'tt1675434',  # The Intouchables
    'tt0082096',  # Das Boot
    'tt0062622',  # 2001: A Space Odyssey
    'tt0057012',  # Dr. Strangelove
    'tt0095016',  # Die Hard
    'tt0114709',  # Toy Story
    'tt0245429',  # Spirited Away
    'tt0910970',  # Wall-E
    'tt1049413',  # Up
    'tt0266543',  # Finding Nemo
    'tt2380307',  # Coco
    'tt4633694',  # Into the Spider-Verse
    'tt2096673',  # Inside Out
    'tt2948356',  # Zootopia
    'tt0110357',  # The Lion King
    'tt0126029',  # Shrek
    'tt0317705',  # The Incredibles
    'tt1285016',  # The Social Network
    'tt0268978',  # A Beautiful Mind
    'tt0993846',  # The Wolf of Wall Street
    'tt1504320',  # The King's Speech
    'tt1727824',  # Bohemian Rhapsody
    'tt2024544',  # 12 Years a Slave
    'tt1895587',  # Spotlight
    'tt0264464',  # Catch Me If You Can
    'tt2084970',  # The Imitation Game
    'tt1950186',  # Ford v Ferrari
    'tt0829482',  # Superbad
    'tt1119646',  # The Hangover
    'tt1478338',  # Bridesmaids
    'tt0838283',  # Step Brothers
    'tt0357413',  # Anchorman
    'tt0107048',  # Groundhog Day
    'tt0109686',  # Dumb and Dumber
    'tt0443453',  # Borat
    'tt0449059',  # Tropic Thunder
    'tt0120382',  # The Truman Show
    'tt0083866',  # E.T.
    'tt0099785',  # Home Alone
    'tt0241527',  # Harry Potter 1
    'tt1201607',  # Harry Potter DH2
    'tt0099487',  # Edward Scissorhands
    'tt0120689',  # The Green Mile
    'tt0094721',  # Beetlejuice
    'tt5580390',  # The Shape of Water
    'tt0112573',  # Braveheart
    'tt8579674',  # 1917
    'tt5013056',  # Dunkirk
    'tt0325710',  # The Last Samurai
    'tt0443272',  # Lincoln
    'tt4846340',  # Hidden Figures
    'tt5052448',  # Get Out
    'tt6644200',  # A Quiet Place
    'tt1457767',  # The Conjuring
    'tt7784604',  # Hereditary
    'tt1396484',  # It
    'tt2321549',  # The Babadook
    'tt0070047',  # The Exorcist
    'tt0077651',  # Halloween
    'tt0084787',  # The Thing
    'tt0117571',  # Scream
    'tt3783958',  # La La Land
    'tt1517451',  # A Star Is Born
    'tt0350258',  # Ray
    'tt0253474',  # The Pianist
    'tt0086879',  # Amadeus
    'tt2267998',  # Gone Girl
    'tt1392214',  # Prisoners
    'tt1568346',  # The Girl Dragon Tattoo
    'tt1130884',  # Shutter Island
    'tt0443706',  # Zodiac
    'tt8946378',  # Knives Out
    'tt0332280',  # The Notebook
    'tt0338013',  # Eternal Sunshine
    'tt0414387',  # Pride and Prejudice
    'tt0112471',  # Before Sunrise
    'tt1045658',  # Silver Linings Playbook
    'tt1798709',  # Her
    'tt0083658',  # Blade Runner
    'tt2543164',  # Arrival
    'tt0470752',  # Ex Machina
    'tt1136608',  # District 9
    'tt0181689',  # Minority Report
    'tt1856101',  # Blade Runner 2049
    'tt0119177',  # Gattaca
    'tt0114814',  # The Usual Suspects
    'tt0477348',  # No Country for Old Men
    'tt0364569',  # Oldboy
    'tt0167404',  # The Sixth Sense
    'tt0073195',  # Jaws
    'tt3397884',  # Sicario
    'tt0120815',  # Saving Private Ryan
    'tt2119532',  # Hacksaw Ridge
    'tt0091763',  # Platoon
    'tt0361748',  # Inglourious Basterds
    'tt0093058',  # Full Metal Jacket
    'tt0887912',  # The Hurt Locker
    'tt1853728',  # Django Unchained
    'tt0105695',  # Unforgiven
    'tt3460252',  # The Hateful Eight
    'tt0108358',  # Tombstone
    'tt0381849',  # 3:10 to Yuma
    'tt1403865',  # True Grit
    'tt0113277',  # Heat
    'tt0105236',  # Reservoir Dogs
    'tt0119488',  # L.A. Confidential
    'tt0840361',  # The Town
    'tt2278388',  # The Grand Budapest Hotel
    'tt0082971',  # Indiana Jones Raiders
    'tt0089218',  # The Goonies
    'tt0107290',  # Jurassic Park
    'tt0325980',  # Pirates Caribbean
    'tt1663202',  # The Revenant
    'tt0347149',  # Howls Moving Castle
    'tt0119698',  # Princess Mononoke
    'tt0096283',  # My Neighbor Totoro
    'tt0103064',  # Terminator 2
    'tt1392190',  # Mad Max Fury Road
    'tt2911666',  # John Wick
    'tt0381061',  # Casino Royale
    'tt2948372',  # Soul
    'tt0435761',  # Toy Story 3
    'tt0031381',  # Gone With the Wind
    'tt0395169',  # Hotel Rwanda
    'tt0061512',  # Cool Hand Luke
    'tt0372784',  # Batman Begins
    'tt4154756',  # Infinity War
    'tt4154796',  # Endgame
    'tt0112573',  # Braveheart (duplicate handled by import)
    'tt3863552',  # Bajrangi Bhaijaan
    'tt4430212',  # Drishyam
    'tt0059742',  # The Sound of Music (Family/Musical)
    'tt0061852',  # The Jungle Book (Family/Animation)
    'tt0097757',  # The Little Mermaid (Family/Animation)
    'tt0114148',  # Pocahontas (Family)
    'tt0120762',  # Mulan (Family/Animation)
    'tt0058331',  # Mary Poppins (Family/Musical)
    'tt0103639',  # Aladdin (Family/Animation)
    'tt0076759',  # Star Wars: A New Hope (Fantasy/Sci-Fi)
    'tt0086190',  # Star Wars: Return of the Jedi (Fantasy)
    'tt0167260',  # LOTR: Return of the King (Fantasy)
    'tt0167261',  # LOTR: The Two Towers (Fantasy)
    'tt0093779',  # The Princess Bride (Fantasy/Family)
    'tt0071853',  # Monty Python Holy Grail (Fantasy/Comedy)
    'tt0091369',  # Labyrinth (Fantasy/Music)
    'tt0050083',  # 12 Angry Men (Drama/History)
    'tt4016934',  # The Handmaiden (History/Thriller)
    'tt0120338',  # Titanic (History/Romance)
    'tt0120382',  # The Truman Show (skip duplicate)
    'tt0375679',  # Crash (Drama/Music)
    'tt0139654',  # Training Day (Crime)
    'tt0097216',  # Do the Right Thing (Drama/Music)
    'tt0083658',  # Blade Runner (skip duplicate)
    'tt0112818',  # Dead Man Walking (Drama/Music)
    'tt0359950',  # The Secret Life of Walter Mitty (Family/Adventure)
    'tt0032138',  # The Wizard of Oz (Family/Fantasy/Musical)
    'tt0061418',  # Bonnie and Clyde (Western/Crime)
    'tt0064115',  # The Good, the Bad... duplicate skip
    'tt0317248',  # City of God (Crime/Drama)
    'tt0105695',  # Unforgiven (skip duplicate)
    'tt0097239',  # Driving Miss Daisy (Drama/Music)
    'tt0042192',  # All About Eve (Drama/Music)
    'tt0052357',  # Vertigo (Thriller/Mystery)
    'tt0053125',  # North by Northwest (Thriller/Adventure)
    'tt0045152',  # Singin in the Rain (Musical/Comedy/Family)
    'tt0033467',  # Citizen Kane (Drama/Mystery)
    'tt0056172',  # Lawrence of Arabia (History/Adventure/War)
    'tt0022100',  # M (Mystery/Thriller)
    'tt0040522',  # The Bicycle Thief (Drama)
    'tt0056592',  # To Kill a Mockingbird (Drama/Crime)
    'tt0058946',  # The Battle of Algiers (History/War)
    'tt0043014',  # Sunset Boulevard (Drama/Music)
    'tt0047296',  # On the Waterfront (Drama/Crime)
    'tt0053604',  # The Apartment (Comedy/Drama)
    'tt0055031',  # Judgment at Nuremberg (History/Drama)
    'tt0061184',  # Whos Afraid of Virginia Woolf (Drama)
    'tt0047396',  # Rear Window (Thriller/Mystery)
    'tt0052618',  # Ben-Hur (History/Adventure)
    'tt0040897',  # The Treasure of the Sierra Madre (Western)
    'tt0034583',  # Casablanca (skip duplicate)
    'tt0053291',  # Some Like It Hot (Comedy/Music)
    'tt0053779',  # La Dolce Vita (Drama/Music)
    'tt0056801',  # 8½ (Drama/Music)
    'tt0050212',  # The Bridge on the River Kwai (History/War)
    'tt0050933',  # Nights of Cabiria (Drama/Music)
    'tt0044706',  # High Noon (Western/Thriller)
    'tt0044741',  # Ikiru (Drama/Music)
    'tt0031679',  # Mr. Smith Goes to Washington (Drama/History)
    'tt0044086',  # A Streetcar Named Desire (Drama)
    'tt0048028',  # The Night of the Hunter (Western/Thriller)
    'tt0049730',  # The Searchers (Western)
    'tt0050976',  # The Seventh Seal (Drama/History)
    'tt0055630',  # Yojimbo (Western/Action)
    'tt0057565',  # The Birds (Horror/Thriller)
    'tt0060196',  # The Good the Bad and the Ugly (skip duplicate)
    'tt0063522',  # Rosemary's Baby (Horror)
    'tt0036868',  # The Best Years of Our Lives (History/Drama)
    'tt0031885',  # The Wizard of Oz (skip duplicate)
    'tt0105236',  # Reservoir Dogs (skip duplicate)
]


class Command(BaseCommand):
    help = 'Seed the database with popular movies from OMDb'

    def handle(self, *args, **options):
        imported = 0
        skipped = 0
        failed = 0

        for imdb_id in IMDB_IDS:
            already_exists = Movie.objects.filter(imdb_id=imdb_id).exists()
            movie = import_movie_by_id(imdb_id)

            if movie and not already_exists:
                self.stdout.write(self.style.SUCCESS(f'  OK  {movie.title} ({movie.year})'))
                imported += 1
            elif movie and already_exists:
                self.stdout.write(f'  SKIP  {movie.title} (already in DB)')
                skipped += 1
            else:
                self.stdout.write(self.style.WARNING(f'  FAIL  {imdb_id}'))
                failed += 1

        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS(
            f'Done: {imported} imported, {skipped} skipped, {failed} failed'
        ))
