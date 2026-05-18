Here is a comprehensive design specification and business flow analysis for **Filme Verse**, based on the wireframes you’ve provided.

---

### **1. Global UI & Navigation**

The app utilizes a persistent top navigation bar across most screens to ensure seamless user routing.

* **Top Header Bar:** * **Left:** "Back" arrow, "Hamburger" menu icon, and "Home" icon.
* **Center:** The app title "Filme Verse".
* **Right:** "Messages" icon, "Search" magnifying glass and text field, and "Profile" icon.


* **Hamburger Menu (`menuHamburguer.png`):** Acts as the primary directory, sliding out to offer links to: *Início* (Home), *Perfil* (Profile), *Eventos* (Events), *Mensagem* (Messages), *Entrar/Log In*, and *Criar Conta* (Create Account).

---

### **2. Screen Descriptions & Interactions**

#### **A. Authentication**

* **Log In (`login.png`) & Create Account (`criarConta.png`):** Minimalist, conversion-focused screens. Users enter their Email and Password. Both screens feature a text link at the bottom to toggle between signing up and logging in.

#### **B. Main Dashboard & Discovery**

* **Home / Início (`paginaPrincipal.png`):** The landing page post-authentication.
* Features two main horizontal scroll/grid sections: **Filmes em alta** (Trending Movies) and **Novidades de amigos** (Friends' updates).
* Each movie card includes a "Heart" icon for quick favoriting.
* Features a direct "Eventos" calendar button for quick access to the social calendar.
* *Interaction:* Clicking a movie card routes the user to the Movie Details screen.



#### **C. Movie Details**

* **Movie Page (`detalhesFilme.jpg`):** The central hub for a specific film (e.g., *Lost Highway*).
* Displays poster, star rating, year, genres, streaming platforms, and a text description.
* Includes an interactive 5-star rating system and a text box to leave a review.
* **Event Integration:** Displays a list of upcoming user-created events specific to that movie (e.g., screenings at Cinema Nimas or Cinemateca) with dates and times.



#### **D. Event Management**

* **Events Feed (`eventos.png`):** * Features a search bar and tabbed navigation to switch between **Todos os Eventos** (All Events) and **Criados por mim** (Created by me).
* Event cards display basic info, an RSVP toggle button ("Confirmar/Cancelar Presença"), a "Detalhes" link, and a message icon to share the event.


* **Create Event (`criarEvento.png`) & Success Popup (`pop-upEventoCriado.png`):** * A form allowing users to name an event, select a movie from a dropdown, pick a date/time, and add text details.
* Upon clicking "Criar", a modal confirms the creation.


* **Event Details (`detalhesEvento.png`):** An expanded view showing the event description, total number of confirmed attendees, and a persistent CTA to cancel or confirm attendance.
* **Share Event Popup (`pop-upEnviarEvento.png`):** Triggered by the envelope icon on an event card. Opens a modal with a contact list (Artur, Carolina, etc.) allowing the user to select friends and send the event directly to their inboxes.

#### **E. Social & Communication**

* **Inbox (`chats.png`):** A list of all active conversations. Unread messages are indicated by a bold numbered badge (e.g., "1"). Includes a contact search bar.
* **Private Chat (`chatprivado.png`):** A split-screen view. The left sidebar keeps the active chat list visible, while the main panel shows the message history with a specific user. Features a text input field, an emoji picker, a voice note microphone, and a send button.

#### **F. User Profile**

* **Profile (`perfil.png`):** The user's personal dashboard.
* **Identity & Stats:** Shows avatar, name, and gamified statistics (Movies Watched, Watched This Year, Following, Followers).
* **Content Shelves:** Displays horizontal scroll lists of "Filmes Favoritos" and "Últimos Vistos" (Recently Watched).
* **My Events Calendar:** A personalized checklist of upcoming events the user has RSVP'd to.



---

### **3. Business Flow & Value Proposition**

The "Filme Verse" business model creates a **"Social-to-Offline" loop**, blending the tracking mechanics of Letterboxd with the event coordination of Meetup. Here is the core user journey:

1. **Discovery:** Users log in and browse trending movies or see what their friends are watching on the *Início* page.
2. **Engagement:** A user clicks on a movie they want to see, reads reviews, and logs it or favorites it.
3. **Action/Creation:** Realizing a classic movie is playing locally (or wanting to host a watch party), the user clicks "Criar Evento" linked to that specific film.
4. **Viral Sharing:** The user clicks the share icon on their newly created event and sends it to friends via the internal *Mensagens* system.
5. **Community Conversion:** Friends receive the message, discuss logistics in the chat ("Vou de autocarro!"), and click to confirm their presence.
6. **Retention:** The confirmed event automatically populates in their *Perfil* checklist, keeping them returning to the app to manage their personal cinematic social calendar.
