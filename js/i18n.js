(() => {
    const DICT = {
        Accueil: 'Home',
        'Nos services': 'Our services',
        'Nos réalisations': 'Our projects',
        'À propos': 'About',
        Recrutement: 'Careers',
        'Demander un devis': 'Request a quote',
        'Suivez-nous': 'Follow us',
        'LinkedIn : page à créer': 'LinkedIn: page to be created',
        '© 2026 DMTO SARL. Tous droits réservés.': '© 2026 DMTO SARL. All rights reserved.',
        'Mentions légales · Politique de confidentialité': 'Legal notice · Privacy policy',
        'SIREN 884 189 945 · TVA FR87884189945': 'SIREN 884 189 945 · VAT FR87884189945',
        'Découvrir nos services': 'Discover our services',
        'Année de création': 'Year founded',
        '3 métiers': '3 trades',
        'Près de Limoges': 'Near Limoges',
        'Zone d’intervention': 'Service area',
        'Départements où nous intervenons': 'Departments we cover',
        'Des solutions complètes pour des infrastructures plus performantes et plus sécurisées.': 'Complete solutions for higher-performing, more secure infrastructure.',
        'Bornes électriques': 'EV charging stations',
        'Fibre optique': 'Fiber optic',
        Vidéosurveillance: 'Video surveillance',
        Autre: 'Other',
        'Installation et maintenance de bornes de recharge pour véhicules électriques.': 'Installation and maintenance of charging stations for electric vehicles.',
        'Installation et maintenance de systèmes de vidéosurveillance pour plus de sécurité.': 'Installation and maintenance of video surveillance systems for greater security.',
        'Des projets concrets, des infrastructures connectées.': 'Real projects, connected infrastructure.',
        'Installation de vidéosurveillance': 'Video surveillance installation',
        'Pourquoi choisir DMTO ?': 'Why choose DMTO?',
        'À propos de DMTO': 'About DMTO',
        'Envoyer ma candidature': 'Send my application',
        'Une question ? Un projet ?': 'A question? A project?',
        'Écrivez-nous, nous vous répondrons rapidement.': 'Write to us, we will reply quickly.',
        'Nom *': 'Name *',
        Téléphone: 'Phone',
        'Service concerné': 'Service concerned',
        'Votre message *': 'Your message *',
        'J’accepte que mes données soient utilisées pour traiter ma demande.': 'I agree that my data may be used to process my request.',
        'Envoyer ma demande': 'Send my request',
        'Choisissez un service, décrivez votre besoin ou proposez un rendez-vous.': 'Choose a service, describe your need or suggest an appointment.',
        'Nom et prénom *': 'Full name *',
        Société: 'Company',
        'Votre besoin *': 'Your need *',
        'Date de rendez-vous souhaitée (facultatif)': 'Preferred appointment date (optional)',
        'Contact direct': 'Direct contact',
        'Écrire sur WhatsApp': 'Message us on WhatsApp',
        'Rejoignez l’équipe DMTO': 'Join the DMTO team',
        'Technicien·ne, installateur·rice, chargé·e d’affaires : construisez avec nous les infrastructures connectées de demain.': 'Technician, installer, account manager: build tomorrow’s connected infrastructure with us.',
        'Candidature spontanée': 'Spontaneous application',
        'Pourquoi nous rejoindre': 'Why join us',
        'Des métiers d’avenir': 'Careers with a future',
        'Bornes de recharge, fibre optique et vidéosurveillance : trois domaines techniques en plein développement.': 'Charging stations, fiber optic and video surveillance: three fast-growing technical fields.',
        'Une équipe à taille humaine': 'A human-sized team',
        'DMTO est une SARL créée en 2020 : vous travaillez au contact direct de l’équipe et des clients.': 'DMTO is a limited company founded in 2020: you work in direct contact with the team and customers.',
        'Un ancrage local': 'Local roots',
        'Basée à Panazol, près de Limoges, l’entreprise intervient auprès de clients de la région.': 'Based in Panazol, near Limoges, the company serves customers across the region.',
        Postuler: 'Apply',
        'Aucune offre ne correspond ? Envoyez-nous votre profil.': 'No offer fits? Send us your profile.',
        'Domaine qui vous intéresse': 'Field of interest',
        'Votre nom': 'Your name',
        'Parlez-nous de votre parcours': 'Tell us about your background',
        'Des solutions fiables pour vos infrastructures connectées': 'Reliable solutions for your connected infrastructure',
        'Trois métiers, une même exigence : des installations durables, conformes et bien suivies dans le temps.': 'Three trades, one standard: durable, compliant installations that are well supported over time.',
        'Étude du site et du besoin': 'Site and needs assessment',
        'Installation et mise en service': 'Installation and commissioning',
        'Maintenance et dépannage': 'Maintenance and troubleshooting',
        'Raccordement aux réseaux': 'Network connection',
        'Déploiement de réseaux': 'Network rollout',
        'Maintenance et suivi': 'Maintenance and monitoring',
        'Étude et implantation des caméras': 'Camera planning and placement',
        'Installation et paramétrage': 'Installation and configuration',
        'Maintenance et évolutions': 'Maintenance and upgrades',
        'Bornes de recharge pour véhicules électriques': 'Charging stations for electric vehicles',
        'Réseaux fibre optique': 'Fiber optic networks',
        'Systèmes de vidéosurveillance': 'Video surveillance systems',
        'Comment nous travaillons': 'How we work',
        'Un processus simple, de votre demande à la mise en service.': 'A simple process, from your request to commissioning.',
        Échange: 'Discussion',
        Devis: 'Quote',
        Installation: 'Installation',
        Suivi: 'Support',
        'Nous étudions votre besoin et votre site.': 'We study your need and your site.',
        'Vous recevez une proposition claire et détaillée.': 'You receive a clear, detailed proposal.',
        'Nos équipes réalisent l’intervention.': 'Our teams carry out the work.',
        'Nos équipes réalisent l’intervention dans les règles de l’art et le respect des normes en vigueur.': 'Our teams carry out the work to professional best practice and in line with current standards.',
        'Maintenance et assistance après la mise en service.': 'Maintenance and assistance after commissioning.',
        'Questions fréquentes': 'Frequently asked questions',
        'Dans quelle zone intervenez-vous ?': 'Which area do you cover?',
        'Comment obtenir un devis ?': 'How do I get a quote?',
        'Remplissez le formulaire de devis ou appelez-nous : nous revenons vers vous rapidement.': 'Fill in the quote form or call us: we get back to you quickly.',
        'Assurez-vous la maintenance après l’installation ?': 'Do you provide maintenance after installation?',
        'Oui, installation et maintenance font partie de nos services pour nos trois métiers.': 'Yes, installation and maintenance are part of our services for all three trades.',
        'Puis-je demander un rendez-vous ?': 'Can I request an appointment?',
        'Oui, indiquez la date souhaitée dans le formulaire de devis.': 'Yes, enter your preferred date in the quote form.',
        Commercial: 'Sales',
        'Et ensuite ?': 'What happens next?',
        'Vous décrivez votre besoin.': 'You describe your need.',
        'Nous vous recontactons rapidement.': 'We get back to you quickly.',
        'Nous vous remettons un devis détaillé.': 'We provide a detailed quote.',
        'DMTO – Fibre optique FTTH et réseaux télécoms à Limoges': 'DMTO – FTTH fiber optic and telecom networks in Limoges',
        'DMTO, expert terrain en fibre optique (FTTH) et réseaux télécoms à Panazol, près de Limoges : raccordement, maintenance, audits, bornes et vidéosurveillance.': 'DMTO, field expert in fiber optic (FTTH) and telecom networks in Panazol, near Limoges: connection, maintenance, audits, charging stations and video surveillance.',
        'Nos services | DMTO – Fibre, bornes, vidéosurveillance': 'Our services | DMTO – Fiber, charging stations, video surveillance',
        'Fibre optique, bornes de recharge pour véhicules électriques et vidéosurveillance : découvrez les services de DMTO, installateur près de Limoges.': 'Fiber optic, EV charging stations and video surveillance: discover the services of DMTO, installer near Limoges.',
        'Demander un devis | DMTO': 'Request a quote | DMTO',
        'Demandez un devis pour de la fibre optique, des bornes de recharge ou de la vidéosurveillance. DMTO vous répond rapidement.': 'Request a quote for fiber optic, charging stations or video surveillance. DMTO replies quickly.',
        'Recrutement | Rejoignez l’équipe DMTO': 'Careers | Join the DMTO team',
        'Technicien fibre optique, installateur, chargé d’affaires : rejoignez DMTO à Panazol, près de Limoges, ou envoyez une candidature spontanée.': 'Fiber optic technician, installer, account manager: join DMTO in Panazol, near Limoges, or send a spontaneous application.',
        'Page introuvable | DMTO': 'Page not found | DMTO',
        'La page demandée n’existe pas ou a été déplacée.': 'The page you requested does not exist or has been moved.',
        'Aller au contenu': 'Skip to content',
        'Navigation principale': 'Main navigation',
        'DMTO accueil': 'DMTO home',
        'Ne pas remplir': 'Leave empty',
        'Votre expert en fibre optique &': 'Your expert in fiber optic &',
        'réseaux télécoms': 'telecom networks',
        'Borne électrique non communicante pour maison individuelle': 'Non-connected charging station for single-family homes',
        'Pose de prise optique et SAV chez des particuliers et PRO': 'Fiber outlet installation and after-sales service for homes and businesses',
        'Déploiement ou dépannage FTTH/FTTO en entreprises et en collectivités': 'FTTH/FTTO rollout or troubleshooting for companies and local authorities',
        'Audits FTTH et test de liens optiques': 'FTTH audits and optical link testing',
        'Choisir DMTO, c’est faire appel à un expert terrain en fibre optique (FTTH), capable d’intervenir avec rigueur, efficacité et transparence sur l’ensemble de vos infrastructures télécoms.': 'Choosing DMTO means calling on a field expert in fiber optic (FTTH), able to work with rigor, efficiency and transparency across all your telecom infrastructure.',
        'Interventions conformes aux standards télécoms': 'Work compliant with telecom standards',
        'Diagnostic précis et solutions durables': 'Precise diagnosis and lasting solutions',
        'Réactivité et professionnalisme': 'Responsiveness and professionalism',
        'Accompagnement sur mesure': 'Tailored support',
        'Depuis 2020': 'Since 2020',
        'DMTO SARL, créée en 2020, est basée à Panazol, dans le département de la Haute-Vienne (87).': 'DMTO SARL, founded in 2020, is based in Panazol, in the Haute-Vienne department (87).',
        'DMTO est une entreprise spécialisée dans les réseaux de fibre optique (FTTH) et les infrastructures télécoms.': 'DMTO is a company specialised in fiber optic (FTTH) networks and telecom infrastructure.',
        'Son gérant, fort de plus de 15 ans d’expérience en FTTH, a construit son expertise sur le terrain, au cœur des projets de déploiement et de maintenance des réseaux FTTH en Nouvelle-Aquitaine et dans le sud de la France. Cette expérience opérationnelle permet à DMTO d’apporter des solutions techniques fiables, conformes aux standards opérateurs et adaptées aux contraintes réelles du terrain.': 'Its manager, with more than 15 years of FTTH experience, built his expertise in the field, at the heart of FTTH network rollout and maintenance projects in Nouvelle-Aquitaine and in the south of France. This operational experience allows DMTO to deliver reliable technical solutions, compliant with operator standards and adapted to real-world field constraints.',
        'DMTO accompagne ses clients sur l’ensemble de la chaîne fibre : raccordement FTTH, diagnostic de dysfonctionnements, remise en conformité des installations, maintenance préventive et audits techniques.': 'DMTO supports its customers across the whole fiber chain: FTTH connection, fault diagnosis, bringing installations back into compliance, preventive maintenance and technical audits.',
        'Chez DMTO, notre mission est de fournir des solutions fiables, performantes et durables dans le domaine de la fibre optique (FTTH) et des réseaux télécoms. Nous intervenons avec rigueur et méthode pour garantir des installations conformes aux standards opérateurs, sans compromis sur la qualité, la sécurité et la pérennité des infrastructures.': 'At DMTO, our mission is to provide reliable, high-performing and durable solutions in fiber optic (FTTH) and telecom networks. We work with rigor and method to guarantee installations compliant with operator standards, with no compromise on quality, safety and the longevity of infrastructure.',
        'Intégrité et transparence': 'Integrity and transparency',
        'Notre objectif est d’accompagner nos clients dans la durée, en apportant une expertise technique précise, des interventions efficaces et un véritable engagement de confiance, au-delà de la première intervention.': 'Our goal is to support our customers over the long term, providing precise technical expertise, efficient interventions and a genuine commitment of trust, beyond the first intervention.',
        'Nos valeurs': 'Our values',
        'Exigence technique': 'Technical rigor',
        'Réaliser chaque intervention avec un haut niveau de qualité, dans le respect des normes et des standards télécoms.': 'Carrying out every intervention to a high standard of quality, in compliance with telecom norms and standards.',
        'Engagement terrain': 'Field commitment',
        'Toujours privilégier la solution la plus adaptée à la situation réelle, avec pragmatisme et efficacité.': 'Always favouring the solution best suited to the real situation, with pragmatism and efficiency.',
        'Fiabilité durable': 'Lasting reliability',
        'Mettre tout en œuvre pour résoudre durablement les problématiques rencontrées et assurer un service fiable.': 'Doing everything possible to durably resolve the problems encountered and ensure a reliable service.',
        'Fermer le menu': 'Close menu',
        'Déploiement FTTH/FTTO': 'FTTH/FTTO rollout',
        'Prise optique Électriques et SAV': 'Optical outlets, electrical work and after-sales support',
        'Sécurisation de sites professionnels': 'Securing professional sites',
        'DMTO renforce ses interventions de raccordement et maintenance fibre auprès des professionnels et particuliers autour de Limoges.': 'DMTO is stepping up its fiber connection and maintenance work for businesses and private customers around Limoges.',
        'Accompagnement complet pour l’installation de bornes de recharge sécurisées pour vos véhicules électriques.': 'Full support for installing secure charging stations for your electric vehicles.',
        'Audits et déploiement de caméras de vidéosurveillance haute définition pour entreprises et collectivités.': 'Audits and rollout of high-definition video surveillance cameras for companies and local authorities.',
        'Vous êtes technicien fibre optique ou électricien ? Rejoignez une équipe dynamique à Panazol.': 'Are you a fiber optic technician or an electrician? Join a dynamic team in Panazol.',
        'Nous intervenons depuis Panazol, près de Limoges, en Nouvelle-Aquitaine et dans le sud de la France. Contactez-nous pour vérifier si votre projet est dans notre zone.': 'We operate from Panazol, near Limoges, across Nouvelle-Aquitaine and the south of France. Contact us to check whether your project is within our area.',
        'E-mail *': 'Email *',
        'Merci ! Votre message a bien été envoyé. Nous vous répondons rapidement.': 'Thank you! Your message has been sent. We will reply quickly.',
        'Merci ! Votre demande de devis a bien été envoyée. Nous vous recontactons rapidement.': 'Thank you! Your quote request has been sent. We will get back to you shortly.',
        'Merci ! Votre candidature a bien été envoyée.': 'Thank you! Your application has been sent.',
        'J’accepte que mes données soient utilisées pour traiter ma candidature.': 'I agree that my data may be used to process my application.',
        'Commercial / chargé·e d’affaires': 'Sales / account management',
        'Voir les profils': 'See profiles',
        'Profils recherchés': 'Profiles we are looking for',
        'Aucune offre précise n’est publiée pour le moment : ces profils nous intéressent.': 'No specific job offer is published at the moment: these profiles interest us.',
        'Technicien·ne fibre optique': 'Fiber optic technician',
        'Installateur·rice': 'Installer',
        'Chargé·e d’affaires': 'Account manager',
        'Bornes électriques / vidéosurveillance': 'EV charging stations / video surveillance',
        'Candidature spontanée bienvenue · Panazol (87)': 'Spontaneous applications welcome · Panazol (87)',
        'Page introuvable': 'Page not found',
        'Retour à l’accueil': 'Back to home',
        'Merci de vérifier les champs en rouge.': 'Please check the fields in red.',
        'Envoi bloqué. Rechargez la page puis réessayez.': 'Submission blocked. Reload the page and try again.',
        'Trop de tentatives. Réessayez dans quelques minutes.': 'Too many attempts. Please try again in a few minutes.',
        'L’envoi a échoué. Réessayez, ou écrivez-nous directement par e-mail.': 'Sending failed. Please try again, or email us directly.',
        'Connexion impossible. Vérifiez votre connexion Internet puis réessayez.': 'Connection failed. Check your Internet connection and try again.',
        'Les fichiers n’ont pas pu être envoyés. Réessayez, ou retirez-les et envoyez-les-nous par e-mail.': 'The files could not be sent. Try again, or remove them and email them to us.',

        Appeler: 'Call',
        'E-mail': 'Email',

        'Technicien intervenant sur une baie d’équipements réseau': 'Technician working on network equipment',

        'Pièces jointes': 'Attachments',
        'CV et lettre de motivation': 'CV and cover letter',
        '(facultatif)': '(optional)',
        'Glissez vos fichiers ici': 'Drag your files here',
        ou: 'or',
        parcourez: 'browse',
        'Plans, photos du site, cahier des charges…': 'Plans, site photos, specifications…',
        'Déposez votre CV (et votre lettre si vous le souhaitez).': 'Upload your CV (and a cover letter if you wish).',
        'Fichiers sélectionnés': 'Selected files',
        '{types} · {n} fichiers maximum · {mb} Mo au total': '{types} · {n} files maximum · {mb} MB in total',
        '{used} sur {max}': '{used} of {max}',
        'Retirer {name}': 'Remove {name}',
        Mo: 'MB',
        Ko: 'KB',
        'Format non accepté : {name}. Formats acceptés : {types}.': 'File type not accepted: {name}. Accepted types: {types}.',
        '{name} est vide.': '{name} is empty.',
        '{name} dépasse {mb} Mo.': '{name} is larger than {mb} MB.',
        '{name} est déjà dans la liste.': '{name} is already in the list.',
        'Maximum {n} fichiers : {name} n’a pas été ajouté.': 'Maximum {n} files: {name} was not added.',
        'Limite de {mb} Mo dépassée : {name} n’a pas été ajouté.': 'Limit of {mb} MB exceeded: {name} was not added.',
        '… et {n} autres fichiers non ajoutés.': '… and {n} more files not added.',
        'Envoi en cours… {p} %': 'Sending… {p}%',
        'Traitement…': 'Processing…',
        '{n} fichiers joints bien reçus.': '{n} attached files received.',
        '{n} fichier joint bien reçu.': '{n} attached file received.',
        'Un des fichiers n’est pas accepté (format ou contenu non valide).': 'One of the files is not accepted (invalid format or content).',
        'Les fichiers dépassent la taille autorisée ({mb} Mo au total).': 'The files exceed the allowed size ({mb} MB in total).',
        'Trop de fichiers joints.': 'Too many attached files.',
        'Un fichier n’a pas pu être transféré. Réessayez.': 'A file could not be transferred. Please try again.',

        // Mise à jour du contenu (document « Modifications du site web DMTO »)
        'Fibre optique, bornes électriques et vidéosurveillance : DMTO vous accompagne dans vos projets.': 'Fiber optics, EV charging stations and video surveillance: DMTO supports you in your projects.',
        'Fibre optique, bornes électriques et vidéosurveillance': 'Fiber optics, EV charging stations and video surveillance',
        'Nous intervenons dans les départements de la Corrèze (19), de la Creuse (23), du nord de la Dordogne (24) et de la Haute-Vienne (87).': 'We work in the Corrèze (19), Creuse (23), northern Dordogne (24) and Haute-Vienne (87) departments.',
        'Déploiement et maintenance de fibre optique très haut débit.': 'Deployment and maintenance of very high-speed fiber optic networks.',
        'Bornes électriques non communicantes': 'Non-connected EV charging stations',
        'Déploiement et dépannage FTTH/FTTO en entreprises et collectivités': 'FTTH/FTTO deployment and repair for businesses and local authorities',
        'Tirage de câble optique': 'Optical cable pulling',
        'Déroulage et tirage des câbles sur le domaine public, sur un chantier balisé et sécurisé.': 'Unrolling and pulling cables on public land, on a marked-out and secured site.',
        'Soudure de fibres optiques': 'Optical fiber splicing',
        'Raccordement des fibres par fusion dans les boîtiers de protection d’épissures.': 'Fusion splicing of fibers inside splice protection enclosures.',
        'Armoire de rue (point de mutualisation)': 'Street cabinet (shared access point)',
        'SAV : recherche de panne de l’armoire optique jusqu’à la prise terminale du client.': 'After-sales: fault finding from the optical cabinet all the way to the customer’s wall socket.',
        'Armoire optique de rue ouverte lors d’une recherche de panne': 'Open optical street cabinet during fault finding',
        'Vous souhaitez qualifier votre liaison FTTH ?': 'Want to qualify your FTTH link?',
        'Nous réalisons des audits et diagnostics optiques par réflectométrie (OTDR) afin de détecter, localiser et analyser les défauts de votre réseau fibre optique.': 'We carry out optical audits and diagnostics using reflectometry (OTDR) to detect, locate and analyse faults in your fiber network.',
        'Nos interventions incluent la reconstruction du tracé optique, les tests de performance et la préconisation de solutions correctives pour garantir la fiabilité et la continuité de votre liaison.': 'Our work includes rebuilding the optical route, performance testing and recommending corrective solutions to keep your link reliable and uninterrupted.',
        'Nous sommes l’équipe dont vous avez besoin.': 'We are the team you need.',
        'Brassage et raccordement des abonnés dans les armoires fibre de quartier.': 'Patching and connecting subscribers in neighbourhood fiber cabinets.',
        'Raccordement FTTO en entreprise': 'FTTO connection for businesses',
        'Brassage et mise en service des liens fibre jusqu’à la baie informatique.': 'Patching and commissioning fiber links right up to the server rack.',
        'Technicien en nacelle sur un poteau lors d’un déploiement fibre': 'Technician in a bucket lift on a pole during a fiber rollout',
        'Technicien tirant un câble optique le long d’un trottoir balisé': 'Technician pulling an optical cable along a marked-out pavement',
        'Soudure de fibres optiques dans un boîtier de raccordement': 'Splicing optical fibers in a connection enclosure',
        'Armoire de rue fibre optique ouverte avec ses tiroirs de raccordement': 'Open fiber street cabinet with its connection trays',
        'Baie de brassage fibre optique en entreprise': 'Fiber patch rack in a business',
        'Photo précédente': 'Previous photo',
        'Photo suivante': 'Next photo',
        'Mettre en pause': 'Pause',
        'Reprendre le défilement': 'Resume slideshow',
        'Voir la photo': 'Show photo',
        'Notre expérience dans le Limousin': 'Our experience in the Limousin region',
        'Expérience de DMTO dans le Limousin': 'DMTO’s experience in the Limousin region',
        'Plus de 500 km': 'Over 500 km',
        'de câbles optiques déployés': 'of optical cable deployed',
        'de câbles optiques déployés.': 'of optical cable deployed.',
        'foyers rendus éligibles à la fibre optique.': 'homes made eligible for fiber.',
        'expertises de lignes optiques interconnectées.': 'assessments of interconnected optical lines.',
        'Plus de 4 000 foyers': 'Over 4,000 homes',
        'rendus éligibles à la fibre optique': 'made eligible for fiber',
        'Plus de 100 expertises': 'Over 100 assessments',
        'de lignes optiques interconnectées': 'of interconnected optical lines',
        'Plus de 500 km de câbles optiques déployés.': 'Over 500 km of optical cable deployed.',
        'Plus de 4 000 foyers rendus éligibles à la fibre optique.': 'Over 4,000 homes made eligible for fiber.',
        'Plus de 100 expertises de lignes optiques interconnectées.': 'Over 100 assessments of interconnected optical lines.',
        'Panazol, dans le département de la Haute-Vienne (87).': 'Panazol, in the Haute-Vienne department (87).',
        'SAV / FTTH': 'After-sales / FTTH',
        'Partenariat / Services et sous-traitance': 'Partnership / Services and subcontracting',
        'Notre siège à Panazol (87) et notre zone d’intervention : Corrèze, Creuse, nord de la Dordogne et Haute-Vienne.': 'Our head office in Panazol (87) and our service area: Corrèze, Creuse, northern Dordogne and Haute-Vienne.',
        'Corrèze (19), Creuse (23), nord de la Dordogne (24) et Haute-Vienne (87).': 'Corrèze (19), Creuse (23), northern Dordogne (24) and Haute-Vienne (87).',
        'La carte interactive se charge seulement si vous cliquez (OpenStreetMap). Le nord de la Dordogne y est indiqué à titre indicatif.': 'The interactive map only loads if you click (OpenStreetMap). Northern Dordogne is shown as an approximate area.',
        'Carte interactive de la zone d’intervention de DMTO': 'Interactive map of DMTO’s service area',
        'Dordogne nord': 'North Dordogne',
        nord: 'north',
        'Déploiement et raccordement de câbles optiques.': 'Deployment and connection of optical cables.',
        'Maintenance et expertise de liaisons optiques en zone rurale.': 'Maintenance and assessment of optical links in rural areas.',
        'Création de réseaux privés en immeuble.': 'Creation of private in-building networks.',
        'Installation de prises terminales optiques (PTO) chez les particuliers et les professionnels.': 'Installation of optical terminal outlets (PTO) for homes and businesses.',
        'Service après-vente (SAV).': 'After-sales service.',
        'Audit FTTH et test de liens optiques': 'FTTH audit and optical link testing',
        'Borne de recharge pour véhicule électrique': 'Electric vehicle charging station',
        'Déploiement et dépannage de réseaux FTTH et FTTO': 'Deployment and repair of FTTH and FTTO networks',
        'Installation de fibre optique': 'Fiber optic installation',
        'Pose de prise optique et service après-vente': 'Optical outlet installation and after-sales service',
        'Technicien au travail sur une installation électrique': 'Technician working on an electrical installation',
        'Date et heure souhaitées (heure de Paris)': 'Preferred date and time (Paris time)',
        'Date et heure souhaitées (heure de Paris) *': 'Preferred date and time (Paris time) *',
        // Formulaires : placeholders, messages de validation, import
        'Vous êtes *': 'You are *',
        Particulier: 'Individual',
        Professionnel: 'Business',
        'Société *': 'Company *',
        'Ex. Marie Dupont': 'e.g. Marie Dupont',
        'vous@exemple.fr': 'you@example.com',
        '06 12 34 56 78': '+33 6 12 34 56 78',
        'Nom de votre entreprise': 'Your company name',
        'Type d’installation, lieu, délais souhaités…': 'Type of installation, location, desired timeline…',
        'Choisissez un créneau': 'Pick a time slot',
        'Dites-nous en quelques mots comment nous pouvons vous aider…': 'Tell us in a few words how we can help…',
        'Parlez-nous de votre parcours et de vos envies…': 'Tell us about your background and goals…',
        'Ce champ est obligatoire.': 'This field is required.',
        'Les chiffres et caractères spéciaux ne sont pas autorisés.': 'Numbers and special characters are not allowed.',
        'Nom trop court (2 lettres minimum).': 'Name too short (2 letters minimum).',
        'Les espaces ne sont pas autorisés dans un e-mail.': 'Spaces are not allowed in an email address.',
        'Pas d’espace dans une adresse e-mail.': 'No spaces in an email address.',
        'Il manque le « @ » (ex. nom@domaine.fr).': 'The “@” is missing (e.g. name@domain.com).',
        'Un seul « @ » est autorisé.': 'Only one “@” is allowed.',
        'Ajoutez votre identifiant avant le « @ ».': 'Add your username before the “@”.',
        'Ajoutez le domaine après le « @ » (ex. gmail.com).': 'Add the domain after the “@” (e.g. gmail.com).',
        'Il manque l’extension (.com, .fr…).': 'The extension is missing (.com, .fr…).',
        'Extension incomplète (.com, .fr…).': 'Incomplete extension (.com, .fr…).',
        'Adresse e-mail incorrecte.': 'Invalid email address.',
        'Seuls les chiffres sont autorisés.': 'Only numbers are allowed.',
        'Numéro incomplet.': 'Incomplete number.',
        'Numéro trop long.': 'Number too long.',
        'Date incorrecte.': 'Invalid date.',
        'Choisissez un créneau à venir.': 'Choose a future time slot.',
        'Encore quelques mots (10 caractères minimum).': 'A few more words (10 characters minimum).',
        'Pour envoyer, complétez :': 'To send, complete:',
        'votre accord': 'your consent',
        'Import des fichiers en cours…': 'Importing files…',
        'Relâchez pour importer': 'Drop to import',
        '{n} fichiers max · {mb} Mo au total': '{n} files max · {mb} MB in total',
        '{n} fichiers · {used} sur {max}': '{n} files · {used} of {max}',
        '{n} fichier · {used} sur {max}': '{n} file · {used} of {max}',
        'Import… {p} %': 'Importing… {p}%',
        '{name} n’est pas un vrai fichier {ext}.': '{name} is not a real {ext} file.',

        'Recharge de véhicules électriques': 'Electric vehicle charging',
        'Raccordement FTTH / FTTO, audits': 'FTTH / FTTO connection, audits',
        'Caméras, enregistrement, accès': 'Cameras, recording, access',
        'Relation client et suivi de projets': 'Client relations and project follow-up',
        'Un autre besoin ? Dites-nous tout': 'Something else? Tell us everything',

        'Nous trouver': 'Find us',
        'Notre siège à Panazol, aux portes de Limoges.': 'Our head office in Panazol, on the edge of Limoges.',
        'Siège social': 'Head office',
        'Lun – ven : 9h – 12h / 14h – 16h': 'Mon – Fri: 9am – 12pm / 2pm – 4pm',
        Itinéraire: 'Directions',
        'Afficher la carte interactive': 'Show interactive map',
        'La carte interactive se charge seulement si vous cliquez (OpenStreetMap).': 'The interactive map only loads when you click (OpenStreetMap).',
        'Carte indisponible pour le moment.': 'Map unavailable right now.',
        'Ouvrir dans Google Maps': 'Open in Google Maps',
        'Carte interactive de l’emplacement de DMTO': 'Interactive map of DMTO’s location',
        'Ouvert · ferme à': 'Open · closes at',
        'Fermé · ouvre à': 'Closed · opens at',
        'Fermé · ouvre demain à 9h': 'Closed · opens tomorrow at 9am',
        'Fermé · ouvre lundi à 9h': 'Closed · opens Monday at 9am',
        'Copié !': 'Copied!',
        'Cliquer pour copier': 'Click to copy',
    };

    const norm = (s) => s.replace(/\s+/g, ' ').trim();
    const store = (() => {
        try {
            return localStorage;
        } catch (_) {
            return null;
        }
    })();
    let lang = (store && store.getItem('lang')) || 'fr';

    const originals = new Map();
    const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT']);

    window.tr = (fr) => (lang === 'en' && DICT[norm(fr)]) || fr;

    const swapText = (node) => {
        const fr = originals.has(node) ? originals.get(node) : node.nodeValue;
        const key = norm(fr);
        if (!DICT[key]) return;
        originals.set(node, fr);
        const lead = fr.match(/^\s*/)[0];
        const trail = fr.match(/\s*$/)[0];
        node.nodeValue = lang === 'en' ? lead + DICT[key] + trail : fr;
    };

    const swapAttr = (el, attr) => {
        const store = 'data-fr-' + attr;
        const fr = el.getAttribute(store) || el.getAttribute(attr);
        if (!fr || !DICT[norm(fr)]) return;
        el.setAttribute(store, fr);
        el.setAttribute(attr, lang === 'en' ? DICT[norm(fr)] : fr);
    };

    function apply() {
        document.documentElement.lang = lang;
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            if (!SKIP.has(n.parentElement.tagName)) swapText(n);
        }
        document.querySelectorAll('[placeholder], [alt], [aria-label]:not(.lang)').forEach((el) => {
            swapAttr(el, 'placeholder');
            swapAttr(el, 'alt');
            swapAttr(el, 'aria-label');
        });

        if (!document.documentElement.dataset.frTitle) document.documentElement.dataset.frTitle = document.title;
        document.title =
            lang === 'en' ?
            DICT[norm(document.documentElement.dataset.frTitle)] || document.title :
            document.documentElement.dataset.frTitle;
        const meta = document.querySelector('meta[name=description]');
        if (meta) {
            if (!meta.dataset.fr) meta.dataset.fr = meta.content;
            meta.content = lang === 'en' ? DICT[norm(meta.dataset.fr)] || meta.content : meta.dataset.fr;
        }

        document.querySelectorAll('.lang').forEach((b) => {
            b.textContent = lang === 'en' ? 'FR' : 'EN';
            b.setAttribute('aria-label', lang === 'en' ? 'Passer en français' : 'Switch to English');
        });
        window.dispatchEvent(new Event('langchange'));
    }

    document.querySelectorAll('.lang').forEach((b) =>
        b.addEventListener('click', () => {
            lang = lang === 'en' ? 'fr' : 'en';
            if (store) store.setItem('lang', lang);
            apply();
        }),
    );
    apply();
})();