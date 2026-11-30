/** French translations, keyed by the English text used in the code. */
const fr: Record<string, string> = {
  // App shell, Sidebar, AvatarMenu
  "Open menu": "Ouvrir le menu",
  "Close menu": "Fermer le menu",
  "Dashboard": "Tableau de bord",
  "Upload Course": "Importer un cours",
  "Quiz": "Quiz",
  "Flashcards": "Flashcards",
  "Progress": "Progression",
  "1-day streak": "Série de 1 jour",
  "{n}-day streak": "Série de {n} jours",
  "Study every day to grow it": "Révise chaque jour pour l'allonger",
  "Answer a question to start one": "Réponds à une question pour en lancer une",
  "Account menu": "Menu du compte",
  "Profile": "Profil",
  "Give feedback": "Donner ton avis",
  "Language": "Langue",
  "Log out": "Se déconnecter",

  // Shared UI
  "Something went wrong": "Un problème est survenu",
  "Try again": "Réessayer",
  "Back": "Retour",
  "Cancel": "Annuler",
  "Delete": "Supprimer",
  "Deleting...": "Suppression…",

  // DeleteAccount
  "Delete account": "Supprimer le compte",
  "Permanently deletes your account, courses, quizzes, flashcards and progress. This cannot be undone.":
    "Supprime définitivement ton compte, tes cours, quiz, flashcards et ta progression. C'est irréversible.",
  "Delete my account": "Supprimer mon compte",
  "Type {word} to confirm": "Tape {word} pour confirmer",
  "Delete permanently": "Supprimer définitivement",

  // Dashboard
  "there": "toi",
  "Good morning, {name}": "Bonjour, {name}",
  "Good afternoon, {name}": "Bon après-midi, {name}",
  "Good evening, {name}": "Bonsoir, {name}",
  "Could not delete the course: {error}": "Impossible de supprimer le cours : {error}",
  "Loading your dashboard...": "Chargement de ton tableau de bord…",
  "QUICK PLAY": "PARTIE RAPIDE",
  "{n} questions · about {min} min": "{n} questions · environ {min} min",
  "Play quiz": "Jouer au quiz",
  "Courses": "Cours",
  "Questions": "Questions",
  "Upload new course": "Importer un nouveau cours",
  "Start a quiz": "Lancer un quiz",
  "Review flashcards": "Réviser les flashcards",
  "Your first quiz is one upload away": "Ton premier quiz n'est qu'à un import",
  "Upload a course (PDF, Word, PowerPoint or Markdown) and Blyppo writes a quiz and a flashcard deck from it.":
    "Importe un cours (PDF, Word, PowerPoint ou Markdown) et Blyppo en tire un quiz et un paquet de flashcards.",
  "Upload a course": "Importer un cours",
  "Your courses": "Tes cours",
  "Search courses": "Rechercher un cours",
  "Sort courses": "Trier les cours",
  "Most recent": "Les plus récents",
  "Name (A-Z)": "Nom (A-Z)",
  "No course matches \"{query}\".": "Aucun cours ne correspond à « {query} ».",
  "No course matches these filters.": "Aucun cours ne correspond à ces filtres.",
  "Delete {course}": "Supprimer {course}",
  "Delete course": "Supprimer le cours",
  "This deletes the course, its questions, flashcards and your progress on it.":
    "Cela supprime le cours, ses questions, ses flashcards et ta progression dessus.",
  "Could not save the tags: {error}": "Impossible d'enregistrer les tags : {error}",
  "Could not save the pin: {error}": "Impossible d'enregistrer l'épingle : {error}",
  "Could not delete the selected courses: {error}":
    "Impossible de supprimer les cours sélectionnés : {error}",
  "Pinned": "Épinglés",
  "Pin course": "Épingler le cours",
  "Unpin course": "Détacher le cours",
  "Pin {course}": "Épingler {course}",
  "Unpin {course}": "Détacher {course}",
  "Select {course}": "Sélectionner {course}",
  "Tag": "Tag",
  "New tag": "Nouveau tag",
  "Add tag": "Ajouter le tag",
  "Add tag to selection": "Tag pour la sélection",
  "Remove {tag}": "Retirer {tag}",
  "Clear filters": "Effacer les filtres",
  "Clear selection": "Tout désélectionner",
  "{n} selected": "{n} sélectionné(s)",
  "Delete selected": "Supprimer la sélection",
  "Confirm delete": "Confirmer la suppression",
  "Generate quiz": "Générer le quiz",
  "Generating quiz...": "Génération du quiz…",
  "{n} question": "{n} question",
  "{n} questions": "{n} questions",
  "Generate flashcards": "Générer les flashcards",
  "Generating flashcards...": "Génération des flashcards…",
  "{n} flashcard": "{n} flashcard",
  "{n} flashcards": "{n} flashcards",

  // Upload
  "Pausing between generations...": "Petite pause entre les générations…",
  "Please enter a course title before uploading.": "Saisis un titre de cours avant d'importer.",
  "File exceeds the {mb} MB limit of your plan.": "Le fichier dépasse la limite de {mb} Mo de ton forfait.",
  "Unsupported file type. Please upload a PDF, Word, PowerPoint, OpenDocument, EPUB, TXT or MD file.":
    "Type de fichier non pris en charge. Importe un fichier PDF, Word, PowerPoint, OpenDocument, EPUB, TXT ou MD.",
  "Uploading document": "Envoi du document",
  "Extracting text and saving to your library": "Extraction du texte et enregistrement dans ta bibliothèque",
  "Back to Dashboard": "Retour au tableau de bord",
  "New quiz from your notes": "Un nouveau quiz à partir de tes notes",
  "Upload a course and Blyppo writes a quiz and a flashcard deck from it":
    "Importe un cours et Blyppo en tire un quiz et un paquet de flashcards",
  "Course title": "Titre du cours",
  "e.g. Introduction to Algorithms - Chapter 1-4": "ex. Introduction à l'algorithmique - Chapitres 1 à 4",
  "Drop it here!": "Lâche-le ici !",
  "Drop your file here": "Dépose ton fichier ici",
  "or {browse} your files": "ou {browse} dans tes fichiers",
  "click to browse": "clique pour parcourir",
  "Max {mb} MB · text only, no scanned PDFs": "{mb} Mo max · texte uniquement, pas de PDF scannés",
  "{plan} plan": "Forfait {plan}",
  "{left} of {limit} uploads left today": "{left} imports restants sur {limit} aujourd'hui",
  "up to {n} uploads per 24 h": "jusqu'à {n} imports par 24 h",
  "RECENT COURSES": "COURS RÉCENTS",
  "Play": "Jouer",
  "Processing your material...": "Traitement de ton document…",
  "Extracting text…": "Extraction du texte…",
  "Uploading": "Envoi",
  "Generating study materials...": "Création de tes supports de révision…",
  "This may take a few seconds": "Ça peut prendre quelques secondes",
  "Creating quiz questions...": "Création des questions du quiz…",
  "Course ready!": "Cours prêt !",
  "Quiz: {error}": "Quiz : {error}",
  "Quiz generated": "Quiz généré",
  "Flashcards: {error}": "Flashcards : {error}",
  "Flashcards generated": "Flashcards générées",
  "Play the quiz now": "Jouer au quiz maintenant",
  "Upload another": "Importer un autre cours",
  "Upload failed": "Échec de l'import",

  // Notifications (Profile)
  "Notifications": "Notifications",
  "App news and important account updates on this device. Nothing else: no ads, no email.":
    "Les nouveautés de Blyppo et les informations importantes de ton compte, sur cet appareil. Rien d'autre : pas de publicité, pas d'e-mail.",
  "Checking notifications…": "Vérification des notifications…",
  "Notifications do not work inside the app you came from. Open Blyppo in Chrome or Safari.":
    "Les notifications ne fonctionnent pas dans l'appli depuis laquelle tu as ouvert Blyppo. Ouvre Blyppo dans Chrome ou Safari.",
  "This browser cannot receive notifications. Install Chrome (Android) or Firefox, then open Blyppo there.":
    "Ce navigateur ne peut pas recevoir de notifications. Installe Chrome (Android) ou Firefox, puis ouvre Blyppo dedans.",
  "Open Blyppo over HTTPS to enable notifications.":
    "Ouvre Blyppo en HTTPS pour activer les notifications.",
  "On iPhone, open Blyppo in Safari, tap Share, then Add to Home Screen. Notifications work only in the installed app.":
    "Sur iPhone, ouvre Blyppo dans Safari, touche Partager, puis « Sur l'écran d'accueil ». Les notifications ne marchent que dans l'app installée.",
  "Notifications are blocked for Blyppo. Allow them in your browser or phone settings, then check again.":
    "Les notifications sont bloquées pour Blyppo. Autorise-les dans les réglages du navigateur ou du téléphone, puis vérifie à nouveau.",
  "Android: Settings → Apps → Chrome → Notifications. Battery saver can also delay them.":
    "Android : Réglages → Applications → Chrome → Notifications. L'économiseur de batterie peut aussi les retarder.",
  "iPhone and iPad: Settings → Notifications → Blyppo.":
    "iPhone et iPad : Réglages → Notifications → Blyppo.",
  "Computer: lock icon in the address bar → Notifications → Allow.":
    "Ordinateur : icône cadenas dans la barre d'adresse → Notifications → Autoriser.",
  "Notifications can also be blocked by your phone settings. {hint}":
    "Les notifications peuvent aussi être bloquées par les réglages du téléphone. {hint}",
  "This phone cannot reach the push service. Check that Google Play services is enabled, or try Chrome.":
    "Ce téléphone n'atteint pas le service de notifications. Vérifie que les services Google Play sont activés, ou essaie Chrome.",
  "Private browsing or a storage setting blocks notifications. Open a normal window and try again.":
    "La navigation privée ou un réglage de stockage bloque les notifications. Ouvre une fenêtre normale et réessaie.",
  "This device is ready but the subscription could not be saved. Check your connection and try again.":
    "L'appareil est prêt mais l'enregistrement a échoué. Vérifie ta connexion et réessaie.",
  "No internet connection. Check your connection and try again.":
    "Pas de connexion Internet. Vérifie ta connexion et réessaie.",
  "Your browser did not show the permission request. Allow notifications for this site from the lock icon next to the address, then try again.":
    "Ton navigateur n'a pas affiché la demande d'autorisation. Autorise les notifications pour ce site via l'icône cadenas à côté de l'adresse, puis réessaie.",
  "Checking…": "Vérification…",
  "Check again": "Vérifier à nouveau",
  "Enabling…": "Activation…",
  "Enable notifications": "Activer les notifications",
  "You can turn them off at any time.": "Tu peux les désactiver à tout moment.",
  "Notifications are enabled on this device.": "Les notifications sont activées sur cet appareil.",
  "Send a test notification": "Envoyer une notification de test",
  "Disabling…": "Désactivation…",
  "Disable notifications": "Désactiver les notifications",
  "Notifications are disabled on this device.": "Les notifications sont désactivées sur cet appareil.",
  "The test notification works: you are all set for Blyppo news.":
    "La notification de test fonctionne : tu es prêt à recevoir les nouveautés de Blyppo.",
  "Test notification sent to {n} device(s).": "Notification de test envoyée à {n} appareil(s).",
  "No device is subscribed for this account yet.":
    "Aucun appareil n'est encore abonné pour ce compte.",
  "Could not check notifications: {message}":
    "Impossible de vérifier les notifications : {message}",
  "Could not enable notifications: {message}":
    "Impossible d'activer les notifications : {message}",
  "Could not disable notifications: {message}":
    "Impossible de désactiver les notifications : {message}",
  "Could not send the test notification: {message}":
    "Impossible d'envoyer la notification de test : {message}",
  "Stay in the loop": "Reste informé",
  "Turn on notifications on this device to get Blyppo news. You can also do it later from your profile.":
    "Active les notifications sur cet appareil pour recevoir les nouveautés de Blyppo. Tu peux aussi le faire plus tard depuis ton profil.",
  "iPhone and iPad: notifications require the app installed on the home screen (iOS 16.4 or later).":
    "iPhone et iPad : les notifications nécessitent l'app installée sur l'écran d'accueil (iOS 16.4 ou plus récent).",
}

export default fr
