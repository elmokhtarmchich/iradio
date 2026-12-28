(function () {
    const STORAGE_KEY = 'iradio_lang';
    const SUPPORTED_LANGS = ['ar', 'fr', 'en'];

    const TRANSLATIONS = {
        en: {
            // Header
            'nav.home_aria': 'iRadio.ma Home',
            'nav.primary_aria': 'Primary navigation',
            'nav.support': 'Support',
            'nav.support_title': 'Support iRadio.ma',
            'nav.alerts': 'Alerts',
            'nav.alerts_title': 'Notifications',
            'nav.alerts_aria': 'Enable notifications',
            'nav.app': 'App',
            'nav.app_title': 'Add as Web App',
            'nav.blog': 'Blog',
            'nav.blog_title': 'Blog',
            'nav.search_placeholder': 'Search radio stations...',
            'nav.search_aria': 'Search for a radio station',
            'nav.search_toggle_aria': 'Search radio stations',
            'nav.search_toggle_title': 'Search stations',
            'nav.search_clear': 'Clear search',
            'nav.search_close': 'Cancel',
            'nav.search_close_aria': 'Close search',
            'nav.lang_title': 'Change language',
            'nav.lang_aria': 'Change language',
            'nav.lang_menu_aria': 'Select language',
            'nav.menu': 'Menu',
            'nav.menu_title': 'Open menu',
            'nav.menu_close': 'Close menu',
            'nav.menu_aria': 'Navigation menu',
            'nav.quick_actions_aria': 'Quick actions',

            // Notifications & Toasts
            'toast.notify_unsupported': 'Browser notifications are not supported on this device.',
            'toast.notify_already': 'Station alerts are already enabled.',
            'toast.notify_blocked': 'Notifications are blocked in your browser settings.',
            'toast.notify_enabled': 'Notifications enabled for iRadio.ma updates.',
            'toast.notify_body': 'Live Moroccan radio alerts are now active.',
            'toast.notify_denied': 'Notification permission was not granted.',
            'toast.notify_error': 'Could not enable notifications in this view.',
            'toast.stream_unavailable': 'Stream is currently unavailable for this station.',
            'toast.stream_connect_error': 'Unable to connect to this station right now.',
            'toast.stream_format_error': 'This station stream format is currently unavailable.',
            'toast.stream_failed_keepalive': '"{name}" is unavailable right now. Use Next/Prev to switch stations.',
            'toast.stream_skipped': '"{name}" is unavailable — skipped to the next station.',
            'toast.load_error': 'Could not load radio stations. Please try again later.',
            'offline.banner': 'You are currently offline. Please check your internet connection.',

            // Player
            'player.now_playing_default': 'Now Playing ...',
            'player.select_station': 'Select a station',
            'player.now_playing_prefix': 'Now playing: {title}',
            'player.web': 'Web',
            'player.web_title': 'Visit station website',
            'player.web_visit': 'Visit {name} website ({host})',
            'player.web_visit_aria': 'Visit {name} website',
            'player.web_none': 'No website available for this station',
            'player.web_none_aria': 'No website available',
            'player.prev_alt': 'Previous',
            'player.play_alt': 'Play/Pause',
            'player.next_alt': 'Next',
            'player.cover_alt': 'Album Cover',
            'player.status_prefix': 'Playback status: {status}',
            'status.paused': 'Paused',
            'status.paused_title': 'Playback paused',
            'status.buffering': 'Buffering',
            'status.buffering_title': 'Connecting to radio stream...',
            'status.playing': 'Live',
            'status.playing_title': 'Stream is playing live',
            'status.error': 'Offline',
            'status.error_title': 'Stream unavailable or failed to load',
            'player.stream_failed_hint': 'Stream unavailable · Tap Next/Prev or Play to retry',

            // Playlist / Categories / Bundles
            'cat.All': 'All',
            'cat.Music': 'Music',
            'cat.Religious': 'Religious',
            'cat.News & Talk': 'News & Talk',
            'cat.Arabic': 'Arabic',
            'cat.International': 'International',
            'cat.Public': 'Public',
            'cat.Sports': 'Sports',
            'cat.College': 'College',
            'cat.أطفال': 'Kids',
            'cat.Community': 'Community',
            'cat.__favorites__': 'Favorites',
            'cat.__recent__': 'Recent',
            'country.All': 'All countries',
            'country.Morocco': 'Morocco',
            'country.France': 'France',
            'country.Belgium': 'Belgium',
            'country.Netherlands': 'Netherlands',
            'country.UK': 'UK',
            'country.Qatar': 'Qatar',
            'country.UAE': 'UAE',
            'country.Saudi Arabia': 'Saudi Arabia',
            'country.Russia': 'Russia',
            'country.International': 'International',
            'filter.country_aria': 'Filter by country',
            'fav.add': 'Add {name} to favorites',
            'fav.remove': 'Remove {name} from favorites',
            'fav.add_short': 'Save',
            'fav.remove_short': 'Saved',
            'fav.added_toast': '{name} added to favorites.',
            'fav.removed_toast': '{name} removed from favorites.',
            'fav.empty_title': 'No favorite stations yet.',
            'fav.empty_hint': 'Tap the heart in the player to save the current station here.',
            'fav.browse_all': 'Browse all stations',
            'recent.empty_title': 'No recently played stations yet.',
            'recent.empty_hint': 'Stations you listen to will appear here for quick access.',
            'filter.empty_title': 'No stations match the selected filters.',
            'filter.reset_btn': 'Reset filters',
            'bundle.name': '{title} Bundle',
            'bundle.count': '{count} stations',
            'search.empty_prefix': 'No radio stations matched "',
            'search.empty_suffix': '".',
            'search.clear_btn': 'Clear search',

            // Sidebar Scroll Cues
            'scroll.more': 'More',
            'scroll.more_aria': 'Scroll down for more',
            'scroll.top_aria': 'Scroll back to top',
            'scroll.top_title': 'Back to top',

            // Shared Promo Cards
            'webapp.title': 'Install as Web App ⓘ',
            'webapp.info': 'This site can be installed as a web app on your device. Tap the button below to add it.',
            'webapp.btn': 'Add Web App',
            'social.title': 'Follow us on social media',
            'social.info': 'Stay up to date with the latest news and updates on our social channels.',
            'support.title': 'Support iRadio.ma',
            'support.info': 'iRadio.ma is 100% free. Your contribution helps cover server costs and keeps the service running.',
            'support.paypal_divider': 'Or via PayPal',
            'support.details_link': 'Support page & details',

            // Footer
            'footer.description': 'Your one-stop destination for Moroccan and Arabic radio.',
            'footer.menu': 'Menu',
            'footer.support': 'Support',
            'footer.home': 'Home',
            'footer.about': 'About',
            'footer.contact': 'Contact',
            'footer.donate': 'Donate',
            'footer.privacy': 'Privacy Policy',
            'footer.rights': 'All rights reserved.',

            // Index Meta
            'meta.index.title': 'Morocco FM/AM Radio. Listen Live on iRadio.ma',
            'meta.index.desc': 'Listen to live Moroccan and Arabic radio stations online for free on iRadio.ma.',

            // About Page
            'meta.about.title': 'About Us - iRadio.ma',
            'meta.about.desc': 'Learn more about iRadio.ma, our mission, and our team.',
            'about.title': 'About Us',
            'about.body': 'Welcome to iRadio.ma, your number one destination for Moroccan radio stations. We are dedicated to bringing you the best of Moroccan radio with a focus on reliability, user experience, and ease of access. Founded in 2020, iRadio.ma has come a long way since its beginnings. We hope you enjoy listening as much as we enjoy offering the service to you. If you have any questions or feedback, feel free to contact us.',

            // Contact Page
            'meta.contact.title': 'Contact Us - iRadio.ma',
            'meta.contact.desc': 'Get in touch with iRadio.ma. Send us your questions and feedback.',
            'contact.title': 'Contact Us',
            'contact.subtitle': 'Have a question or feedback? Fill out the form below to get in touch.',
            'contact.name': 'Name',
            'contact.email': 'Email',
            'contact.message': 'Message',
            'contact.submit': 'Send',
            'contact.wait': 'Please wait...',
            'contact.success': 'Your message has been sent successfully!',
            'contact.fail_prefix': 'Failed to send: ',
            'contact.fail_default': 'Could not send message.',
            'contact.error': 'An error occurred while submitting the form.',

            // Donate Page
            'meta.donate.title': 'Donate - iRadio.ma',
            'meta.donate.desc': 'Support iRadio.ma to help keep the service free and online.',
            'donate.title': 'Support iRadio.ma',
            'donate.body': 'iRadio.ma is a free service, and we would love to keep it that way. Your support helps us cover server and development costs. If you find our service useful, please consider making a small contribution to help us continue. Every contribution, big or small, means a lot to our future.',
            'donate.methods': 'You can support us via the following methods:',

            // Privacy Page
            'meta.privacy.title': 'Privacy Policy - iRadio.ma',
            'meta.privacy.desc': 'iRadio.ma privacy policy covering cookies, analytics, streaming, and payment processing.',
            'privacy.title': 'Privacy Policy',
            'privacy.updated': 'Last updated: 2026',
            'privacy.intro_pre': 'At ',
            'privacy.intro_post': ', we respect our visitors’ privacy and are committed to protecting their personal information. This policy explains what information may be collected when you use the site and how it is used and protected.',
            'privacy.s1.title': '1. Information We Collect',
            'privacy.s1.i1_label': 'Usage data & analytics:',
            'privacy.s1.i1_text': ' We use Google Analytics to collect general, non-identifying statistics about visits, such as pages viewed, device type, and browser, in order to improve site performance and service quality.',
            'privacy.s1.i2_label': 'Contact form:',
            'privacy.s1.i2_pre': ' When you send a message through the ',
            'privacy.s1.i2_link': 'Contact page',
            'privacy.s1.i2_post': ', we use your name, email address, and message solely to respond to your inquiry, protected by Google reCAPTCHA to prevent spam.',
            'privacy.s1.i3_label': 'Local preferences:',
            'privacy.s1.i3_text': ' Your browser may store certain playback, language, or display preferences locally on your device to improve your listening experience.',
            'privacy.s2.title': '2. Cookies & Campaign Measurement',
            'privacy.s2.p': 'We use cookies and similar technologies to measure site performance and understand the effectiveness of our digital campaigns:',
            'privacy.s2.i1': 'Analytics cookies (such as Google Analytics) help us measure traffic and improve service quality.',
            'privacy.s2.i2': 'We may use measurement tags to evaluate iRadio.ma promotional campaigns without displaying intrusive third-party ads inside the player.',
            'privacy.s2.i3_pre': 'You can manage tracking and ad preferences in ',
            'privacy.s2.i3_link': 'Google Ad Settings',
            'privacy.s2.i3_post': ' or disable cookies in your browser settings.',
            'privacy.s3.title': '3. Radio Streams & External Links',
            'privacy.s3.p': 'iRadio.ma acts as a directory and player connecting you to live audio streams hosted by radio broadcasters. When you play a station or visit its official website, your browser connects directly to third-party servers governed by their own privacy policies.',
            'privacy.s4.title': '4. Donations & Payment Processing',
            'privacy.s4.p_pre': 'All donations and financial contributions are processed by trusted third-party payment providers (',
            'privacy.s4.p_mid': ' and ',
            'privacy.s4.p_post': '). iRadio.ma never stores or processes your payment card details on its servers.',
            'privacy.s5.title': '5. Contact Us',
            'privacy.s5.p_pre': 'If you have any questions about this privacy policy or wish to request deletion of any data you submitted to us, reach us via the ',
            'privacy.s5.p_link': 'Contact page',
            'privacy.s5.p_mid': ' or email ',
            'privacy.s5.p_end': '.'
        },
        fr: {
            // Header
            'nav.home_aria': 'Accueil iRadio.ma',
            'nav.primary_aria': 'Navigation principale',
            'nav.support': 'Soutenir',
            'nav.support_title': 'Soutenir iRadio.ma',
            'nav.alerts': 'Alertes',
            'nav.alerts_title': 'Notifications',
            'nav.alerts_aria': 'Activer les notifications',
            'nav.app': 'App',
            'nav.app_title': 'Ajouter comme application Web',
            'nav.blog': 'Blog',
            'nav.blog_title': 'Blog',
            'nav.search_placeholder': 'Rechercher une radio...',
            'nav.search_aria': 'Rechercher une station de radio',
            'nav.search_toggle_aria': 'Rechercher des stations de radio',
            'nav.search_toggle_title': 'Rechercher des stations',
            'nav.search_clear': 'Effacer la recherche',
            'nav.search_close': 'Annuler',
            'nav.search_close_aria': 'Fermer la recherche',
            'nav.lang_title': 'Changer de langue',
            'nav.lang_aria': 'Changer de langue',
            'nav.lang_menu_aria': 'Choisir la langue',
            'nav.menu': 'Menu',
            'nav.menu_title': 'Ouvrir le menu',
            'nav.menu_close': 'Fermer le menu',
            'nav.menu_aria': 'Menu de navigation',
            'nav.quick_actions_aria': 'Actions rapides',

            // Notifications & Toasts
            'toast.notify_unsupported': 'Les notifications ne sont pas prises en charge sur cet appareil.',
            'toast.notify_already': 'Les alertes radio sont déjà activées.',
            'toast.notify_blocked': 'Les notifications sont bloquées dans les paramètres du navigateur.',
            'toast.notify_enabled': 'Notifications activées pour les mises à jour d’iRadio.ma.',
            'toast.notify_body': 'Les alertes radio en direct sont maintenant actives.',
            'toast.notify_denied': 'L’autorisation de notification n’a pas été accordée.',
            'toast.notify_error': 'Impossible d’activer les notifications ici.',
            'toast.stream_unavailable': 'Le flux est actuellement indisponible pour cette station.',
            'toast.stream_connect_error': 'Impossible de se connecter à cette station pour le moment.',
            'toast.stream_format_error': 'Le format de ce flux est actuellement indisponible.',
            'toast.stream_failed_keepalive': '« {name} » est indisponible pour le moment. Utilisez Suivant/Préc. pour changer.',
            'toast.stream_skipped': '« {name} » est indisponible — passage à la station suivante.',
            'toast.load_error': 'Impossible de charger les stations. Veuillez réessayer plus tard.',
            'offline.banner': 'Vous êtes actuellement hors ligne. Veuillez vérifier votre connexion Internet.',

            // Player
            'player.now_playing_default': 'À l’écoute ...',
            'player.select_station': 'Choisissez une station',
            'player.now_playing_prefix': 'En cours : {title}',
            'player.web': 'Web',
            'player.web_title': 'Visiter le site de la station',
            'player.web_visit': 'Visiter le site de {name} ({host})',
            'player.web_visit_aria': 'Visiter le site de {name}',
            'player.web_none': 'Aucun site web disponible pour cette station',
            'player.web_none_aria': 'Aucun site web disponible',
            'player.prev_alt': 'Précédent',
            'player.play_alt': 'Lecture/Pause',
            'player.next_alt': 'Suivant',
            'player.cover_alt': 'Pochette',
            'player.status_prefix': 'État de lecture : {status}',
            'status.paused': 'Pause',
            'status.paused_title': 'Lecture en pause',
            'status.buffering': 'Chargement',
            'status.buffering_title': 'Connexion au flux radio...',
            'status.playing': 'En direct',
            'status.playing_title': 'Lecture en direct',
            'status.error': 'Hors ligne',
            'status.error_title': 'Flux indisponible ou erreur de chargement',
            'player.stream_failed_hint': 'Flux indisponible · Suivant/Préc. ou Lecture pour réessayer',

            // Playlist / Categories / Bundles
            'cat.All': 'Toutes',
            'cat.Music': 'Musique',
            'cat.Religious': 'Religion',
            'cat.News & Talk': 'Infos & Débats',
            'cat.Arabic': 'Arabe',
            'cat.International': 'International',
            'cat.Public': 'Publique',
            'cat.Sports': 'Sport',
            'cat.College': 'Étudiante',
            'cat.أطفال': 'Enfants',
            'cat.Community': 'Locale',
            'cat.__favorites__': 'Favoris',
            'cat.__recent__': 'Récents',
            'country.All': 'Tous pays',
            'country.Morocco': 'Maroc',
            'country.France': 'France',
            'country.Belgium': 'Belgique',
            'country.Netherlands': 'Pays-Bas',
            'country.UK': 'Royaume-Uni',
            'country.Qatar': 'Qatar',
            'country.UAE': 'Émirats',
            'country.Saudi Arabia': 'Arabie saoudite',
            'country.Russia': 'Russie',
            'country.International': 'International',
            'filter.country_aria': 'Filtrer par pays',
            'fav.add': 'Ajouter {name} aux favoris',
            'fav.remove': 'Retirer {name} des favoris',
            'fav.add_short': 'Favori',
            'fav.remove_short': 'Ajouté',
            'fav.added_toast': '{name} ajouté aux favoris.',
            'fav.removed_toast': '{name} retiré des favoris.',
            'fav.empty_title': 'Aucune station favorite pour le moment.',
            'fav.empty_hint': 'Appuyez sur le cœur dans le lecteur pour garder la station ici.',
            'fav.browse_all': 'Voir toutes les stations',
            'recent.empty_title': 'Aucune station écoutée récemment.',
            'recent.empty_hint': 'Les stations que vous écoutez apparaîtront ici pour un accès rapide.',
            'filter.empty_title': 'Aucune station ne correspond aux filtres sélectionnés.',
            'filter.reset_btn': 'Réinitialiser les filtres',
            'bundle.name': 'Bouquet {title}',
            'bundle.count': '{count} stations',
            'search.empty_prefix': 'Aucune station ne correspond à « ',
            'search.empty_suffix': ' ».',
            'search.clear_btn': 'Effacer la recherche',

            // Sidebar Scroll Cues
            'scroll.more': 'Plus',
            'scroll.more_aria': 'Faire défiler vers le bas',
            'scroll.top_aria': 'Revenir en haut',
            'scroll.top_title': 'Haut de page',

            // Shared Promo Cards
            'webapp.title': 'Installer comme application ⓘ',
            'webapp.info': 'Ce site peut être installé comme application Web sur votre appareil. Appuyez sur le bouton ci-dessous pour l’ajouter.',
            'webapp.btn': 'Ajouter l’application',
            'social.title': 'Suivez-nous sur les réseaux sociaux',
            'social.info': 'Retrouvez nos dernières actualités et nouveautés sur nos réseaux sociaux.',
            'support.title': 'Soutenir iRadio.ma',
            'support.info': 'iRadio.ma est 100 % gratuit. Votre contribution nous aide à couvrir les frais d’hébergement et à faire vivre le service.',
            'support.paypal_divider': 'Ou via PayPal',
            'support.details_link': 'Page de soutien et détails',

            // Footer
            'footer.description': 'Votre destination unique pour les radios marocaines et arabes.',
            'footer.menu': 'Menu',
            'footer.support': 'Soutien',
            'footer.home': 'Accueil',
            'footer.about': 'À propos',
            'footer.contact': 'Contact',
            'footer.donate': 'Faire un don',
            'footer.privacy': 'Confidentialité',
            'footer.rights': 'Tous droits réservés.',

            // Index Meta
            'meta.index.title': 'Radio Maroc FM/AM. Écouter la WebRadio sur iRadio.ma',
            'meta.index.desc': 'Écoutez les stations de radio marocaines et arabes en direct et gratuitement sur iRadio.ma.',

            // About Page
            'meta.about.title': 'À propos - iRadio.ma',
            'meta.about.desc': 'En savoir plus sur iRadio.ma, notre mission et notre équipe.',
            'about.title': 'À propos',
            'about.body': 'Bienvenue sur iRadio.ma, votre destination de référence pour écouter les stations de radio marocaines. Nous nous engageons à vous offrir le meilleur de la radio marocaine en mettant l’accent sur la fiabilité, l’expérience utilisateur et la simplicité d’accès. Lancé en 2020, iRadio.ma a beaucoup évolué depuis ses débuts. Nous espérons que vous appréciez l’écoute autant que nous aimons vous proposer ce service. Pour toute question ou remarque, n’hésitez pas à nous contacter.',

            // Contact Page
            'meta.contact.title': 'Contact - iRadio.ma',
            'meta.contact.desc': 'Contactez iRadio.ma. Envoyez-nous vos questions et suggestions.',
            'contact.title': 'Contactez-nous',
            'contact.subtitle': 'Une question ou une suggestion ? Remplissez le formulaire ci-dessous pour nous écrire.',
            'contact.name': 'Nom',
            'contact.email': 'E-mail',
            'contact.message': 'Message',
            'contact.submit': 'Envoyer',
            'contact.wait': 'Veuillez patienter...',
            'contact.success': 'Votre message a été envoyé avec succès !',
            'contact.fail_prefix': 'Échec de l’envoi : ',
            'contact.fail_default': 'Impossible d’envoyer le message.',
            'contact.error': 'Une erreur s’est produite lors de l’envoi du formulaire.',

            // Donate Page
            'meta.donate.title': 'Faire un don - iRadio.ma',
            'meta.donate.desc': 'Soutenez iRadio.ma pour garder le service gratuit et accessible.',
            'donate.title': 'Soutenir iRadio.ma',
            'donate.body': 'iRadio.ma est un service gratuit et nous souhaitons le garder ainsi. Votre soutien nous aide à couvrir les frais de serveurs et de développement. Si notre service vous est utile, vous pouvez faire un petit geste pour nous aider à continuer. Chaque contribution, grande ou petite, est précieuse pour notre avenir.',
            'donate.methods': 'Vous pouvez nous soutenir via les moyens suivants :',

            // Privacy Page
            'meta.privacy.title': 'Politique de confidentialité - iRadio.ma',
            'meta.privacy.desc': 'Politique de confidentialité d’iRadio.ma concernant les cookies, les statistiques, la diffusion et les paiements.',
            'privacy.title': 'Politique de confidentialité',
            'privacy.updated': 'Dernière mise à jour : 2026',
            'privacy.intro_pre': 'Chez ',
            'privacy.intro_post': ', nous respectons la vie privée de nos visiteurs et nous nous engageons à protéger leurs données personnelles. Cette politique explique quelles informations peuvent être collectées lors de l’utilisation du site et comment elles sont utilisées et protégées.',
            'privacy.s1.title': '1. Informations collectées',
            'privacy.s1.i1_label': 'Données d’utilisation et analyses :',
            'privacy.s1.i1_text': ' Nous utilisons Google Analytics pour recueillir des statistiques générales et anonymes sur les visites (pages consultées, type d’appareil, navigateur) afin d’améliorer les performances et la qualité du service.',
            'privacy.s1.i2_label': 'Formulaire de contact :',
            'privacy.s1.i2_pre': ' Lorsque vous envoyez un message via la page ',
            'privacy.s1.i2_link': 'Contact',
            'privacy.s1.i2_post': ', nous utilisons votre nom, votre adresse e-mail et votre message uniquement pour répondre à votre demande, avec une protection Google reCAPTCHA contre le spam.',
            'privacy.s1.i3_label': 'Préférences locales :',
            'privacy.s1.i3_text': ' Votre navigateur peut enregistrer localement certaines préférences de lecture, de langue ou d’affichage afin d’améliorer votre expérience d’écoute.',
            'privacy.s2.title': '2. Cookies et mesure d’audience',
            'privacy.s2.p': 'Nous utilisons des cookies et technologies similaires pour mesurer les performances du site et évaluer nos campagnes numériques :',
            'privacy.s2.i1': 'Les cookies d’analyse (comme Google Analytics) nous aident à mesurer le trafic et à améliorer le service.',
            'privacy.s2.i2': 'Nous pouvons utiliser des balises de mesure pour suivre nos campagnes promotionnelles sans afficher de publicités tierces intrusives dans le lecteur.',
            'privacy.s2.i3_pre': 'Vous pouvez gérer vos préférences de suivi via les ',
            'privacy.s2.i3_link': 'Paramètres Google',
            'privacy.s2.i3_post': ' ou désactiver les cookies dans votre navigateur.',
            'privacy.s3.title': '3. Flux radio et liens externes',
            'privacy.s3.p': 'iRadio.ma fonctionne comme un annuaire et un lecteur vous connectant aux flux audio en direct des stations de radio. Lorsque vous écoutez une station ou visitez son site officiel, votre navigateur se connecte directement à des serveurs tiers soumis à leurs propres politiques de confidentialité.',
            'privacy.s4.title': '4. Dons et traitement des paiements',
            'privacy.s4.p_pre': 'Tous les dons sont traités par des prestataires de paiement externes de confiance (',
            'privacy.s4.p_mid': ' et ',
            'privacy.s4.p_post': '). iRadio.ma ne stocke ni ne traite jamais vos données bancaires sur ses serveurs.',
            'privacy.s5.title': '5. Nous contacter',
            'privacy.s5.p_pre': 'Si vous avez des questions concernant cette politique ou souhaitez demander la suppression des données que vous nous avez transmises, écrivez-nous via la ',
            'privacy.s5.p_link': 'page Contact',
            'privacy.s5.p_mid': ' ou par e-mail à ',
            'privacy.s5.p_end': '.'
        },
        ar: {
            // Header
            'nav.home_aria': 'الرئيسية iRadio.ma',
            'nav.primary_aria': 'التنقل الرئيسي',
            'nav.support': 'ادعمنا',
            'nav.support_title': 'ادعم iRadio.ma',
            'nav.alerts': 'التنبيهات',
            'nav.alerts_title': 'الإشعارات',
            'nav.alerts_aria': 'تفعيل الإشعارات',
            'nav.app': 'التطبيق',
            'nav.app_title': 'إضافة كتطبيق ويب',
            'nav.blog': 'المدونة',
            'nav.blog_title': 'المدونة',
            'nav.search_placeholder': 'ابحث عن إذاعة...',
            'nav.search_aria': 'البحث عن محطة إذاعية',
            'nav.search_toggle_aria': 'البحث عن المحطات الإذاعية',
            'nav.search_toggle_title': 'بحث عن المحطات',
            'nav.search_clear': 'مسح البحث',
            'nav.search_close': 'إلغاء',
            'nav.search_close_aria': 'إغلاق البحث',
            'nav.lang_title': 'تغيير اللغة',
            'nav.lang_aria': 'تغيير اللغة',
            'nav.lang_menu_aria': 'اختر اللغة',
            'nav.menu': 'القائمة',
            'nav.menu_title': 'فتح القائمة',
            'nav.menu_close': 'إغلاق القائمة',
            'nav.menu_aria': 'قائمة التنقل',
            'nav.quick_actions_aria': 'إجراءات سريعة',

            // Notifications & Toasts
            'toast.notify_unsupported': 'الإشعارات غير مدعومة على هذا الجهاز.',
            'toast.notify_already': 'تنبيهات المحطات مفعّلة بالفعل.',
            'toast.notify_blocked': 'الإشعارات محظورة في إعدادات المتصفح.',
            'toast.notify_enabled': 'تم تفعيل الإشعارات لتحديثات iRadio.ma.',
            'toast.notify_body': 'تنبيهات الإذاعات المباشرة مفعّلة الآن.',
            'toast.notify_denied': 'لم يتم منح إذن الإشعارات.',
            'toast.notify_error': 'تعذر تفعيل الإشعارات في هذا العرض.',
            'toast.stream_unavailable': 'البث غير متوفر حالياً لهذه المحطة.',
            'toast.stream_connect_error': 'تعذر الاتصال بهذه المحطة حالياً.',
            'toast.stream_format_error': 'صيغة بث هذه المحطة غير متاحة حالياً.',
            'toast.stream_failed_keepalive': '"{name}" غير متاحة حالياً. استخدم التالي/السابق للتبديل.',
            'toast.stream_skipped': '"{name}" غير متاحة — تم التخطي إلى المحطة التالية.',
            'toast.load_error': 'تعذر تحميل المحطات الإذاعية. يرجى المحاولة لاحقاً.',
            'offline.banner': 'أنت غير متصل بالإنترنت حالياً. يرجى التحقق من الاتصال.',

            // Player
            'player.now_playing_default': 'يبث الآن ...',
            'player.select_station': 'اختر محطة',
            'player.now_playing_prefix': 'يبث الآن: {title}',
            'player.web': 'الموقع',
            'player.web_title': 'زيارة موقع المحطة',
            'player.web_visit': 'زيارة موقع {name} ({host})',
            'player.web_visit_aria': 'زيارة موقع {name}',
            'player.web_none': 'لا يوجد موقع متاح لهذه المحطة',
            'player.web_none_aria': 'لا يوجد موقع متاح',
            'player.prev_alt': 'السابق',
            'player.play_alt': 'تشغيل/إيقاف',
            'player.next_alt': 'التالي',
            'player.cover_alt': 'شعار المحطة',
            'player.status_prefix': 'حالة التشغيل: {status}',
            'status.paused': 'متوقف',
            'status.paused_title': 'التشغيل متوقف مؤقتاً',
            'status.buffering': 'جاري التحميل',
            'status.buffering_title': 'جاري الاتصال بالبث الإذاعي...',
            'status.playing': 'مباشر',
            'status.playing_title': 'البث يعمل مباشرة',
            'status.error': 'غير متصل',
            'status.error_title': 'البث غير متوفر أو تعذر تحميله',
            'player.stream_failed_hint': 'البث غير متاح · اضغط التالي/السابق أو تشغيل لإعادة المحاولة',

            // Playlist / Categories / Bundles
            'cat.All': 'الكل',
            'cat.Music': 'موسيقى',
            'cat.Religious': 'دينية',
            'cat.News & Talk': 'أخبار وحوار',
            'cat.Arabic': 'عربية',
            'cat.International': 'دولية',
            'cat.Public': 'عمومية',
            'cat.Sports': 'رياضة',
            'cat.College': 'جامعية',
            'cat.أطفال': 'أطفال',
            'cat.Community': 'مجتمعية',
            'cat.__favorites__': 'المفضلة',
            'cat.__recent__': 'الأخيرة',
            'country.All': 'كل الدول',
            'country.Morocco': 'المغرب',
            'country.France': 'فرنسا',
            'country.Belgium': 'بلجيكا',
            'country.Netherlands': 'هولندا',
            'country.UK': 'المملكة المتحدة',
            'country.Qatar': 'قطر',
            'country.UAE': 'الإمارات',
            'country.Saudi Arabia': 'السعودية',
            'country.Russia': 'روسيا',
            'country.International': 'دولية',
            'filter.country_aria': 'تصفية حسب الدولة',
            'fav.add': 'إضافة {name} إلى المفضلة',
            'fav.remove': 'إزالة {name} من المفضلة',
            'fav.add_short': 'حفظ',
            'fav.remove_short': 'محفوظ',
            'fav.added_toast': 'تمت إضافة {name} إلى المفضلة.',
            'fav.removed_toast': 'تمت إزالة {name} من المفضلة.',
            'fav.empty_title': 'لا توجد محطات مفضلة بعد.',
            'fav.empty_hint': 'اضغط على أيقونة القلب في المشغل لحفظ المحطة الحالية هنا.',
            'fav.browse_all': 'تصفح كل المحطات',
            'recent.empty_title': 'لا توجد محطات مستمع إليها مؤخراً.',
            'recent.empty_hint': 'ستظهر المحطات التي تشغلها هنا للوصول السريع.',
            'filter.empty_title': 'لا توجد محطات تطابق الفلاتر المختارة.',
            'filter.reset_btn': 'إعادة تعيين الفلاتر',
            'bundle.name': 'باقة {title}',
            'bundle.count': '{count} محطات',
            'search.empty_prefix': 'لا توجد محطات مطابقة لـ "',
            'search.empty_suffix': '".',
            'search.clear_btn': 'مسح البحث',

            // Sidebar Scroll Cues
            'scroll.more': 'المزيد',
            'scroll.more_aria': 'مرر للأسفل لعرض المزيد',
            'scroll.top_aria': 'العودة للأعلى',
            'scroll.top_title': 'العودة للأعلى',

            // Shared Promo Cards
            'webapp.title': 'إضافة على شكل تطبيق ⓘ',
            'webapp.info': 'هذا الموقع يدعم خاصية التنزيل على شكل تطبيق للويب. يمكنك إضافة تطبيق الويب من خلال النقر على الزر في الأسفل.',
            'webapp.btn': 'إضافة تطبيق الويب',
            'social.title': 'تابعنا على وسائل التواصل الاجتماعي',
            'social.info': 'يمكنك متابعة آخر الأخبار والتحديثات من خلال وسائل التواصل الاجتماعي الخاصة بنا.',
            'support.title': 'ادعم iRadio.ma',
            'support.info': 'iRadio.ma خدمة مجانية 100%. مساهمتك تساعدنا في تغطية تكاليف الخوادم والاستمرار في تطوير الخدمة.',
            'support.paypal_divider': 'أو عبر PayPal',
            'support.details_link': 'صفحة الدعم والتفاصيل',

            // Footer
            'footer.description': 'وجهتك الوحيدة لكل ما يتعلق بالراديو.',
            'footer.menu': 'القائمة',
            'footer.support': 'الدعم',
            'footer.home': 'الرئيسية',
            'footer.about': 'من نحن',
            'footer.contact': 'اتصل بنا',
            'footer.donate': 'التبرع',
            'footer.privacy': 'سياسة الخصوصية',
            'footer.rights': 'جميع الحقوق محفوظة.',

            // Index Meta
            'meta.index.title': 'راديو المغرب FM/AM - استمع للبث المباشر على iRadio.ma',
            'meta.index.desc': 'استمع إلى المحطات الإذاعية المغربية والعربية مباشرة ومجاناً على iRadio.ma.',

            // About Page
            'meta.about.title': 'من نحن - iRadio.ma',
            'meta.about.desc': 'تعرف على المزيد حول iRadio.ma ورسالتنا وفريقنا.',
            'about.title': 'من نحن',
            'about.body': 'مرحبًا بك في iRadio.ma، وجهتك الأولى لجميع محطات الراديو المغربية. نحن ملتزمون بأن نقدم لك أفضل ما في الراديو المغربي، مع التركيز على الموثوقية وتجربة المستخدم والتفرد. تأسست iRadio.ma في عام 2020، وقد قطعت شوطًا طويلاً منذ بداياتها. نأمل أن تستمتع بخدمتنا بقدر ما نستمتع بتقديمها لك. إذا كانت لديك أي أسئلة أو تعليقات، فلا تتردد في الاتصال بنا.',

            // Contact Page
            'meta.contact.title': 'اتصل بنا - iRadio.ma',
            'meta.contact.desc': 'تواصل مع iRadio.ma. أرسل لنا أسئلتك وملاحظاتك.',
            'contact.title': 'اتصل بنا',
            'contact.subtitle': 'لديك سؤال أو ملاحظة؟ املأ النموذج أدناه للتواصل معنا.',
            'contact.name': 'الاسم',
            'contact.email': 'البريد الإلكتروني',
            'contact.message': 'الرسالة',
            'contact.submit': 'إرسال',
            'contact.wait': 'الرجاء الانتظار...',
            'contact.success': 'تم إرسال رسالتك بنجاح!',
            'contact.fail_prefix': 'فشل الإرسال: ',
            'contact.fail_default': 'تعذر إرسال الرسالة.',
            'contact.error': 'حدث خطأ أثناء إرسال النموذج.',

            // Donate Page
            'meta.donate.title': 'التبرع - iRadio.ma',
            'meta.donate.desc': 'ادعم iRadio.ma للحفاظ على الخدمة مجانية ومستمرة.',
            'donate.title': 'ادعم iRadio.ma',
            'donate.body': 'iRadio.ma هي خدمة مجانية، ونود أن تبقى كذلك. يساعدنا دعمك في تغطية تكاليف الخوادم والتطوير. إذا وجدت خدمتنا مفيدة، يرجى التفكير في تقديم تبرع صغير لمساعدتنا على مواصلة عملنا. كل مساهمة، مهما كانت كبيرة أو صغيرة، هي قيمة لمستقبلنا.',
            'donate.methods': 'يمكنك التبرع عبر الطرق التالية:',

            // Privacy Page
            'meta.privacy.title': 'سياسة الخصوصية - iRadio.ma',
            'meta.privacy.desc': 'سياسة الخصوصية لموقع iRadio.ma وتوضيح استخدام ملفات تعريف الارتباط والإعلانات ومعالجة المدفوعات.',
            'privacy.title': 'سياسة الخصوصية',
            'privacy.updated': 'آخر تحديث: 2026',
            'privacy.intro_pre': 'نحن في ',
            'privacy.intro_post': ' نحترم خصوصية زوارنا ونلتزم بحماية بياناتهم الشخصية. توضح هذه السياسة أنواع المعلومات التي قد يتم جمعها عند استخدام الموقع وكيفية استخدامها وحمايتها.',
            'privacy.s1.title': '1. المعلومات التي نجمعها',
            'privacy.s1.i1_label': 'بيانات الاستخدام والتحليلات:',
            'privacy.s1.i1_text': ' نستخدم Google Analytics لجمع إحصائيات عامة غير محددة للهوية حول الزيارات، مثل الصفحات التي تمت زيارتها ونوع الجهاز والمتصفح، بهدف تحسين أداء الموقع وجودة الخدمة.',
            'privacy.s1.i2_label': 'نموذج التواصل:',
            'privacy.s1.i2_pre': ' عند إرسال رسالة عبر صفحة ',
            'privacy.s1.i2_link': 'اتصل بنا',
            'privacy.s1.i2_post': '، نستخدم الاسم والبريد الإلكتروني ومحتوى الرسالة فقط للرد على استفسارك، مع الحماية عبر Google reCAPTCHA لمنع الرسائل المزعجة.',
            'privacy.s1.i3_label': 'التفضيلات المحلية:',
            'privacy.s1.i3_text': ' قد يحفظ المتصفح بعض إعدادات التشغيل أو اللغة أو عرض القوائم محليًا على جهازك لتحسين تجربة الاستماع.',
            'privacy.s2.title': '2. ملفات تعريف الارتباط وقياس الحملات (Cookies)',
            'privacy.s2.p': 'نستخدم ملفات تعريف الارتباط وتقنيات مشابهة لقياس أداء الموقع وفهم فاعلية حملاتنا الترويجية على المنصات الرقمية:',
            'privacy.s2.i1': 'تساعدنا ملفات تعريف الارتباط الخاصة بالتحليلات (مثل Google Analytics) في قياس عدد الزيارات وتحسين جودة الخدمة.',
            'privacy.s2.i2': 'قد نستخدم وسوم القياس لمتابعة نتائج الحملات الترويجية لموقع iRadio.ma دون عرض إعلانات طرف ثالث مزعجة داخل المشغل حاليًا.',
            'privacy.s2.i3_pre': 'يمكنك التحكم في تفضيلات التتبع والإعلانات عبر ',
            'privacy.s2.i3_link': 'إعدادات Google',
            'privacy.s2.i3_post': ' أو تعطيل ملفات تعريف الارتباط من إعدادات متصفحك.',
            'privacy.s3.title': '3. البث الإذاعي والروابط الخارجية',
            'privacy.s3.p': 'يعمل موقع iRadio.ma كدليل ومشغل يربطك بخوادم البث المباشر الخاصة بالمحطات الإذاعية. عند تشغيل محطة أو زيارة موقعها الرسمي، قد يتصل متصفحك مباشرة بخوادم الطرف الثالث المالكة للبث وتنطبق عليك سياسات الخصوصية الخاصة بها.',
            'privacy.s4.title': '4. المساهمات والدعم المالي',
            'privacy.s4.p_pre': 'تتم معالجة جميع عمليات التبرع والدعم المالي عبر مزودي دفع خارجيين معتمدين (',
            'privacy.s4.p_mid': ' و',
            'privacy.s4.p_post': '). لا يقوم موقع iRadio.ma بتخزين أو معالجة بيانات بطاقاتك البنكية على خوادمه.',
            'privacy.s5.title': '5. التواصل معنا',
            'privacy.s5.p_pre': 'إذا كانت لديك أي أسئلة بخصوص سياسة الخصوصية أو رغبت في طلب حذف أي بيانات تواصلت بها معنا، يمكنك مراسلتنا عبر ',
            'privacy.s5.p_link': 'صفحة اتصل بنا',
            'privacy.s5.p_mid': ' أو البريد الإلكتروني ',
            'privacy.s5.p_end': '.'
        }
    };

    function detectInitialLanguage() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved && SUPPORTED_LANGS.includes(saved)) {
                return saved;
            }
        } catch (_) {}

        try {
            const browserLangs = navigator.languages && navigator.languages.length
                ? navigator.languages
                : [navigator.language || 'en'];
            for (const raw of browserLangs) {
                const code = String(raw || '').toLowerCase().slice(0, 2);
                if (SUPPORTED_LANGS.includes(code)) {
                    return code;
                }
            }
        } catch (_) {}

        return 'en';
    }

    let currentLang = detectInitialLanguage();

    function t(key, vars) {
        const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
        let value = dict[key];
        if (value === undefined) {
            value = TRANSLATIONS.en[key];
        }
        if (value === undefined) {
            return key;
        }
        if (vars && typeof vars === 'object') {
            return value.replace(/\{(\w+)\}/g, (_, name) =>
                Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : `{${name}}`
            );
        }
        return value;
    }

    function translateCategory(category) {
        const key = `cat.${category}`;
        const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
        return dict[key] || TRANSLATIONS.en[key] || category;
    }

    function translateCountry(country) {
        const key = `country.${country}`;
        const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
        return dict[key] || TRANSLATIONS.en[key] || country;
    }

    function applyTranslationsToDom() {
        const isRtl = currentLang === 'ar';
        const html = document.documentElement;
        html.lang = currentLang;
        html.dataset.lang = currentLang;

        // Keep top layout chrome LTR so fixed player/sidebar/header never jump;
        // apply dir strictly on prose cards and footer via data-lang + dir attributes.
        document.querySelectorAll('.subpage .container, #webapp, #socialmedia, #support, footer').forEach((el) => {
            el.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
        });

        // Page title & meta description
        const pageKey = document.body?.dataset?.i18nPage;
        if (pageKey) {
            const titleKey = `meta.${pageKey}.title`;
            const descKey = `meta.${pageKey}.desc`;
            if (TRANSLATIONS[currentLang]?.[titleKey]) {
                // Only overwrite document.title if not currently showing a live station title on index
                if (pageKey !== 'index' || !window.__iradioActiveStationTitle) {
                    document.title = t(titleKey);
                }
            }
            const metaDesc = document.querySelector('meta[name="description"]');
            if (metaDesc && TRANSLATIONS[currentLang]?.[descKey]) {
                metaDesc.setAttribute('content', t(descKey));
            }
        }

        // Standard text content
        document.querySelectorAll('[data-i18n]').forEach((el) => {
            const key = el.dataset.i18n;
            if (!key) return;
            // Skip player song title/artist if a station is actively loaded
            if ((el.id === 'artist' || el.id === 'song-title') && window.__iradioActiveStationTitle) {
                return;
            }
            el.textContent = t(key);
        });

        // Input values (e.g., Add Web App button)
        document.querySelectorAll('[data-i18n-value]').forEach((el) => {
            el.value = t(el.dataset.i18nValue);
        });

        // Placeholders
        document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
            el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
        });

        // Aria labels
        document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
            el.setAttribute('aria-label', t(el.dataset.i18nAria));
        });

        // Titles / tooltips
        document.querySelectorAll('[data-i18n-title]').forEach((el) => {
            el.setAttribute('title', t(el.dataset.i18nTitle));
        });

        // Image alts
        document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
            el.setAttribute('alt', t(el.dataset.i18nAlt));
        });

        // Sync language switcher UI
        const langCodeEl = document.getElementById('lang-current-code');
        if (langCodeEl) {
            langCodeEl.textContent = currentLang.toUpperCase();
        }
        document.querySelectorAll('.lang-option').forEach((btn) => {
            const active = btn.dataset.lang === currentLang;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-selected', active ? 'true' : 'false');
        });
    }

    function setLanguage(nextLang, options = {}) {
        const normalized = String(nextLang || '').toLowerCase();
        if (!SUPPORTED_LANGS.includes(normalized)) return;
        currentLang = normalized;
        if (options.persist !== false) {
            try {
                localStorage.setItem(STORAGE_KEY, currentLang);
            } catch (_) {}
        }
        applyTranslationsToDom();
        window.dispatchEvent(new CustomEvent('iradio:langchange', { detail: { lang: currentLang } }));
    }

    function closeLangMenu() {
        const wrapper = document.getElementById('lang-switcher');
        const toggle = document.getElementById('lang-toggle');
        const menu = document.getElementById('lang-menu');
        if (!wrapper || !toggle || !menu) return;
        wrapper.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        menu.hidden = true;
    }

    function initLangSwitcher() {
        const wrapper = document.getElementById('lang-switcher');
        const toggle = document.getElementById('lang-toggle');
        const menu = document.getElementById('lang-menu');
        if (!wrapper || !toggle || !menu) return;

        toggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = !menu.hidden;
            if (isOpen) {
                closeLangMenu();
            } else {
                wrapper.classList.add('is-open');
                toggle.setAttribute('aria-expanded', 'true');
                menu.hidden = false;
            }
        });

        menu.querySelectorAll('.lang-option').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                setLanguage(btn.dataset.lang);
                closeLangMenu();
            });
        });

        document.addEventListener('click', (e) => {
            if (!wrapper.contains(e.target)) {
                closeLangMenu();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !menu.hidden) {
                closeLangMenu();
                toggle.focus();
            }
        });
    }

    window.i18n = {
        get lang() {
            return currentLang;
        },
        supported: SUPPORTED_LANGS,
        t,
        translateCategory,
        translateCountry,
        setLanguage,
        applyTranslations: applyTranslationsToDom
    };

    // Set lang attribute immediately to avoid flash of wrong dir/font
    document.documentElement.lang = currentLang;
    document.documentElement.dataset.lang = currentLang;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initLangSwitcher();
            applyTranslationsToDom();
        });
    } else {
        initLangSwitcher();
        applyTranslationsToDom();
    }
})();
