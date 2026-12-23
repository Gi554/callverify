# Suivi des livraisons CRM AMX

## Refonte visuelle d’Orvia

**En cours sur `staging`, non livrée en production.** À la demande de l’utilisateur, rien n’est fusionné vers `main` avant son accord.

| Écran | État |
| --- | --- |
| Couleurs et polices | Fait |
| Connexion et code de sécurité | Fait |
| Choix entre Assurance et Isolation | Fait |
| Menu et cadre du CRM | Fait |
| Pages du setter, Isolation et Assurance (accueil, prospects, appel, rendez-vous, tâches, chiffres) | Fait, à essayer avec un vrai compte |
| Fiche prospect en plein écran, Isolation et Assurance | Fait, à essayer avec un vrai appel |
| Pages du représentant et du client Isolation | Livré dans staging : visites du jour et résultats attendus, fiche à côté de la liste, résultat saisi avec de gros boutons, fiches clients avec leur histoire. À essayer avec un vrai compte |
| Pages du conseiller Assurance | Livré dans staging : rendez-vous du jour, prospects et objectif restant, fiche à côté de la liste. Calendrier, agenda et export restent accessibles depuis l’accueil. À essayer avec un vrai compte |
| Administrateur : accueil du jour, équipe, points à régler et attribution des lots | Livré dans staging (PR 449) |
| Administrateur : rendez-vous de la semaine avec filtre par setter | Livré dans staging (PR 450) |
| Administrateur : équipe, comparaison des setters, rapports et heures d’appel | Livré dans staging |
| Relances, non qualifiés, agenda du représentant et calendrier (semaine et mois) | Sur `staging` : liste et fiche côte à côte, semaine affichée en premier pour tous, mois lisible sur téléphone. À essayer avec un vrai compte |
| Super administration (supervision, comptes, performances, journal), invitation et mot de passe oublié | Sur `staging` : même style que le CRM, photos à l’entrée. À essayer avec un vrai compte, une vraie invitation et un vrai lien de réinitialisation |
| Site de présentation et pages légales | Sur `staging` : site d’après la maquette validée (version 7), pages légales au même style sans changer leur texte. La demande de démo ouvre la messagerie du visiteur, le site n’envoie rien. Tarif affiché de 12 500 FCFA : coût des minutes, accord de Phonetico et prix de l’installation à confirmer avant `main` |
| Logo définitif « le combiné », icône du navigateur et de l’écran d’accueil | Sur `staging` : posé à la connexion, dans le menu du CRM, au choix des espaces et en super administration. Disponibilité du nom Orvia à vérifier |
| Essai de la refonte avec les vrais serveurs et des comptes fictifs (administrateur, setter, conseiller, client) | Sur `staging` : connexion, double authentification, tous les menus, import, lot, résultat d’appel, réservation et report, résultat de visite, invitation, mot de passe oublié, super administration et assistance. Défauts trouvés corrigés. Reste à essayer : vrai appel, courriels et SMS réels, agendas Google, Outlook et Calendly |
| Journal d’activité en français | Sur `staging` : chaque action a un nom lisible et se choisit dans une liste, le code reste dans le détail. Un test refuse un nouveau code sans nom |
| Fenêtres de confirmation et dates des agendas | Sur `staging` : les questions du navigateur sont remplacées par une fenêtre Orvia, y compris dans la fiche Assurance et les tâches. La vérification d’un agenda se fait avec une date et une heure normales. À essayer avec un vrai agenda connecté |
| Page Appels au nouveau style | Sur `staging` : composeur en grand, historique en liste sur téléphone. Aucun vrai appel passé |
| Chiffres, tâches et accueil du setter au nouveau style | Sur `staging` : statistiques, performance, gains, tâches des deux espaces et accueil. Sur téléphone, les tableaux de rémunération s’empilent et chaque colonne de tâches montre 5 suivis avant « Voir les autres ». Les exports, déjà refusés au setter par le serveur, ne lui sont plus proposés |
| Restes de l’ancien style côté administrateur | Sur `staging` : textes, boutons et champs à 14 px pour administrateurs et setters (11,5 px auparavant), attribution des lots, affectations et tableaux par setter lisibles sur téléphone, page « Rendez-vous sans mise à jour » refaite |
| Liste du setter Assurance : son lot et les fiches qu’il a créées | Sur `staging` : même règle pour la liste, le compteur de l’accueil et les sessions d’appels. Une fiche créée puis donnée à un autre setter reste seulement chez cet autre setter |

Les droits, les règles métier et les API restent identiques.

La fiche prospect réunit la liste, les réponses et le résultat sur un seul écran. « Enregistrer » conserve d’abord les réponses modifiées, puis le résultat de l’appel. Le chrono part du lancement de la commande : Phonetico ne signale ni le décrochage ni la fin, et Orvia ne peut pas raccrocher.

## Passage à la prochaine fiche Isolation

La session demande un seul candidat dans le lot actif. Le serveur exclut la progression enregistrée avant la sélection. Le tableau est actualisé à la sortie de session et les contrôles de début d’appel restent appliqués. La mesure de transition va de la fermeture de la fiche à l’affichage de la suivante et inclut le décompte de cinq secondes. Les gains réels sont à mesurer avec les sessions de production.

## Vidage sélectif des listes Isolation

« Vider » retire les prospects à contacter sans travail enregistré, y compris ceux simplement affectés. Les résultats, notes, rappels, visites, brouillons enregistrés, commandes d’appel, consentements et fiches courantes restent protégés. Le retour indique les nombres supprimé et conservé. Les imports et exports restent attachés aux listes partiellement vidées.

## Reprise Isolation après redistribution

La lecture de la progression libère la fiche courante si elle a quitté le lot du setter. La session conserve les fiches parcourues. Si la fiche disparaît entre la sélection et son ouverture, le navigateur relit la progression avant de chercher le prochain prospect. Une erreur de lecture permet de reprendre la session. Une session déjà terminée nécessite un nouveau démarrage.

## Libellés des résultats Isolation dans les listes et fiches

Les filtres de résultat d’appel affichent une seule liste portant le nom du résultat choisi, notamment « Numéro non attribué » et « Appel coupé », au lieu de présenter les fiches sous l’ancien statut commercial « À contacter ». Les cartes et l’en-tête de la fiche affichent le dernier résultat enregistré, fourni par l’API de liste et de détail. Sans résultat, le libellé commercial reste affiché. Les filtres de période, de responsable, de recherche et de statut commercial sont conservés, y compris la file Rappels ; la pagination et l’export gardent le même périmètre. Les valeurs métier enregistrées et l’éligibilité aux sessions d’appels ne sont pas modifiées. Tests API et interface pour les deux résultats, les titres, badges, fiches, filtres combinés et la pagination.

## Export Isolation par résultat d’appel

L’administrateur peut préciser **Du / Au** pour tous les résultats d’appel. Les dates filtrent la date du dernier résultat enregistré sur l’ensemble de l’historique, à l’heure du Québec (jours inclusifs, changements d’heure pris en compte). Si le résultat a changé depuis, la fiche ne figure plus dans l’export de l’ancien résultat, même s’il était présent dans la période. Les bornes sont facultatives ; une période seule permet de sélectionner tous les derniers résultats saisis pendant celle-ci. Les mêmes paramètres sont appliqués à la liste, à sa pagination et à l’export, puis conservés dans l’audit. Tests dédiés : tous les résultats, changements hors période, limites de journée/changement d’heure, CSV/Excel, dates invalides et parcours frontend. Aucun export général de la base n’est ajouté.

Dans **Isolation → Prospects**, l’administrateur peut filtrer sur le **dernier résultat d’appel** puis exporter en CSV, Excel ou PDF. Les fiches traitées sont incluses dès qu’un résultat est choisi. Le résultat le plus récent est déterminé par la date de saisie, puis l’identifiant d’activité en cas d’égalité ; un commentaire ultérieur ne le remplace pas. Un ancien résultat ne suffit pas à sélectionner la fiche.

L’export conserve les filtres de recherche, responsable, statut et rappels à traiter, couvre toutes les pages et ajoute la colonne « Dernier résultat d’appel ». Le filtre est tracé dans l’audit d’export. Les droits d’accès et les limites existantes des formats restent appliqués ; aucun résultat, commentaire ou critère d’éligibilité aux sessions d’appels n’est modifié.

Contrôles : tests API de sélection du dernier résultat, égalité de dates, commentaires, filtres combinés, droits, CSV/Excel et pagination ; tests du sélecteur admin, de la pagination et des paramètres d’export côté interface. Cette livraison concerne Isolation ; aucun nouveau filtre Assurance n’est ajouté.

## Qualification Isolation — Non éligible (staging)

Dans Résultat de l’appel, « Non éligible » enregistre le résultat, la note et passe au suivant. Le setter peut aussi sélectionner « Non éligible » dans le menu Résultat de « Notes et statut → Renseigner le résultat commercial ». Le classement enregistre la qualification et retire le prospect des listes actives, des lots à attribuer et des appels. La fiche reste consultable parmi les fiches traitées.

## Suivi des visites du client Isolation (staging)

La réservation conserve son courriel détaillé et son intégration agenda. Les SMS de réservation et de relance ainsi que les courriels et alertes de résultat manquant sont désactivés pour le client Isolation. L’administrateur peut saisir et corriger le compte rendu depuis la visite terminée. Le setter de la réservation reçoit le résultat dans Orvia, avec le motif en cas d’absence. Le suivi opérationnel reste rattaché au setter actuellement responsable du prospect. La saisie depuis le tableau partagé reste manuelle.

## Navigation du superadmin (staging)

L’accueil donne accès à la recherche d’un utilisateur et aux incidents. « Comptes et accès » regroupe l’annuaire et la gestion des espaces. « Performances » présente les mesures du CRM. « Journal d’assistance » regroupe les sessions d’assistance et les dernières actions du superadmin. Chaque rubrique possède une adresse directe et prend en charge le retour du navigateur. La recherche depuis l’accueil charge les comptes à la demande.

## Note utile au conseiller dans la qualification Isolation (staging)

La qualification Isolation des setters comprend une note facultative de 3 000 caractères. Elle
est enregistrée dans le brouillon C2, figée avec les autres champs au moment de la réservation,
affichée dans la copie de qualification du rendez-vous et transmise au flux de notification du
client Isolation. Elle n’est pas envoyée au prospect. Aucun champ relationnel ou migration n’est
nécessaire : la qualification est stockée en JSON.

## Reprise de session et historique des appels (staging)

Dans les deux espaces, la progression d’une session d’appels est conservée par compte et par jour
du Québec. « Mettre en pause » puis revenir dans Prospects propose « Reprendre la session » et
reprend après les fiches déjà parcourues. Une nouvelle journée repart sur une nouvelle progression ;
la fin normale d’une session permet d’en lancer une autre et ne change pas les règles quotidiennes
de réessai. Dans Assurance, une session de prospection prend uniquement les fiches actives ; les
rappels restent dans leur colonne dédiée et ne sont plus pris en premier par la session. La
progression est un repère local au navigateur, tandis que les résultats et notes restent enregistrés
côté serveur.

Dans Assurance, l’historique des résultats et commentaires d’appel suit désormais les droits
d’accès à la fiche courante. Un setter qui reçoit une fiche voit les résultats précédents, même
s’ils ont été saisis par un autre setter ; un setter sans accès à cette fiche ne peut pas les
consulter. Les notes, résultats et événements d’Isolation restent append-only.

Vérifications ciblées : 17 tests Assurance, 5 tests de file Isolation, 26 tests frontend ciblés,
et compilation TypeScript/Vite. Le test de file couvre un refus suivi d’un résultat plus récent ;
le test d’historique couvre la consultation après réaffectation.
La mise à disposition reste limitée à staging jusqu’à fusion et déploiement explicite.

## Exclusion définitive des appels non souhaités (staging)

Dans Assurance et Isolation, « Pas intéressé » est désormais une exclusion persistante fondée sur
l’historique des résultats : une réponse ultérieure ou un changement de lot ne réintroduit pas la
fiche. Un rendez-vous déclaré présenté crée aussi une exclusion persistante, même si le rendez-vous
est ensuite annulé. Ces deux règles s’appliquent à la file active, aux rappels et au contrôle
serveur qui autorise chaque commande d’appel ; ouvrir une fiche directement ne permet donc pas de
contourner la règle. Le composeur d’un numéro sans fiche CRM n’a pas de statut métier à contrôler.

Vérifications : tests d’exclusion par file active/rappels et par autorisation serveur dans
Assurance et Isolation ; suites backend, PostgreSQL, base commune, migrations, lint Ruff et frontend
passent dans la CI GitHub de la PR #390. La modification est destinée à staging ; aucun déploiement
production n’a été effectué.

## Journal d’appels NEWT 541 (local/staging)

Le rapprochement des durées utilise désormais le rapport F=541 confirmé par NEWT. L’UID opaque
de chaque ligne est conservé avec l’appel CRM, en plus de la date et de la durée. L’interface
continue d’afficher la durée et précise la source NEWT 541. La lecture audio F=246 reste à ajouter
derrière une autorisation dédiée ; aucun enregistrement n’est encore rendu accessible.

Livré et compilé localement uniquement, sans déploiement production.

## Composeur et file des rappels (local/staging)

Le composeur ouvre maintenant la fiche trouvée en mode appel et déclenche effectivement la
commande Phonetico après les contrôles, dans Assurance comme dans Isolation. La fiche reste
attachée au CRM afin que le résultat puisse être enregistré au même endroit.

Les deux espaces exposent aussi une colonne « Rappels » dédiée. Elle récupère les prospects dont
le dernier résultat d’appel est « Rappel demandé » et dont le suivi n’est pas clôturé, qu’il soit
déjà dû ou encore à venir. Ces fiches ne sont plus renvoyées par la file active « À contacter ».

Livré et vérifié uniquement en local (build frontend et compilation Python). Aucun déploiement
production effectué ; la commande réelle reste à valider avec un poste NEWT de staging.

La session d’appels applique en plus une protection côté interface : un rendez-vous marqué
« appointment_booked » est ignoré même si une réponse serveur inattendue le renvoyait. Il ne peut
réapparaître que par une file de tâche ouverte (par exemple un rendez-vous non tenu), jamais comme
prospect « À contacter ».

## Journal NEWT 511 : lecture tolérante et erreur réseau précise

Le diagnostic livré précédemment a renvoyé `network` en production : la lecture HTTP échoue chez
nous alors que NEWT enregistre une réponse 200 complète.

- Une connexion fermée avant la longueur annoncée ne rejette plus tout le journal : les lignes
  complètes déjà reçues sont conservées, la dernière ligne incomplète est écartée.
- Le délai de lecture passe de 10 à 20 secondes par bloc, et de 20 à 40 secondes au total.
- Une description en Windows-1252 (nom de lieu accentué) ne fait plus refuser le journal.
- L’erreur réseau indique désormais sa nature (nom de l’exception et message sans adresse).

Vérifications : tests backend du journal et du schéma. La cause exacte de l’erreur réseau n’est pas
connue : si elle persiste, le nouveau message la nommera.

## Session d’appels : relance automatique d’une fiche déjà appelée

Depuis que les prospects « Répondeur » ou « Ne répond pas » reviennent dans la session le même
jour, la fiche d’un prospect déjà appelé depuis le même onglet ne lançait plus l’appel
automatiquement : la référence de la commande précédente, gardée par le navigateur, bloquait le
lancement et imposait « Vérifier la commande » puis « Préparer un nouvel appel ». La fiche relit
maintenant elle-même cette commande : si le serveur la donne comme réglée (acceptée, refusée,
bloquée ou retrouvée au journal), l’appel suivant part automatiquement. Une commande incertaine,
en cours ou illisible continue de bloquer tout appel automatique, avec « Passer au prospect
suivant ». S’applique à Assurance et Isolation. Vérifications : tests frontend du composant d’appel.
Cause déduite du code ; à confirmer en session réelle avec un poste.

## Journal NEWT 511 : diagnostic du rapprochement

NEWT confirme que les lectures 511 du worker répondent 200 ; la perte se situe donc après la
réception. Cette livraison n’est pas encore la correction : elle rend visible l’étape qui échoue.

- Journal refusé (format) : l’erreur du bouton « Rapprocher le journal NEWT », la sortie du worker
  et un audit `phone.journal_unreadable` indiquent la cause (HTTP, taille, délai, encodage, format)
  et, pour un format refusé, les noms d’en-têtes, le nombre de colonnes par ligne et la forme de la
  première ligne (chiffres remplacés par 9, lettres par a).
- Journal lu mais appels non retrouvés : le résultat du rapprochement ajoute des compteurs — lignes
  reçues, lignes avec date et numéro lisibles, lignes avec un poste, appels retrouvés par poste, par
  numéro, par les deux, dans la fenêtre horaire, et écart médian en secondes hors fenêtre.

Aucun numéro, nom, horodatage ou ligne fournisseur n’est conservé ni affiché. Les règles de
rapprochement sont inchangées. Vérifications : tests backend du journal, du schéma et de
l’historique. Reste à faire : lire le diagnostic en production puis corriger l’étape en cause.

## Pilotage : filtre Setter complet (Assurance et Isolation)

Le filtre « Setter » du pilotage administrateur ne proposait que les setters ayant déjà réservé au
moins un rendez-vous. Il liste désormais aussi ceux qui détiennent des prospects ou contacts
attribués, même sans rendez-vous. Un compte sans fiche attribuée ni rendez-vous n’y figure pas : il
n’aurait aucune donnée à filtrer. Vérifications : test backend Isolation dédié et suites
statistiques Assurance et Isolation.

## Compteurs du lot de la semaine et période du pilotage (Isolation)

Le résumé « Lot de la semaine » regroupe désormais les prospects par compte setter uniquement.
Auparavant, le regroupement incluait le nom enregistré sur la fiche : un setter dont les fiches
portaient deux noms différents (compte renommé, affectation individuelle antérieure) apparaissait
sur plusieurs lignes et l’écran n’en affichait qu’une, donc un total partiel. Les prospects encore
attribués à un compte qui n’est plus un setter actif (supprimé, suspendu, recréé sous un nouvel
identifiant interne) sont listés à part avec le bouton « Reprendre » ; la reprise ne rend que les
fiches non travaillées sans rappel ouvert, comme pour un setter actif.

Le pilotage administrateur (Assurance et Isolation) couvre par défaut le mois en cours en entier
au lieu de s’arrêter à la date du jour : les rendez-vous programmés pour les jours à venir étaient
exclus et le compteur restait à zéro. Les définitions des compteurs sont inchangées.

Vérifications : tests backend des lots, test frontend de la période par défaut, typage et build.
La cause exacte en production (renommage ou recréation du compte concerné) n’a pas été lue dans
les données de production ; le résultat est à contrôler à l’écran après déploiement.

## Relances automatiques Isolation après absence de réponse

Un prospect Isolation dont le dernier résultat est « Répondeur » ou « Ne répond pas » peut
réintégrer la session automatique une seconde fois le même jour. Le plafond est de six tentatives
de ce type au total ; à la sixième, le prospect est exclu définitivement de la file automatique et
aucune tâche de rappel n’est créée. Les rendez-vous pris restent prioritaires et sont toujours
exclus de la session, y compris lorsqu’ils sont ensuite déclarés non tenus.

## Flux de lecture Phonetico activés

La configuration de production active désormais l’état des postes 244, le diagnostic de schéma
511 et le journal CDR 511. Le worker de rapprochement 511 est démarré par le déploiement et vérifie
les commandes récentes toutes les quinze minutes. Les champs non confirmés par le fournisseur ne
sont pas interprétés comme des résultats d’appel humain.

## Retrait d’un lot Isolation et rappels ouverts

Le retrait d’un lot ne libère plus les prospects qui disposent d’un rappel Isolation ouvert.
Ils restent affectés au setter jusqu’à la clôture du rappel. Les contacts sans rappel ouvert
continuent à retourner dans le pool disponible. La règle est couverte par un test backend dédié.

## Session d’appels Isolation

La session automatique charge le lot actif du compte connecté, page par page. Les rappels,
la recherche et l’affichage des fiches traitées restent des filtres du tableau Prospects.
Après chaque fiche, la session relit le lot actif avant de proposer le décompte du prochain
appel. Les tests frontend simulent un tableau filtré vide et un lot actif sur plusieurs
pages. La commande Phonetico reste à valider avec un poste réel en production.

## Coordonnées du lot Isolation

La qualification reconnaît `addresses_address1`, `villes` et `addresses_zip` dans les lignes d’import déjà enregistrées. Ces valeurs préremplissent l’adresse, la ville et le code postal avec les contrôles existants, sans réimporter la liste ni écraser les brouillons.

Dans l’aperçu d’import Isolation, l’administrateur valide les colonnes du téléphone, du nom, des coordonnées et de la référence. Orvia propose les en-têtes reconnus, laisse les correspondances ambiguës à choisir et affiche les premières valeurs sélectionnées. Le lot conserve les choix exacts, y compris les champs écartés. Les nouvelles fiches enregistrent les coordonnées validées et le lot conserve les lignes sources. La déduplication conserve la fiche existante.

## Import Isolation : détection des colonnes de contact

**Livré sur staging.** L’aperçu d’import détecte automatiquement les colonnes de téléphone,
notamment `Phone`, `Téléphone`, `Tel`, `Numéro`, `Mobile` et `Cell`, et présente le champ comme
« Nom complet ». Lorsqu’un fichier contient `FirstName`/`Prénom` et `LastName`/`Nom`, le traitement
combine les deux valeurs pour créer le nom du prospect ; les colonnes inconnues restent conservées
dans la source de l’import sans modifier le schéma de la base.

Vérifications : build frontend Vite/vue-tsc réussi, 83 tests backend Isolation/Import réussis et CSV
de recette de 118 lignes analysé sans ligne incomplète sur les champs minimaux. Le correctif attend
encore sa fusion et son déploiement en production.

## Fiche Isolation : qualification visible par l’administrateur

**Livré sur staging.** Le panneau « Fiche et suivi » du prospect contient désormais un onglet
« Qualification ». Il charge les valeurs issues de l’import (nom, téléphone, adresse, ville et
code postal lorsqu’ils sont reconnus) ainsi que les champs C2, et permet à l’administrateur de les
consulter ou de les enregistrer avec les mêmes contrôles de version que le parcours existant.
L’onglet séparé « Qualification et visites » reste inchangé pour la réservation.

Vérification : build frontend Vite/vue-tsc réussi. La recette visuelle navigateur reste à effectuer
après déploiement.

## Lots de contacts supérieurs à 1 000

Les administrateurs peuvent désormais attribuer jusqu’à **10 000 contacts par lot** à un agent,
dans Assurance comme dans Isolation. La sélection reste limitée aux contacts disponibles et non
déjà attribués ; les contrôles d’espace, d’idempotence et de reprise des contacts non travaillés
restent inchangés.

## Délai entre commandes d’appel

Le délai minimal entre deux commandes d’appel distinctes du même compte est de **5 secondes**, pour
Assurance comme pour Isolation. Le contrôle reste côté portail et est partagé entre les deux espaces
pour le même compte ; la relecture d’une commande existante avec son identifiant reste immédiate.
Ce délai réduit l’attente opérationnelle sans constituer une preuve que le poste ou le destinataire est
disponible.

## File d’appels automatique : retrait persistant des prospects traités

**Livré en production.** Un résultat d’appel enregistré retire désormais le prospect de la file
active automatique dans Assurance et Isolation, sans supprimer sa fiche ni son historique. Un
rappel futur reste masqué jusqu’à son échéance ; à l’échéance, il redevient appelable. La règle
est appliquée côté serveur, donc elle reste valable après une pause, un rechargement ou une
reconnexion du setter. Les sessions existantes continuent à éviter les doublons pendant leur
déroulement.

Vérifications : suites backend ciblées Assurance (13 tests) et Isolation (16 tests) réussies, ainsi
que les tests frontend des deux tableaux (21 tests). CI complète, PostgreSQL et déploiement
production validés.

## Suppression sûre des listes Assurance contenant des rendez-vous

**Livré en production.** Vider ou supprimer une liste importée traite les contacts par lots. Un
contact déjà utilisé par un rendez-vous est conservé dans le CRM mais détaché de la liste ; les
contacts sans historique protégé sont supprimés en bloc. Les rendez-vous, appels et historiques
restent donc intacts, tandis que la liste peut être vidée ou supprimée définitivement. Cette
exécution évite le délai qui pouvait laisser le bouton grisé sur les listes volumineuses (par
exemple 15 000 contacts). CI staging/main et déploiement production validés.

## Nettoyage des invitations non acceptées

**Livré.** Depuis Administration → Invitations, un administrateur peut supprimer une invitation
en attente, expirée ou révoquée. Le lien d’activation est invalidé, l’identifiant et l’adresse
e-mail sont libérés pour une nouvelle invitation, et l’opération est inscrite dans le journal
d’accès. Une invitation déjà acceptée ne peut pas être supprimée par cette action.

## Activation des appels NEWT pour le pilote

**Livré dans le déploiement production.** Le script de release vérifie la présence des identifiants
NEWT déjà conservés sur le VPS, force `NEWT_CALLS_ENABLED=true` et
`NEWT_ISOLATION_CALLS_ENABLED=true`, puis recrée les services. Les garde-fous métier restent
actifs : poste associé au compte, numéro autorisé, conformité, idempotence et délai minimal entre
deux commandes. Aucun identifiant fournisseur n’est copié dans Git ou affiché dans les logs.

## Confidentialité des compteurs Setter

**Livré.** Le compteur du tableau de bord et la liste de prospection affichée à un Setter Assurance
limitent désormais le périmètre aux contacts explicitement attribués à son compte, ainsi qu’aux
fiches qu’il a créées lui-même. Les administrateurs conservent la vue complète et l’attribution des
lots. Isolation appliquait déjà ce cloisonnement côté serveur.

Vérification ciblée : 8 tests `apps.assurance.backend.crm.test_lots` réussis, dont la régression
« aucun contact visible avant attribution » et la conservation des fiches saisies manuellement.

## Invitation Assurance personnalisée pour les conseillers

Les invitations destinées aux conseillers Assurance utilisent maintenant l’en-tête « Bienvenue
dans l’univers de Martinien ! », une salutation personnalisée à partir du prénom identifiable dans
l’identifiant, le texte de partenariat fourni, le rôle « Conseiller en sécurité financière »,
l’identifiant, le bouton « ACTIVER MON COMPTE », l’avertissement de lien à usage unique valable
24 heures et la signature « Martinien Affanoukpe ». Si l’identifiant ne permet pas d’extraire un
prénom sans afficher une adresse e-mail, le message utilise « Bonjour, ». Le texte brut et le HTML
contiennent le lien d’activation et le rappel de confidentialité. Les invitations Isolation et les
autres rôles gardent leur modèle existant.

Vérification ciblée : couverture du modèle Assurance (sujet, prénom, rôle, lien et validité), du
message de secours en texte brut et du maintien du modèle générique Isolation. La réception dans une
boîte réelle dépend de la configuration e-mail déployée.

## Correctifs de réservation Assurance et réutilisation des comptes

**En cours de livraison.** Le lien public Microsoft/Calendly du conseiller est réellement
facultatif dans le formulaire Assurance : lorsqu’il est absent, le setter peut confirmer une
réservation manuelle et la transmettre avec les mêmes contrôles de date, qualification et
notification. La case de confirmation reste obligatoire pour éviter une transmission non validée.

La qualification Assurance remplace « Statut de fumeur » par « A des placements ou de l’épargne en
cours ? », avec les réponses Oui/Non et une valeur inconnue conservée comme telle. Les conseillers
peuvent modifier cette qualification et les coordonnées des fiches qui leur sont attribuées depuis
leur onglet « Fiche client » ; les notes internes du setter restent protégées.

La libération des identifiants supprimés est maintenant insensible à la casse et s’applique aussi
aux nouvelles invitations. Une suppression de dernier accès rend donc l’identifiant réutilisable
immédiatement, sans reprendre mot de passe, agenda, poste ni historique du compte précédent ; les
historiques métier restent conservés sous l’identité technique anonymisée.

Le même principe est disponible en Isolation : un setter ou administrateur peut programmer une
visite en mode « ORVIA uniquement » lorsque le client n’a pas connecté ou fourni de lien externe.
La connexion Google reste proposée lorsqu’elle existe, et demeure obligatoire uniquement lorsque le
client lui-même reprend une fiche depuis son espace.

## Objectif hebdomadaire, réservation sans lien et téléphone facultatif

**Livré.** L’objectif des conseillers Assurance est désormais présenté comme un
objectif de prospects à fournir **chaque semaine** ; le décompte de présence utilisé par le
compteur est borné à la semaine courante du Québec (lundi–dimanche), tandis que les statistiques
générales restent consultables séparément. Le lien public Microsoft/Calendly d’un conseiller reste
enregistrable et visible, mais son absence ne bloque plus une transmission manuelle confirmée par
le setter : le rendez-vous est conservé avec un lien externe vide.

Le numéro mobile de l’utilisateur est facultatif à la création directe ou par invitation, pour les
espaces Assurance et Isolation. Lorsqu’il est renseigné, il est validé au format mobile canadien et
conservé pour les alertes opérationnelles ; aucune valeur n’est inventée si le champ est vide.
Les alertes Assurance suivent désormais le même relais NEWT : lorsqu’un événement d’incident, de
rappel ou d’escalade est relayé, un SMS est envoyé une seule fois au mobile facultatif du membre
concerné (setter, conseiller ou administrateur). Sans numéro valide, aucun SMS n’est inventé ; les
e-mails et alertes internes continuent normalement. L’activation exige les identifiants NEWT, le
CID et `NEWT_SMS_AUTOMATIC_FROM` déjà utilisés par le relais automatique.

## Isolation : courriel automatique au client à chaque rendez-vous, SMS de rappel

**Livré.** Quand un setter clique sur « Envoyer le rendez-vous », le compte client Isolation (et lui seul : jamais le prospect ni l’ensemble des représentants) reçoit immédiatement le courriel « Une nouvelle visite vient d’être programmée » : salutation au prénom du compte, sections « Informations du prospect » (nom, téléphone, adresse, ville, code postal, courriel s’il est renseigné), « Informations du rendez-vous » (date, heure du Québec, fin, setter, campagne, référence) et « Informations de qualification » (toutes les réponses saisies), rappel de la gestion dans ORVIA, bouton « Accéder à mon espace ORVIA » qui ouvre la visite après connexion, signature « Cordialement, Martinien ». Le courriel ne dépend plus de la publication Google. Le courriel de confirmation au prospect n’est plus envoyé et ceux déjà en attente expirent.

**Rappel inchangé** : rendez-vous transmis dans l’espace du client, courriel complet, puis sans mise à jour après 24 h un rappel et l’apparition dans « Rendez-vous non mis à jour ». **Ajout** : champ « Numéro mobile pour les rappels » dans Mon compte du client Isolation (vide par défaut, validé comme numéro canadien, vidable). Tant qu’il est vide, aucun SMS ; une fois renseigné, un SMS est envoyé une seule fois par rendez-vous au moment du rappel de 24 h, seulement si le résultat est toujours manquant et si l’envoi automatique est activé (`NEWT_SMS_AUTOMATIC_FROM`).

Le client reçoit aussi un SMS pour une nouvelle réservation au moment où son courriel est mis en file. Le SMS utilise le même mobile et indique le créneau au Québec avec un lien vers la visite. Chaque événement de réservation produit au maximum une tentative SMS et le relais ne renvoie pas les confirmations des courriels déjà mis en file.

Vérifications : tests portail (353) et Isolation (356) verts, tests frontend (218), eslint, prettier, vue-tsc et build. Limites : aucun courriel ni SMS réel envoyé ; mise en page non vérifiée dans une vraie boîte de réception ; le SMS exige un numéro saisi par Charles et l’activation du SMS automatique en production.

## Isolation : courriel du prospect facultatif à la réservation

La réservation et la transmission d’une visite, y compris avec publication Google et depuis une relance client, acceptent désormais un courriel vide ou absent. Le champ reste disponible et un courriel renseigné doit être valide. Les autres champs obligatoires du C2 et les contrôles de créneau sont conservés ; aucun changement dans Assurance. Tests : réservation Google sans champ courriel, avec champ vide, courriel valide figé dans la qualification et format invalide refusé ; parcours frontend sans blocage ni focus obligatoire sur ce champ.

## Suppression de compte : identifiant réutilisable

Un administrateur peut maintenant supprimer n’importe quel compte affiché dans son espace, y compris un autre administrateur ou son propre compte. La suppression de l’accès est définitive : sessions, mot de passe, identifiant, courriel, poste et connexions d’agenda sont révoqués. Les données métier historiques restent conservées sous une identité technique anonymisée pour préserver les appels et rendez-vous déjà enregistrés.

Les anciens comptes Closer archivés restent visibles à l’administration sous le libellé « Ancien représentant » afin de pouvoir être supprimés eux aussi.

La suppression du dernier accès libère immédiatement l’identifiant et le courriel, rend le mot de passe inutilisable, révoque les sessions et déconnecte les agendas. Les invitations liées libèrent également leurs identifiants pour permettre une réinvitation ; leurs anciens liens d’activation sont révoqués. Une nouvelle création avec le même identifiant produit un compte distinct, sans transfert des anciens historiques, accès ou connexions. Les suppressions antérieures sont prises en charge lors de la recréation uniquement si un audit de suppression existe, que le compte est inactif et sans aucun accès. Un compte suspendu, administrateur ou encore présent dans un autre espace reste protégé.

Les identités techniques nécessaires aux historiques sont conservées sous un identifiant interne aléatoire ; il ne s’agit pas d’une purge des fiches, appels et rendez-vous. La suppression dans un seul espace ne retire pas les autres accès. Vérifications : suppression puis recréation avec nouvel identifiant interne, ancien mot de passe inutilisable, absence de reprise d’agenda/poste, compatibilité des suppressions antérieures et refus de reprendre un compte suspendu ou partagé entre espaces.


## Correction des espaces dans les SMS NEWT

Les requêtes SMS utilisent un encodage UTF-8 avec espaces en %20. Les signes plus littéraux sont encodés en %2B. Le corps est préparé explicitement pour empêcher le remplacement des espaces par des signes plus par l’encodage de formulaire standard. Les SMS manuels et automatiques utilisent le même client corrigé.

Le test de régression vérifie le corps HTTP préparé et reproduit le décodage par pourcentages du fournisseur, avec accents, retours à la ligne, signe plus, esperluette, pourcentage et signe égal. La réception d’un SMS de recette lisible reste à confirmer sur le téléphone fourni.


## Fin du suivi financier : plus aucun calcul de tarif, de paiement ni de solde

Le point 5 de la demande du client est terminé. **Retiré** : le rapport « Rémunérations et soldes » du module Rapports (PDF/Excel) et la colonne « Gains de période » du rapport « Performance des agents » ; le tarif individuel figé à chaque enregistrement de résultat (Assurance : conseiller et administrateur ; Isolation : client), la mise à jour des comptes de paiement et de leurs ajustements à chaque validation ou annulation ; les routes d’API de rémunération (`/payroll/`, `/compensation/`, `/isolation-compensation/`) et la preuve portail de tarif ; le code correspondant (calculs de tarifs, de soldes, de paiements, exports financiers) et ses tests. **Aligné** : le panneau « Mes rendez-vous payables de la semaine » de l’accueil Isolation et le compteur payable des statistiques du setter lisent désormais le même registre que l’écran de rémunération (semaine de confirmation, catégorie figée) ; un seul crédit de présence par dossier (un rendez-vous relancé du même dossier n’est pas payé deux fois), y compris dans la reprise des données existantes. **Conservé** : les données déjà enregistrées (comptes, tarifs, paiements, ajustements, montants figés sur les résultats) restent en base, intactes et sans écran ; les anciens rapports déjà générés restent téléchargeables ; les rapports financiers programmés ne sont plus produits.

Limites : l’audit des anciens paiements reste dans le journal d’audit ; aucun e-mail pour la notification administrateur ; non vérifié à l’écran par moi ; suppression éventuelle des tables financières (migration destructive) à décider plus tard.


## SMS automatiques des visites Isolation

Les confirmations et rappels SMS destinés aux prospects Isolation sont désactivés (`ISOLATION_PROSPECT_SMS_ENABLED=false`). Ce réglage ne concerne que les SMS automatiques vers les numéros des fiches prospects. Les courriels et SMS adressés au compte client Isolation conservent leur circuit.

Chaque demande est journalisée avec son type. La demande est enregistrée avant l’appel NEWT et un même créneau ne reçoit qu’une tentative par type. Le relais revérifie le rendez-vous avant l’envoi. Une réponse incertaine ne donne pas lieu à une relance automatique. L’activation nécessite NEWT_SMS_ENABLED, un CID PBX valide et une date NEWT_SMS_AUTOMATIC_FROM avec fuseau. Aucun rattrapage des visites d’avant activation.

Tests sur le flux signé, les annulations, la publication en attente, les numéros invalides et la déduplication. La recette réelle a confirmé Success avec le bon identifiant et les deux numéros dans l’ordre CID puis destinataire. Le parseur vérifie les deux ordres avec les mêmes valeurs exactes. Réception sur le téléphone de test à confirmer. Le parcours concerne les visites Isolation et les SMS destinés au prospect.



## SMS manuel NEWT 261 — administration Isolation

L’onglet SMS NEWT permet à un administrateur Isolation d’envoyer explicitement un SMS à un numéro nord-américain à dix chiffres. Le serveur utilise un seul CID configuré et associé au PBX. Le message conserve les caractères accentués, espaces et retours à la ligne dans la requête. Le formulaire accepte jusqu’à 1 600 caractères.

Le journal conserve le destinataire, l’expéditeur, la date, le demandeur et l’état de la demande. Le texte du SMS n’y est pas conservé. La réponse est rapprochée du destinataire, du CID et de l’identifiant envoyé dans _t. Un succès confirme l’acceptation par NEWT. Une réponse manquante ou incohérente donne un état incertain. Rejouer la même demande ne renvoie pas le message.

Activation par NEWT_SMS_ENABLED et NEWT_SMS_CALLER_ID, avec les identifiants NEWT déjà utilisés côté portail. L’envoi est désactivé par défaut. La vérification sur un téléphone réel reste à faire avec un CID du PBX et un destinataire de test. Les SMS automatiques de confirmation et de rappel restent à réaliser.

## Isolation : les rendez-vous présentés non closés rejoignent les « clients à rappeler »

Conformément aux règles du client, quand le commercial enregistre un rendez-vous « présenté » sans vente conclue, le prospect apparaît dans sa liste « Relances personnelles du client » avec le motif « Présenté, non closé : suivi à effectuer » (sans date de rappel imposée ; le commercial peut en fixer une et reprogrammer une visite depuis cette liste). Quand il passe le rendez-vous à « closé », la relance se ferme d’elle-même et rien de nouveau n’est créé. Un rendez-vous présenté et déjà closé, ou non qualifié, n’entre pas dans la liste. Un prospect en relance quitte la file active du setter, comme pour les absents relancés par le client. Cette liste n’influence en rien le décompte des rendez-vous payables : un rendez-vous reste compté une seule fois, dans la semaine de confirmation de sa présence.

Limites : les rendez-vous déjà enregistrés avant cette livraison n’entrent dans la liste qu’à leur prochaine modification ; correction possible du résultat même si une nouvelle visite a été programmée depuis la relance ; aucun e-mail de notification (l’alerte de l’administrateur reste dans le Centre d’alertes) ; non vérifié à l’écran.

## Retrait du rôle Closer Isolation — setters conservés

Le rôle Closer est retiré des accès et des invitations. Son espace, les routes de compte rendu Closer, l’attribution d’un closer et les sélections correspondantes à la réservation et dans l’agenda d’équipe sont supprimés. Les setters restent le rôle de prospection et de réservation ; le client Isolation conserve ses dossiers, son agenda, les visites et la saisie/correction des résultats. Une réservation utilise directement le client et son agenda, sans annuaire ni choix de représentant.

La migration 0027 désactive les associations Isolation Closer et révoque les invitations non acceptées ; elle invalide leurs sessions existantes et journalise chaque accès retiré. Les identités et autres accès éventuels ne sont pas supprimés. Les anciens comptes Closer sont retirés de la liste de gestion courante. Les créations, invitations, réactivations avec ce rôle, anciens jetons métier et anciens formulaires contenant un closer sont refusés côté serveur. Le point d’annuaire conservé pour les anciens navigateurs ne renvoie aucun compte et ne délivre plus d’attestation. Le retour arrière de migration ne réactive aucun accès automatiquement.

Les attributions et auteurs historiques, visites, résultats, paiements et rémunérations sont conservés. Le client peut reprendre le compte rendu d’une ancienne visite. Les noms d’anciens représentants ne subsistent que comme informations historiques et dans les rapports correspondants ; aucune nouvelle attribution n’est possible. Les nouvelles données de démonstration ne créent plus de compte Closer et leurs résultats sont renseignés par le client.

Vérifications : suite portail (331 tests, 15 ignorés), suite métier Isolation hors tests Bash du déploiement (363 tests, 22 ignorés), suite Assurance (417 tests, 30 ignorés), 216 tests frontend réussis après intégration des PR de rémunération #257 et #258. Régressions sur refus de nouveaux accès/jetons/attributions, migration idempotente et conservation des setters/client/autres espaces, ancien représentant lisible et résultat toujours saisissable par le client, réservation sans annuaire et choix administratifs sans Closer. Les tests Bash du déploiement échouent sous Windows ; la CI Linux complète est requise avant fusion. Types, lint, format, migrations et build contrôlés avant fusion. Avant livraison, la production compte deux setters actifs, un client actif et deux anciens closers : contrôle de conservation prévu après migration. Aucun appel ni e-mail de test envoyé ; contrôle visuel navigateur restant à effectuer.

## Rendez-vous payables : règles définitives du client (registre figé, semaine de confirmation)

Les règles validées par le client remplacent le comptage à la date du rendez-vous. **Semaine de comptabilisation** : un rendez-vous est compté une seule fois, dans la semaine (lundi–dimanche, heure du Québec) où la présence est confirmée, quelle que soit sa date prévue ou reportée. **Semaines payées figées** : une confirmation ou correction faite après la clôture d’une semaine est comptée dans la semaine en cours ; une semaine passée ne change plus. Un retrait de présence dans la même semaine retire le rendez-vous du décompte ; après la semaine, il n’est consigné que dans l’historique. **Isolation, non closé → closé** : la catégorie est figée au moment du décompte ; le passage à « closé » quelques jours plus tard ne crée aucun nouveau rendez-vous payable et ne déplace pas le rendez-vous, mais il est inscrit dans l’historique (ancien statut, nouveau statut, date) et déclenche, si la semaine de décompte est déjà passée, une alerte administrateur « Rendez-vous non closés passés à closés depuis 7 jours » dans le Centre d’alertes. Un rendez-vous en attente de résultat n’est pas payable ; Assurance garde uniquement « Présent » et « Absent ». La date réelle du rendez-vous, la date de confirmation et l’historique sont conservés.

Technique : un registre en ajout seul (une ligne par rendez-vous compté, plus l’historique des changements) tient à jour chaque résultat enregistré, quel que soit l’écran qui l’enregistre ; les présences déjà confirmées sont reprises à la date de leur premier enregistrement. L’écran de l’administrateur affiche l’historique des modifications de la période.

Limites : pour les résultats d’Isolation déjà enregistrés avant cette livraison, la catégorie reprise est le statut actuel (l’ancien statut n’était pas conservé) ; la liste « clients à rappeler » du commercial n’a pas été modifiée (à vérifier avec le client pour les rendez-vous présentés non closés) ; non vérifié à l’écran par moi ; revue visuelle reportée à la revue finale.

## Rendez-vous payables : « Suivi et rémunération » et « Mes gains » simplifiés (Assurance et Isolation)

Les rubriques « Suivi et rémunération » (administrateur) et « Mes gains et mon objectif » (setter) ne gèrent plus d’argent : elles comptent les rendez-vous à rémunérer à partir des résultats réellement enregistrés. **Assurance** : « Rendez-vous présentés » et « Total des rendez-vous payables » (tout rendez-vous présenté et validé est payable, avec ou sans vente). **Isolation** : « Présentés – Non closés », « Présentés – Closés » et le total (une catégorie vide affiche 0 ; un résultat sans vente renseignée compte comme non closé). Filtres identiques dans les deux espaces : setter (administrateur : toute l’équipe ou un setter, avec tableau par setter), « Cette semaine », période libre du … au … ; un setter ne voit que ses chiffres. Règles : seuls comptent les rendez-vous non annulés, terminés et déclarés présents ; absent, sans mise à jour ou non validé ne compte pas ; un rendez-vous reprogrammé compte une fois, à sa nouvelle date, selon son résultat final ; la période suit la date du rendez-vous (heure du Québec) et les périodes passées restent consultables.

Retiré de l’application : les écrans de tarifs, d’enregistrement de paiements, de montants payés, de soldes et de gains par période (ainsi que les gains de « Performance des setters ») et les deux alertes « Rémunérations à vérifier » et « Enregistrements de paiement refusés ». Conservé : toutes les données déjà enregistrées (paiements, tarifs, montants figés) restent en base ; les anciennes adresses d’API de rémunération restent actives mais plus aucun écran ne les appelle, et la capture du tarif à l’enregistrement d’un résultat est inchangée (à retirer plus tard si vous le souhaitez). Aucun autre module n’est modifié.

Limites : non vérifié à l’écran par moi ; pas de comptage par date de validation (seulement par date de rendez-vous) ; revue visuelle à la revue finale.

## Correction client — courriel de confirmation Isolation identifiable

Le courriel du prospect occupe un champ dédié en tête de « Préparer la visite », avant les coordonnées, avec une mention explicite de son usage pour la confirmation. Une réservation sans courriel ramène le curseur et le défilement sur ce champ ; le contrôle précède la sauvegarde de qualification et la demande d’attestation. Aucun rendez-vous ni attestation de réservation n’est créé en cas de courriel manquant. Un brouillon incomplet reste enregistrable, et les adresses déjà importées ou enregistrées sont conservées.

Vérification : régressions sur visibilité du champ, préremplissage, focus, brouillon sans courriel et absence d’attestation/réservation quand il manque. Suite frontend, types, lint et build vérifiés avant fusion. Aucun e-mail réel envoyé. Le champ existait déjà dans le code précédent ; l’origine exacte de son absence sur la capture client n’est pas établie. Recharger la page après livraison pour charger la nouvelle version ; recette visuelle restante.


## Correction client — saisie du résultat Isolation dans un panneau

Le bouton « Renseigner le résultat » ouvre le formulaire dans le panneau latéral commun au lieu de le rendre sous toute la liste des visites. Le prospect sélectionné reste identifié dans l’en-tête. Une saisie modifiée demande confirmation avant fermeture ; un enregistrement en cours bloque la fermeture. Après enregistrement, le panneau se ferme et la liste ainsi que les compteurs sont rechargés. Droits client et règles de résultat inchangés.

Vérification : 224 tests frontend réussis, dont une régression sur ouverture, conservation des modifications après fermeture refusée et rechargement après enregistrement. Types, lint et build vérifiés avant fusion. Pas de modification de résultat réel ni d’envoi de notification pendant les tests. La vérification visuelle du navigateur reste à effectuer.


## Suppression de comptes par l’administrateur

Dans Administration → Utilisateurs, le bouton « Supprimer » complète Suspendre/Réactiver pour les comptes non administrateurs. Le panneau de confirmation exige l’identifiant exact et un motif. La suppression retire définitivement l’association à l’espace administré : le compte disparaît de cette liste et ne peut plus recevoir d’accès pour cet espace. Les fiches, visites, appels, paiements et audits ne sont pas effacés. L’identité historique reste archivée en base pour conserver les références.

Un administrateur ne peut pas supprimer un compte administrateur, y compris suspendu ou administrateur dans un autre espace. Les comptes techniques staff/superutilisateurs et l’auto-suppression sont également protégés. Le serveur revérifie la règle au moment du DELETE, indépendamment du bouton ou d’un rôle changé depuis le chargement de la page. Les modifications et attributions administratives verrouillent l’identité concernée pour sérialiser les changements avec la suppression. CSRF et permissions de l’espace restent requis.

Les autres espaces éventuels restent accessibles. Si l’association supprimée était la dernière, le compte central est désactivé, ses sessions sont révoquées et le poste téléphonique est libéré. Les jetons d’agenda de l’espace sont effacés localement, les synchronisations désactivées, sans appel fournisseur ni annulation d’événement externe. Une entrée « Compte supprimé de l’espace » avec auteur, compte concerné, motif et avant/après est consultable dans le Journal des accès. Toutes les écritures sont atomiques : une panne d’audit annule la suppression.

Limites : une identité archivée n’est pas un effacement de données personnelles ; l’identifiant reste réservé et aucune purge métier n’est exécutée. Les dossiers encore attribués restent historiques et demandent une réaffectation explicite à un agent actif. Les accès métier signés déjà délivrés peuvent subsister jusqu’à leur expiration de deux minutes, comme pour une suspension. Validation locale : 330 tests portail, 223 tests frontend, types/lint/build ; suppression réelle d’association et conservation d’historique, rôle admin interespaces/suspendu/promu, sessions/CSRF, rollback, droits et confirmation frontend. Aucun compte existant de production n’est ciblé pendant la recette ; test final sur compte jetable après déploiement.


## Recette finale du retour de novembre — 2 novembre 2026

PR #244 à #252 fusionnées et déployées : pilotage administrateur, objectifs/rémunération/paiements/ajustements, journal, alertes/anomalies, performance setter, PDF, rapports planifiés et recherche filtrée. Les six rapports réels de contrôle sont terminés dans le CRM et téléchargeables dans les deux formats ; planifications actives à 19 h au Québec. Les nouvelles routes ont été vérifiées en production pour les rôles autorisés et refusées aux autres. Sessions HTTPS/HttpOnly/SameSite Strict, CSRF HTTPS, DEBUG désactivé, durée maximale de huit heures vérifiés.

Sauvegarde chiffrée réelle du 2 novembre : restauration isolée réussie des trois bases (44/34/37 tables, migrations et lecture des tables contrôlées), médias et configuration vérifiés, aucun réseau ni volume de production dans le conteneur de contrôle, aucune application démarrée. Le conteneur de recette est supprimé ; production inchangée. Cron quotidien à 04:15 heure serveur installé avec restauration de contrôle, clé 600 et dossier 700. Les archives restent locales au VPS ; pas de copie hors site ni purge automatique.

Dernière retouche du journal : les noms d’auteurs sont résolus depuis l’annuaire du même espace en conservant l’identifiant ; si l’identité historique n’existe plus ou si l’annuaire est indisponible, la référence enregistrée reste lisible. Les états avant/après imbriqués dans les changements de tâches sont affichés comme les états directs. Aucun audit ancien n’est réécrit ou inventé.

Validation : suites CI SQLite/PostgreSQL, 221 tests frontend, types/lint/build, tests de sessions et de contrôle d’accès, ainsi que contrôles réels décrits ci-dessus. Limite de recette persistante : l’outil navigateur retourne « Local browser use is disabled in Work settings » ; aucune revue visuelle ordinateur/mobile des nouveaux écrans n’est déclarée effectuée. Les PDF ont été réellement rendus et inspectés. Les limites spécifiques (volumes, instantanés successifs, appels non assimilés à un prospect joint, suivi de paiements sans transfert) restent documentées dans les sections de livraison.


## Retour novembre — sauvegarde quotidienne chiffrée et contrôle isolé

Nouvel opérateur Linux `scripts/daily_crm_backup.py` : captures PostgreSQL des trois services, médias et configuration chiffrés avant écriture, manifeste authentifié, permissions privées, verrou partagé avec CD, marqueur de capture complète. Installation idempotente d’un cron quotidien à 04:15 heure du serveur en conservant les autres tâches. La clé n’est ni dans Git ni dans les archives ; les dumps clairs ne sont pas écrits sur le disque hôte.

Le contrôle restaure les trois bases dans un conteneur temporaire sans réseau, sans port ni volume de production ; tables, migrations et lecture de chaque table sont vérifiées. Les médias et la configuration sont vérifiés sans extraction ni exécution. Aucun worker du CRM n’est démarré dans la recette. Seul le conteneur nouvellement généré est supprimé. Tests du chiffrement/intégrité, capture partielle, isolement de la restauration et conservation du crontab. Recette VPS réussie le 2 novembre : trois bases restaurées dans le conteneur sans réseau et cron quotidien installé, voir le compte rendu de recette en tête.

Limites : capture en ligne indépendante par base et composants successifs, 256 Mio par composant, mémoire bornée ; pas de transaction distribuée, pas de copie hors site/purge automatique, pas de restauration de production. Redis, rôles globaux, stockages externes et reprise contractuelle ne sont pas couverts. Détails et commandes dans `docs/DAILY_BACKUP.md`.


## Retour novembre — recherche administrative combinée et exports exacts

Un onglet administrateur « Recherche avancée » distinct dans chaque espace combine nom, téléphone, setter actuellement affecté, setter à la réservation, conseiller/client du rendez-vous, campagne (lot importé Assurance), identifiant de rendez-vous, période au Québec et statuts de fiche/rendez-vous. Les critères de rendez-vous doivent être satisfaits par la même rencontre ; une fiche ne correspond donc pas en mélangeant le setter d’une ancienne rencontre et le conseiller d’une autre. La dernière rencontre qui correspond aux critères est affichée. Sans critère de rendez-vous, les fiches sans rencontre restent consultables. Le bouton « Ouvrir la fiche » reprend le panneau métier existant.

Les exports CSV, Excel et PDF portent sur toutes les pages de la recherche appliquée ; modifier les champs sans valider ne modifie pas l’export. Les filtres appliqués côté serveur sont réutilisés et audités sans recopier la recherche nominative ni le téléphone dans l’audit. Le numéro est recherché tel que saisi ou en retirant les séparateurs courants, sans réécrire la fiche. La période exige les deux dates et reste limitée à 366 jours. Pagination 25, listes de filtres 500 profils maximum ; limites habituelles CSV 50 000, Excel 20 000, PDF 500 lignes, sans troncature silencieuse.

Permissions : administration uniquement avec refus des tickets d’un autre espace. Les fiches ne changent ni d’affectation ni de statut pendant une recherche. L’interface reprend en-tête/panneau et export partagés, avec cartes sur mobile. Tests des critères sur une même rencontre, de la normalisation de recherche, des autorisations, de la cohérence des exports et de l’application explicite des filtres. La recette visuelle des pages reste bloquée par le navigateur local.


## Retour novembre — rapports planifiés et historique d’exécution

Un onglet administrateur « Rapports » permet d’activer la planification séparément par espace, de choisir l’heure au Québec (19 h proposée), de demander une période personnalisée et de télécharger PDF/Excel. Chaque jour produit la veille ; chaque lundi la semaine précédente ; chaque premier du mois le mois précédent. Trois rapports sont préparés : performance des agents, campagnes/lots et rémunérations/soldes. La planification est désactivée avant sa première activation explicite par un administrateur ; aucun courriel n’est envoyé.

Le worker `portal-reports` traite la file toutes les minutes. Clé d’échéance unique, revendication conditionnelle et bail de dix minutes empêchent deux workers de produire le même rapport. Trois tentatives maximum, délai de reprise de cinq minutes, échecs visibles, reprise des baux expirés. Un instantané capturé est conservé pour les reprises ; les fichiers terminés ne sont pas écrasés. Demandes manuelles idempotentes et limitées à cinq par minute ; une nouvelle demande explicite peut produire un nouvel instantané. Les téléchargements et états de génération sont audités par espace, sous l’autorisation du compte qui a activé ou demandé le rapport. Sa révocation bloque la génération.

Les sources métier sont lues par leurs routes administratives signées, uniquement dans l’espace du rapport ; les appels sont comptés depuis les commandes Orvia du même espace. Les prospects joints restent inconnus, sans inférence depuis NEWT. Les campagnes Assurance sont des lots importés ; un total conserve les rendez-vous sans campagne. Les gains de période sont distincts des paiements et soldes cumulés. Les montants Excel sont numériques ; les textes fournis sont forcés comme textes. Les fichiers sont conservés dans la base portail et accessibles uniquement aux administrateurs du même espace, sans URL publique.

Limites : instantanés successifs des services, pas de transaction distribuée ; 500 agents, 50 campagnes, sources JSON de 2 Mio et fichiers de 10 Mio maximum. Aucun rattrapage automatique des échéances ratées pendant un arrêt prolongé : la période peut être demandée manuellement. Les rapports terminés sont conservés sans purge automatique. Aucun envoi d’e-mail ni paiement n’est déclenché. L’historique de détail montre les 100 derniers événements d’un rapport. Les tests couvrent les périodes Québec/DST, idempotence, reprises figées, permissions, formats et valeurs financières, ainsi que la concurrence réelle PostgreSQL en CI. Configuration Compose vérifiée avec valeurs factices, sans sortie de secrets ; recette visuelle de l’écran encore bloquée par le navigateur local.


## Retour novembre — exports PDF dans les parcours existants

Un bouton PDF complète CSV/Excel dans les statistiques Assurance/Isolation et dans le composant d’export utilisé par les prospects, dossiers et prospects du conseiller. Le serveur reprend exactement les filtres et permissions du parcours ; aucune nouvelle route publique ni mélange des bases. Les PDF sont confidentiels (no-store), avec police embarquée, en-têtes répétées, pagination et échappement du texte fourni. Les tableaux larges sont présentés comme fiches verticales lisibles.

Limites explicites : maximum 500 lignes, de 1 à 100 colonnes ; une cellule trop longue pour rester lisible provoque une erreur claire proposant Excel/CSV, sans troncature silencieuse. Les formats tabulaires et leurs limites restent disponibles. Les exports de rémunération historiques ne sont pas encore convertis par cette livraison. Les nouveaux filtres administratifs combinés et rapports planifiés restent à livrer séparément.

Vérifications : génération réelle de PDF, extraction et contrôle des accents, rendu et inspection des pages de tableaux et fiches sur données fictives ; tests des bornes et métadonnées HTTP, contrôle du périmètre des statistiques existantes, téléchargement frontend avec les filtres exacts. ReportLab et Pillow sont verrouillés dans les dépendances. La recette navigateur reste distincte et bloquée par les réglages Work.


## Retour novembre — performance individuelle des setters

Un onglet « Ma performance » côté setter et « Performance des setters » côté administrateur rassemble, dans les layouts existants, les prospects actuellement affectés, les affectations actuelles datées de la période, les fiches distinctes qualifiées dans les rendez-vous, les rendez-vous planifiés/tenus/non tenus, ventes conclues/non conclues/inconnues, résultats attendus et gains CAD figés. L’administrateur choisit un setter connu de son espace ; un setter ne peut consulter que ses propres résultats. Les graphiques StatBars existants proposent jour, semaine et mois pour les rendez-vous, gains et appels. Bornes de période au Québec, maximum 366 jours.

Les appels proviennent d’une route portail authentifiée, limitée à l’espace et à l’agent demandé. Les tentatives émises, commandes acceptées par le poste et réponses incertaines restent distinctes ; les prospects joints sont marqués « Non disponible » car NEWT ne prouve pas leur décrochage. Une panne de la source appels laisse les indicateurs métier consultables et affiche des tirets pour les appels, sans faux zéros. Les gains sont calculés avec les mêmes unités rémunérables que le registre et conservent le setter d’origine après réattribution.

Limites : l’inventaire utilise l’affectation actuelle, sans reconstitution d’un ancien stock ; la qualification compte les instantanés non vides attachés aux rendez-vous de la période, pas tous les formulaires ouverts. Les appels composés hors Orvia sont exclus. Annuaire administratif de 500 agents maximum. Les résultats de rendez-vous sont déclaratifs, après la fin de la rencontre et pour les rendez-vous encore planifiés. Les anciennes statistiques détaillées restent accessibles. Recette visuelle toujours bloquée par l’accès navigateur local.


## Retour novembre — centre d’alertes et contrôles de cohérence

Un onglet administrateur commun aux layouts existants, séparé par base métier, affiche neuf catégories : résultats manquants ou vente inconnue après présence, rappels en retard, rappels dans les 24 h, rendez-vous créés dans les sept jours, doublons potentiels de rendez-vous, doublons potentiels de numéros, rendez-vous sans responsable, rémunérations à vérifier et enregistrements de paiement refusés dans les sept jours. Les listes sont paginées par 25, avec heure du Québec et actualisation manuelle. Les notifications individuelles existantes restent inchangées.

L’administrateur consulte les détails dans le panneau latéral puis enregistre une note de prise en charge. Cette note est liée à l’état contrôlé, auditable et idempotente : aucune présence, tâche, visite ou somme n’est modifiée. Une nouvelle version contrôlée n’hérite pas d’une prise en charge ancienne. Une alerte prise en charge reste visible tant que sa cause subsiste. Les refus de validation d’un paiement sont audités après annulation de la transaction financière, sans contenu secret ni donnée de paiement saisie.

Limites : doublons candidats selon le même identifiant de prospect et le même début, ou un numéro strictement identique après retrait des espaces extérieurs ; pas de fusion ni rapprochement phonétique. Les responsables absents correspondent à des identifiants nuls dans les instantanés de rendez-vous, pas aux prospects normalement encore non affectés. Les contrôles financiers reprennent les unités figées, les montants sans tarif, le solde négatif et le besoin de rapprochement du registre, avec annuaire maximum de 500 agents ; ils ne certifient pas les paiements bancaires réels. Les prises en charge identifient l’administrateur par numéro de compte. Les interfaces utilisent les panneaux et en-têtes existants ; recette visuelle toujours empêchée par le navigateur local désactivé.


## Retour novembre — journal administrateur par espace

Un onglet « Journal d’activité » donne accès en lecture seule aux audits enregistrés dans la base de l’espace actif. Filtres combinés période au Québec (366 jours maximum), identifiant de compte auteur, action exacte et référence d’objet, pagination de 25 événements. Le panneau latéral affiche l’auteur, l’heure et les états avant/après lorsqu’ils existent, puis les métadonnées enregistrées. Les clés de secrets, preuves, jetons et empreintes sont masquées récursivement. Les rôles terrain et les tickets d’un autre espace sont refusés ; aucune route d’écriture ni suppression.

Limites explicites : les comptes sont identifiés par numéro ; les références sont des identifiants d’objets dont le type est précisé par l’action. Les anciens audits sans auteur ou avant/après sont affichés comme incomplets et ne sont pas reconstitués. Le journal expose la traçabilité existante et les nouveaux audits financiers ; cette livraison ne prétend pas ajouter une couverture exhaustive à tous les anciens parcours. Tests serveur des permissions, masquage, filtres et pagination, tests du panneau et des erreurs frontend. Recette visuelle encore bloquée par l’accès navigateur local.


## Retour novembre — rémunération, objectifs et registre des règlements

Dans chaque espace séparé, l’administrateur définit des conditions individuelles datées en CAD : objectif hebdomadaire ou mandat, tarif de présence et, en Isolation, prime de vente distincte. Les périodes ne se chevauchent pas ; seules les périodes futures sont modifiables avec contrôle de révision. La validation rémunérable fige le tarif applicable, sa provenance et sa révision sans recalcul rétroactif des unités déjà valorisées. Les tarifs historiques restent accessibles dans leur section dédiée.

L’onglet setter « Mes gains et mon objectif » expose uniquement ses données en lecture : présences, ventes Isolation, progression, gains sur la période choisie et solde cumulé. L’administrateur enregistre des règlements effectués hors Orvia avec date, référence, auteur et note. Aucun virement bancaire. L’identifiant idempotent, la référence unique par setter, le contrôle de révision et le verrouillage du compte empêchent de dépenser deux fois un même solde. Toute correction conserve le règlement initial et rend visible un ajustement, y compris un montant à régulariser si les versements dépassent les gains corrigés. Les écritures et audits sont atomiques.

Les historiques paiements/ajustements sont paginés par 25 ; les 100 dernières périodes contractuelles sont consultables. Les compteurs monétaires cumulés sont explicitement séparés des indicateurs de période, calculés selon la date du rendez-vous au Québec. Les montants sans tarif restent signalés et ne deviennent pas de faux gains. L’auteur est identifié par son identifiant de compte. Un maximum de 500 agents s’applique à l’annuaire administratif.

Vérifications locales : 243 tests Isolation et 402 Assurance (tests PostgreSQL réservés à la CI), 213 tests frontend, types, lint, compilation et absence de migration manquante. Deux tests PostgreSQL supplémentaires contrôlent paiements simultanés et rejeu simultané. La recette visuelle reste à faire : l’outil navigateur refuse encore l’accès local. Les autres points du retour sont suivis dans `docs/CLIENT_REQUEST_NOV2026.md` et ne sont pas déclarés terminés par cette livraison.

## Fiche du prospect côté conseiller : « Fiche client » avant « Résultat »

Dans le panneau d’une fiche ouverte depuis « Mes prospects » (conseiller Assurance), l’onglet « Fiche client » passe avant « Résultat » et s’ouvre en premier : le conseiller relit les informations du client avant de déclarer le résultat du rendez-vous. Les autres onglets (Qualification reçue, Historique des rendez-vous) et leur contenu sont inchangés.

## « Mes prospects » du conseiller : cartes sur mobile

Sur téléphone (écran de 760 px ou moins), la liste des prospects du conseiller n’est plus un tableau qui défile sur le côté : chaque prospect devient une carte (nom en tête, puis téléphone, courriel, rendez-vous tenus et le bouton « Ouvrir la fiche » pleine largeur). Les trois compteurs du haut sont plus compacts, les marges de la page réduites. Sur ordinateur, rien ne change.

Limites : réglage visuel non vérifié à l’écran par moi ; les autres tableaux de l’application ne sont pas encore repris de la même façon ; revue esthétique à la revue finale.

## Correctif : fiche d’un prospect côté conseiller (erreur « Service métier indisponible »)

Le panneau d’une fiche ouverte depuis « Mes prospects » (conseiller Assurance) affichait « Service métier indisponible ». La cause : le chargement demandait l’adresse `/api/assurance//appointments/81/` avec une double barre, que le service répond par une erreur 404 sans message ; l’adresse était écrite avec une barre au début. Le composant écrit désormais des adresses relatives, et la fonction d’appel des services métier retire toute barre initiale, ce qui protège aussi les autres écrans. Un test vérifie qu’aucune adresse ne commence par une barre.

Limite : le correctif est vérifié par les tests et le code compilé, pas encore par l’ouverture d’une fiche sur le site réel.

## Retour novembre — pilotage administrateur dans les layouts existants

Les accueils administrateur Assurance et Isolation conservent leur layout Orvia et
reçoivent un bloc de pilotage commun fondé sur StatKpi. Sept indicateurs : programmés,
présentés, closés, non closés, non présentés, mises à jour attendues et rappels ouverts.
Les filtres période/setter/client ou conseiller/représentant/campagne s’appliquent
côté serveur aux totaux, tendances, séries et groupes ; ils ne fusionnent aucune base
ni identité entre espaces. En Assurance, « campagne » désigne le lot d’import existant.
Les rappels sont comptés selon leur échéance sur la période ; les visites selon leur
début. Les ventes inconnues restent distinctes des ventes négatives. Un indicateur
`updates_due` inclut les présences dont la vente reste inconnue et conserve les
indicateurs historiques de compte rendu manquant. Les filtres d’équipe sont refusés
aux rôles terrain ; leurs listes de profils ne sont pas exposées hors administration.

Actualisation automatique à une minute lorsque l’onglet est visible, changement de
filtre immédiat, réponses dépassées ignorées et timer libéré au départ de la page.
Un service indisponible affiche une erreur et des tirets, sans faux compteurs à zéro.
Les noms des filtres proviennent des rendez-vous existants, à raison de 500 options
par type ; pas d’annuaire d’utilisateurs sans activité. Les critères d’exports sont
aussi appliqués et tracés. Le reste du retour est suivi dans
`docs/CLIENT_REQUEST_NOV2026.md` : aucun module de paiement/rapport/anomalie n’est
annoncé terminé par cette livraison du tableau de bord.

Vérifications : tests API des filtres combinés, du cloisonnement, des callbacks, des
ventes inconnues et dates ; 211 tests frontend, dont changement des filtres,
actualisation/onglet masqué et erreur serveur ; typage, ESLint, Ruff et compilation.
Le contrôle visuel local est bloqué par l’accès navigateur désactivé dans Work ;
les composants et styles existants sont réutilisés, sans déclarer la recette graphique
terminée. CI complète obligatoire avant fusion.

## Isolation — confirmation du rendez-vous au client et au prospect

Les nouvelles réservations Google demandent le courriel du prospect. Le champ est
saisi dans la qualification C2 (brouillon facultatif, courriel nécessaire pour la
confirmation Google), ou dans le formulaire de reprise d’une relance personnelle.
Une adresse importée reconnue peut préremplir le brouillon. L’adresse est validée,
conservée dans la fiche et figée dans la copie de qualification du rendez-vous.
Les anciennes visites et les appels API internes historiques restent consultables.

Après publication Google confirmée, le client reçoit sa confirmation Orvia avec
le lien sécurisé vers la visite ; le prospect reçoit sa propre confirmation avec
date, horaires du Québec et adresse, sans accès au CRM ni qualification interne.
Les deux messages passent par la file SMTP chiffrée existante et disposent chacun
d’un journal d’envoi, avec reprise indépendante en cas d’erreur. Avant envoi, le
serveur revérifie la visite, son créneau, sa publication, le client actif et l’adresse
figée du prospect : une annulation ou un ancien créneau ne déclenche pas une
confirmation encore en attente. Les relances de résultats restent réservées au client.
L’événement Isolation est créé avec un rappel agenda 30 minutes avant la visite.

Vérifications locales : 229 tests Isolation (16 contrôles PostgreSQL ignorés),
315 tests portail (14 contrôles PostgreSQL ignorés), 208 tests frontend, typage,
compilation, Ruff, ESLint et formatage. Tests dédiés : deux destinataires distincts,
chiffrement, rejeu sans nouvelle file, reprise SMTP indépendante, propriétaire
inactif, adresse différente, absence de lien privé dans le mail prospect, courriel
absent/invalide avant réservation et rappel agenda sans invitation externe.
Migration nullable pour le second journal d’envoi. Les tests généraux des scripts
Bash ne passent pas localement sous Windows ; validation de cette suite sous Linux
par la CI obligatoire avant fusion.

Limites : réception SMTP réelle à valider avec les adresses de recette ; une adresse
absente, invalide ou de démonstration en .invalid ne reçoit pas de message. Les
visites historiques sans courriel ne donnent pas lieu à un envoi prospect inventé.
Le rappel dépend des notifications autorisées chez le fournisseur et sur l’appareil.
Aucune invitation Google ni génération de lien Meet dans cette livraison. SMTP est
au moins une fois : le journal évite les rejeux applicatifs, sans garantir qu’une
réponse SMTP perdue ne produise jamais un doublon chez le destinataire.

## Agenda visuel — client Isolation et conseiller Assurance

« Agenda et disponibilités » s’ouvre désormais sur « Mon calendrier » : grille
mensuelle avec visites/rendez-vous Orvia, navigation entre mois, retour à aujourd’hui,
recherche et statuts. Un clic ouvre la fiche du rendez-vous ; un jour chargé ouvre
la liste complète du jour. Les horaires et la connexion restent dans leurs onglets.
L’heure affichée est Toronto / Montréal par défaut.

Quand le propriétaire a connecté Google ou Microsoft, ses périodes occupées sont
chargées via l’API free/busy existante et affichées en blocs hachurés « Occupé ·
agenda personnel ». Aucun titre, participant ni identifiant externe éditable n’est
conservé pour l’affichage. Ces périodes ne gonflent pas le compteur de rendez-vous
Orvia. Sans connexion, les rendez-vous CRM restent visibles. Une erreur externe
laisse les rendez-vous CRM consultables et indique que les espaces vides ne prouvent
pas une disponibilité. Les réponses d’une ancienne navigation sont ignorées.

Vérifications : 207 tests frontend, dont fenêtres de grille de 42 jours découpées
sous la limite fournisseur de 31 jours, changement d’heure québécois, absence de
connexion, erreur partielle, changement de mois, confidentialité des données,
compteurs et ouverture des blocs privés en consultation. Typage, compilation,
ESLint et Prettier. Revue locale sur données fictives : calendrier mensuel, ouverture
d’une visite et rendu mobile 390 px sans élargissement de la page (seule la grille
défile horizontalement).

Limites : vue mensuelle ; les événements personnels sont consultables uniquement
sous forme d’occupations, et leur titre n’est pas importé. Les rendez-vous Orvia
publiés dans Google/Microsoft peuvent aussi apparaître comme périodes occupées.
Aucune création/modification d’événement personnel ni changement des permissions
OAuth ; la recette avec l’agenda réel du client reste à effectuer.

## Isolation — refonte des espaces client et représentant

L’accueil du client affiche les compteurs réels, les prochaines visites et des accès
aux fiches, relances personnelles et résultats attendus. L’accueil du représentant
présente ses visites et les filtres « À venir » / « Résultats à renseigner ».
Les fiches clients deviennent des dossiers en cartes avec recherche et pagination.
Les listes de rendez-vous (à venir, passés, sans mise à jour), de relances personnelles
et de dossiers non qualifiés utilisent une présentation compacte cohérente avec les
espaces existants : couleurs pastel, monogrammes, statuts, dates du Québec et actions
visibles. Les informations complètes restent accessibles dans les panneaux à droite.
Les en-têtes de l’agenda et des statistiques suivent les mêmes repères visuels.
La fermeture d’un résultat en cours respecte le brouillon et les opérations actives.

Vérifications : 202 tests frontend, typage Vue, ESLint et compilation de production ;
tests de l’accueil avec services disponibles/indisponibles, navigation et ouverture
de la bonne visite, statuts explicites et date du Québec autour du changement d’heure.
Contrôle visuel sur aperçu local isolé avec données fictives : accueils client et
représentant, fiches et panneau de visite, rendez-vous, relances, non-qualifiés et
horaires ; versions ordinateur et mobile (390 px). Le bouton Actualiser conserve un
nom accessible sur mobile. Les données de revue restent hors de Git.

Limites : cette livraison concerne l’interface et conserve les permissions et règles
métier existantes. La recette réelle avec l’agenda Google du client et la réception
des courriels reste à effectuer ; elle n’est pas remplacée par cet aperçu local.

## Isolation — accès du client aux fiches et visites à venir

### Demande tableau de bord client — suivi des résultats manquants

Les rubriques client deviennent « Rendez-vous à venir » et « Rendez-vous passés ».
« Rendez-vous sans mise à jour » est accessible au client et à l’administrateur :
elle regroupe les visites non annulées terminées depuis au moins 24 heures dont le
résultat reste incomplet. Un résultat explicite complet retire la visite de cette
vue, sans déduire automatiquement présence, absence ou vente. L’historique reste
accessible et conserve les occurrences. Les droits existants restent appliqués.

Vérifications : seuil exact de 24 heures, avant le seuil, autre client, visibilité
administrateur, exclusion des annulations, sortie après réponse et navigation.

### Demande tableau de bord client — responsabilité des relances après absence

Le client répond d’abord à la présence, puis à la vente uniquement si le prospect
s’est présenté. Une absence exige dans le formulaire un motif et le choix du suivi :
rappel par le setter (coordonnées liées à la tâche, motif, note et échéance) ou
relance personnelle du client (aucune tâche setter). Les appels API historiques
qui ne transmettent pas le nouveau choix conservent le rappel setter par défaut.

« À recontacter par moi-même » permet au client de consulter les fiches et visites,
modifier date et note, recevoir une notification interne unique à l’échéance, puis
programmer une nouvelle occurrence dans Google. Les heures sont celles du Québec.
La nouvelle visite conserve le prospect, les qualifications et le processus initial ;
la relance quitte la liste seulement après l’enregistrement de la nouvelle visite.
La confirmation Google reste explicitement distincte de l’enregistrement Orvia.
L’administration consulte les relances personnelles ; les setters n’y ont pas accès.
Une correction de responsabilité ferme l’autre suivi et en conserve l’historique.

Vérifications : isolation des clients et rôles, date versionnée, notification sans
doublon et invalidée après changement d’échéance, transfert du suivi, présence corrigée,
réservation avec attestation liée à la relance, même prospect/processus, rejeu et
échec calendrier sans consommation du suivi ; tests portail et formulaire.

### Demande tableau de bord client — non-qualification après visite

Le client peut déclarer « Rendez-vous non qualifié — non validé » dans le formulaire
de résultat, avec motif obligatoire et note facultative. Le résultat est visible
au setter concerné et donne une notification privée. Il ne crée pas un rappel
d’absence, ferme un ancien suivi actif si le résultat est corrigé et n’est ni une
absence ni une présence payable. Les rapports séparent les non-qualifiés des absences.
Le dossier conserve son prospect, ses visites, notes et motifs ; il revient dans
la file active du setter pour être retravaillé. La rubrique historique des fiches
non qualifiées avant réservation conserve son fonctionnement distinct.

Vérifications : motif requis, refus d’une déclaration incohérente, autre client
refusé, notification privée unique, aucun paiement ou rappel d’absence, statistiques
distinctes, correction d’un ancien rappel et formulaire conditionnel.

### Demande tableau de bord client — notifications de visite

Une notification interne unique demande le résultat dès la fin de la visite
(traitement et rafraîchissement périodiques d’une minute). Elle n’est pas un e-mail
supplémentaire et ne déclare aucune présence. Après 24 heures elle laisse la place
à la relance existante (avec e-mail selon la règle administrateur, 24 h par défaut).
Les notifications devenues inutiles après réponse, annulation ou report ne restent
pas proposées. Les visites internes donnent aussi une notification de nouvelle visite ;
les publications Google restent soumises à leur confirmation effective.

Les notifications privées du setter ouvrent maintenant la visite exacte pour les
présences, ventes et non-qualifiés. Le rappel pour absence ouvre ses tâches ; les
relances personnelles ouvrent la rubrique du client. Les horaires restent au Québec.

Vérifications : seuil exact de fin, unicité, autre client, sortie après résultat,
transition à 24 heures et réservation interne, parcours de navigation et CI complète.

### Demande tableau de bord client — compteurs payables du setter

L’accueil du setter Isolation affiche les présentés non closés, les présentés closés
et le total payable de sa semaine au Québec (lundi à dimanche). Les statistiques
affichent les mêmes compteurs pour la période choisie. Les anciennes présences dont
la vente reste inconnue sont signalées sans être classées comme ventes perdues.

Le calcul réutilise le premier crédit de présence du rapport financier administrateur,
recherché sur tout l’historique avant application des dates : une occurrence répétée
du même processus ne crée pas un second paiement. Une présence sans vente est payable,
une absence ou un non-qualifié ne l’est pas. Les corrections recalculent l’éligibilité.
Les tarifs et montants restent réservés à l’administration.

Vérifications : dimanche au Québec alors que l’UTC est déjà lundi, présence sans
vente, vente et vente inconnue, répétition d’un processus sur une autre semaine,
correction, annulation et autre setter ; TypeScript et CI complète.

### Demande tableau de bord client — occurrences conservées lors d’un report

Reporter une visite future crée désormais une nouvelle occurrence liée à l’ancienne,
au même prospect et au même processus, en conservant qualification, setter d’origine
et représentant. L’ancienne garde son créneau et apparaît comme reprogrammée dans
l’historique ; une vraie annulation reste distincte dans les statistiques.

Les conflits CRM et Google sont contrôlés avant l’enregistrement atomique. Pour
Google, deux intentions signées persistent : retrait de l’ancien événement, puis
publication du nouveau. L’interface effectue ce retrait avant la nouvelle publication ;
le worker reprend ensuite les intentions en ordre d’identifiant si une opération échoue.
La confirmation Google reste distincte de la validation en base de données.

Vérifications : ancien créneau inchangé, nouvelle occurrence, liens et qualification
conservés, permissions après transfert, versions, annulation de la nouvelle occurrence,
échec calendrier sans report partiel, intentions Google liées aux deux visites,
concurrence report/réservation et compilation.

### Demande tableau de bord client — historique et recette fonctionnelle

Les quatre rubriques de suivi sont regroupées dans le menu client, avec les fiches,
les non-qualifiés avant réservation et l’agenda en accès complémentaires. Chaque
visite expose immédiatement nom, téléphone, adresse, ville et code postal conservés,
ainsi que le créneau, le setter et le représentant. Les statuts affichent explicitement
présenté closé/non closé, non présenté, non qualifié et reprogrammé.
Le setter peut laisser le représentant à désigner par le client, même lorsque
plusieurs représentants existent. Reprogrammer après une absence termine le rappel
lié à cette absence, sans terminer les autres tâches manuelles du prospect.

Le bouton « Historique du rendez-vous » présente au client les résultats successifs,
motifs de correction et notes conservées, avec un endpoint filtré qui n’expose ni
les métadonnées administratives ni les tarifs. Les anciennes modifications de relance
personnelle présentent leurs dates et notes. Les observations privées du setter ne
sont pas partagées automatiquement. Les nouvelles notes de résultat sont conservées
dans l’audit ; les anciennes notes qui n’avaient pas été historisées ne sont pas inventées.

Vérifications : refus des autres clients et setters, avant/après de notes, motif de
non-qualification conservé, aucune donnée financière dans l’historique public,
historique de relance, menu et parcours de formulaire ; suite Isolation complète,
TypeScript et CI PostgreSQL. Les parcours externes réels Google et e-mail devront
être validés avec les comptes et agendas opérationnels du client. Aucun appel réel
ni rendez-vous externe de test n’est lancé pendant cette recette automatisée.

Tous les points fonctionnels de la demande sont couverts par les livraisons ci-dessus.
La revue esthétique finale reste séparée, conformément à la méthode de livraison.

Retouche demandée sur « Mes visites » du représentant : le texte devient
« Consultez les fiches clients et renseignez le résultat des visites. ». Le bouton
Actualiser est aligné à droite du titre de la liste, y compris sur mobile ; le
bouton global redondant est retiré uniquement de cet écran. Le bouton conservé
recharge les visites et reste désactivé pendant les opérations. Vérifications :
tests du parcours closer et de navigation, format, lint, TypeScript et compilation.

Le menu du client affiche « Mes fiches clients » et « Mes visites à venir », en plus
de l’historique et des rendez-vous non qualifiés. La liste des fiches présente les
coordonnées et le total de dossiers ; « Ouvrir la fiche » affiche dans un panneau
latéral la qualification transmise, les visites et leurs résultats. Le panneau ne
charge les visites qu’à son ouverture. Les visites à venir et l’historique gardent
leurs filtres distincts.

Le périmètre existant est conservé : seuls les prospects associés à une visite du
client sont accessibles. Les rendez-vous non qualifiés ont leur rubrique séparée.
Cette livraison ne donne pas un droit de modification de la fiche prospect source.

Vérifications : navigation client, séparation futur/historique, tests API des
dossiers et visites autorisés (13 tests, 2 tests PostgreSQL ignorés localement),
TypeScript, lint et compilation. La revue esthétique reste à réaliser.

## Isolation — dates d’activité et rapports cohérents avec le Québec

Les dates de rappels, activités, observations partagées, compléments de visite, historique
closer et vérifications de numéros utilisent désormais explicitement America/Toronto, sans
dépendre du fuseau du navigateur. Le formulaire de rappel et le rapport statistique présentent
uniquement le fuseau du Québec. Les nouvelles réservations utilisaient déjà ce fuseau.

L’API de statistiques utilise America/Toronto quand aucun fuseau n’est fourni ; les appels
historiques qui transmettent explicitement un autre fuseau restent compatibles. CSV et Excel
appliquent les mêmes limites de journée. Aucun rendez-vous ni rappel existant n’est déplacé.
Les formulaires historiques de report ISO conservent leur fuseau explicite pour compatibilité.

Vérifications : journée du changement d’heure de novembre (25 heures), visite tardive incluse
dans la bonne journée du Québec, ancien filtre UTC explicite conservé, affichage closer avec
une visite enregistrée sous un fuseau étranger, rappels et export ; lint, format, TypeScript
et build. SMS en attente du contrat de réponse de la fonction NEWT 261, sans envoi activé.

## Isolation V2 — alerte au passage à échéance (lot 12)

Un rappel déjà connu comme « à venir » déclenche désormais une alerte quand il arrive à
échéance, même s’il ne figure plus parmi les dernières tâches créées. Le panneau combine
les rappels récents et les dernières échéances dépassées, dans le périmètre autorisé.
Une même échéance ne déclenche qu’une alerte par session ; une nouvelle échéance après
report peut en déclencher une nouvelle. Le chargement initial conserve le rappel global
des tâches en retard, sans multiplier les notifications individuelles historiques.
Les heures affichées utilisent le Québec. Assurance conserve son fonctionnement existant.

Vérifications : 15 tests de suivis Isolation, cinq tests frontend des alertes, transition
à échéance, répétition, nouvelle échéance, ancienne tâche et exclusion des tâches fermées
ou d’un autre setter ; lint/format et TypeScript. Notifications navigateur uniquement avec
permission déjà accordée ; le bandeau CRM reste disponible sinon. CI complète avant fusion.

## Isolation V2 — suivi des setters et rémunération CAD (lot 11)

Le menu administrateur « Suivi et rémunération » réunit appels Orvia, visites programmées,
à venir, tenues/non tenues déclarées, nouvelles occurrences après absence, ventes, entrées
non qualifiées et résultats incomplets, par setter/agent et client. Semaine ou dates
personnalisées, toujours au Québec. Les appels sont les commandes Orvia acceptées après
décrochage du poste, sans présumer de la réponse du prospect ; tentatives et incertitudes
sont conservées dans l’export. Les CDR composés hors Orvia ne sont pas ajoutés à ces compteurs.
Le portail fournit uniquement des agrégats signés, sans numéros/extensions/identités de prospects.
Une panne de cette source produit « indisponible », jamais un zéro inventé.

Deux tarifs CAD facultatifs par setter/client : présence et prime de vente additionnelle.
L’administration configure les setters actifs avec preuve centrale liée au client unique.
Révision et motif obligatoires, audit avant/après. Aucun tarif réel n’est inventé ni préchargé.
Zéro est un tarif explicite ; vide signifie non défini. Chaque composante est figée lors de
sa première valorisation sur le résultat ; une vente confirmée plus tard conserve le prix
de présence et capture sa propre prime au tarif alors applicable. Changer la règle ne
réécrit jamais les prix déjà conservés. Aucun prix n’est exposé dans les réponses client/closer.

Un crédit de présence et une prime au maximum par processus commercial prospect/client,
en recherchant le premier résultat valide dans tout l’historique avant de filtrer la période.
Une reprogrammation dans une semaine ultérieure ne crée donc pas un second crédit. Les
occurrences réellement déclarées et les crédits uniques sont affichés séparément. Une
correction retire un résultat devenu inéligible et recalcule le premier résultat valable,
sans effacer son prix ni l’audit. Une absence, un résultat manquant, une visite future ou
un prospect simplement non qualifié ne génèrent aucun crédit.

Les résultats sans prix peuvent être valorisés explicitement par l’administrateur sur la
période affichée, par lots de 200, avec révision du tarif et motif. Verrous ordonnés sur les
prospects ; un rejeu ne valorise pas deux fois le même résultat. Montants connus, crédits
sans tarif et retours manquants restent distincts. Pas d’exécution ni registre de paiement.
Exports CSV/Excel des agrégats, protection des cellules, période et définition conservées,
sans coordonnées ni notes de prospects. Périmètre strictement administrateur Isolation.

Vérifications : tarifs indépendants et prix figés, zéro/non défini, valorisation idempotente
et bornée, correction, absence/futur, dédoublonnage entre périodes, preuves/droits, source
d’appels indisponible/incohérente, exports et semaine Québec ; régression Isolation, 308 tests
portail, tests frontend de tarifs/conflit/valorisation. Capture concurrente PostgreSQL incluse
en CI ; format/lint, migrations, TypeScript et build requis avant fusion.
Limites : un seul processus par prospect/client sans remise à zéro de cycle ; appels ventilés
sur le client unique actif. Recette fournisseur réelle et derniers contrôles des alertes de
rappel restent à réaliser. La V2 n’est pas annoncée terminée par cette seule livraison.

## Isolation V2 — représentant choisi à la programmation (lot 10)

Le formulaire setter et la reprise client chargent les représentants Isolation actifs. Un seul
est sélectionné automatiquement ; si plusieurs sont disponibles, le choix est obligatoire dans
le nouveau formulaire. Sans représentant configuré, la visite peut être attribuée ultérieurement
par le client ou l’administration. Une erreur d’annuaire bloque la programmation, pas le simple
enregistrement d’une fiche non qualifiée. Le setter peut lire l’annuaire sans obtenir le droit
de réattribuer librement les visites existantes.

La centrale atteste le représentant choisi avec client, setter et prospect. Le serveur métier
utilise uniquement cette identité signée ; un identifiant injecté dans le corps de réservation
est refusé. Le représentant est affecté dès la création et peut consulter cette visite depuis
son espace existant. L’agenda demeure celui du client unique : aucune connexion personnelle ni
capacité parallèle par représentant n’est inventée. Les nouvelles réservations utilisent toujours
l’heure du Québec ; les anciens reports gardent leur compatibilité de fuseau explicite.

Le retour de programmation client ne recharge plus l’entrée non qualifiée archivée : il annonce
la réussite au parent qui actualise la liste, sans transformer l’archivage attendu en erreur.
Tests : représentant attesté, actif, rôle correct, rejeu/conflit, choix multiple obligatoire,
sélection unique, annuaire indisponible, reprise client archivée et heures du Québec ; suites
métier Isolation et portail ciblées, frontend, lint/format, TypeScript et build avant fusion.
Statistiques et rémunération CAD demeurent à livrer ; recette fournisseur réelle ouverte.

## Isolation V2 — requalification et programmation par le client (lot 9)

Le client peut ouvrir une fiche non qualifiée, choisir « Requalifier et programmer une visite »,
reprendre la qualification déjà connue, vérifier les créneaux de son agenda et programmer la
visite sans créer un nouveau prospect. Les modifications de qualification sont versionnées et
auditées. La copie initiale non qualifiée et son historique restent conservés ; la visite reçoit
sa propre copie de qualification. Le setter actuellement responsable demeure associé à la visite.
La reprise client n’invente pas un appel passé par le setter : elle est une interaction distincte.

La preuve de réservation est liée au client connecté, au prospect et à l’entrée non qualifiée.
L’accès client reste interdit à la file setter, aux fiches d’un autre client et à la réservation
libre d’un prospect. Le contrôle de calendrier signé n’autorise le rôle client que pour son propre
agenda Isolation ; aucun élargissement Assurance. Une entrée déjà programmée refuse une nouvelle
qualification et une deuxième programmation ; une reprise de la même commande retourne la même
visite. Les erreurs de disponibilité n’archivent pas l’entrée et ne consomment pas sa révision.

Seule une programmation enregistrée archive l’entrée et la lie à la nouvelle visite. La publication
Google et sa confirmation utilisent le moteur existant : un état en cours ou en erreur n’est pas
annoncé comme une confirmation Google. Les brouillons sont protégés lors de la fermeture du panneau.
Vérifications : même prospect/historique, preuve liée, propriétaire, échec calendrier sans mutation,
rejeu et entrée terminée, droits portail/calendrier, parcours frontend client, régression Isolation
et portail, lint/format, TypeScript et build. Fournisseur simulé ; recette Google réelle ouverte.
Restent : sélection du représentant à la programmation et statistiques/rémunération CAD Isolation.

## Isolation V2 — enregistrement et consultation des non-qualifiés (lot 8)

Le setter ou l’administration peut enregistrer un prospect intéressé non programmable depuis
la qualification, avec motif hors zone, ville non desservie, distance ou autre et note facultative.
La qualification peut rester partielle : informations connues et coordonnées originales sont
conservées, sans second formulaire. Le client reçoit explicitement accès à cette fiche, aux
observations/appels déclarés et aux tâches de suivi. Le formulaire annonce ce partage avant
enregistrement. Aucun rendez-vous ni résultat tenu/vente n’est créé par cette opération.

Une seule entrée active par prospect, preuves du client/setter, révision et audit atomiques ;
rejeux idempotents et réservation future déjà présente refusée. La fiche quitte la file active
de prospection sans devenir « pas intéressé ». Elle reste consultable depuis les contacts.
Le client et l’administration disposent d’une rubrique dédiée : filtres ville, code postal
avec/sans espace et motif, tri date/setter, fiche de qualification et historique paginé.
Le client ne voit que ses entrées ; un setter n’accède qu’à ses prospects actuels.

Une programmation ultérieure par setter archive l’entrée active et la lie à la nouvelle visite
dans la même transaction. Aucune donnée ni historique n’est supprimé. La requalification et
programmation directement par le client restent le prochain lot, pas annoncées livrées ici.
Les historiques présentés concernent les interactions CRM déclarées ; pas un nouvel import CDR.

Vérifications : qualification partielle, note vide, preuves/rôles, autre client/setter refusé,
filtres/tri, historique, doublons et révision, rollback sur audit, sortie après programmation ;
193 tests Isolation (15 réservés PostgreSQL), 10 tests frontend réservation/navigation, lint,
format, TypeScript, migrations et build. CI complète et PostgreSQL avant fusion.

## Isolation V2 — nouvelles occurrences et historique client (lot 7)

Après une non-tenue, le setter peut programmer une nouvelle visite depuis la même fiche.
L’ancienne visite conserve son résultat, ses dates et sa qualification capturée. La nouvelle
occurrence est liée à la précédente et le serveur refuse un lien vers une autre fiche/client,
une visite tenue, non renseignée, future ou déjà suivie d’une nouvelle occurrence. Les reprises
de la même commande ne créent pas de visite supplémentaire. Le formulaire repasse par la
qualification existante et les contrôles de créneau/Google déjà livrés.

Un identifiant de processus commercial est partagé entre les visites du même prospect/client,
même si l’appelant omet le lien précédent. Les visites historiques sont regroupées de manière
conservatrice par prospect/client, sans inventer d’anciens liens de reprogrammation. Il n’existe
pas encore de commande de nouveau cycle commercial indépendant pour une même fiche/client.
Ce regroupement prépare le dédoublonnage de rémunération ; il ne calcule aucun montant à ce stade.

Le menu client distingue Visites programmées et Historique des visites. Les visites annulées
restent dans l’historique, les visites programmées sont futures et non annulées. Une fiche
ouverte par lien reste consultable indépendamment de cette période. Les deux listes gardent
le périmètre du client et les résultats tenus/non tenus/vente.

Vérifications : 37 tests métier ciblés (5 réservés à PostgreSQL), nouvelle occurrence/rejeu,
ancien résultat conservé, lien invalide et report destructif refusés, séparation historique/
à venir et autre client refusé ; régression de 188 tests Isolation (15 réservés à PostgreSQL),
9 tests frontend de réservation et liens, lint/format et migrations. CI complète requise avant
fusion. Non-qualifiés et rémunération restent à livrer.

## Isolation V2 — notifications client et relance du résultat (lot 6)

Une publication Google confirmée produit une notification privée et un courriel client lié à
la visite exacte. Un résultat encore incomplet déclenche une seule relance 24 h après la fin
de visite ; délai de 1 à 720 h et suspension réglables par l’administration, avec révision,
motif et audit. Les anciens comptes rendus sans réponse commerciale restent à compléter.
Le client accède au résultat depuis le lien, y compris après connexion, sans attribution de droit.

Le worker évalue les visites chaque minute ; le nouveau service isolation-mail-relay transmet
les événements minimaux signés à la file SMTP chiffrée du portail toutes les 30 secondes.
La file recontrôle l’accès, le destinataire et l’éligibilité juste avant SMTP. Annulation, report,
résultat complété ou suspension du rappel invalident les messages devenus caducs. Identité
persistante par occurrence ; les relectures n’envoient pas de nouveau message. Activation à la
migration sans reprise massive du stock historique ; fenêtre de reprise de sept jours.
Heure du Québec dans les courriels, aucune qualification détaillée envoyée.

Vérifications : seuil 24 h, dédoublonnage, résultat, annulation/report/suspension, preuves serveur,
périmètre client, file chiffrée et lien authentifié ; 303 tests portail et 24 tests Isolation
ciblés, 10 tests frontend, lint/format, TypeScript, build et migrations. Google et SMTP simulés,
aucun courriel réel envoyé pour ces tests. Limites : dépend de worker/beat, du relais et de SMTP ;
une course après le dernier contrôle SMTP reste possible. Aucun SMS livré. Reprogrammations
liées, non-qualifiés et rémunération restent à terminer séparément.

## Isolation V2 — tenue, vente et rappel setter (lot 5)

Le formulaire client pose deux questions distinctes sans présélection : visite tenue et vente
conclue. Les notes sont facultatives ; une vente sans présence est refusée. Les anciens appels
API sans champ vente conservent un résultat commercial inconnu. Le client peut corriger avec
révision et motif ; les anciennes valeurs restent dans l’audit. Le représentant affecté conserve
son parcours déjà versionné et applique les mêmes règles de suivi.

Une non-tenue crée un seul rappel sous 24 h lié à cette occurrence et notifie le setter responsable
actuel du prospect, conformément à la propriété des suivis existants. Après transfert du prospect,
les tâches suivent son nouveau responsable ; l’attribution statistique de la visite reste celle du
setter d’origine. Les visites non tenues ne bloquent plus la réapparition dans la file active.
Une nouvelle correction négative après traitement peut rouvrir le même suivi en conservant
l’ancienne résolution dans l’audit. Une correction positive ne clôture pas automatiquement une
tâche déjà ouverte. Les notifications sont privées ; leur lecture ne change aucun résultat ni tâche.

Vérifications : Oui/Non et vente indépendante, vente sans présence refusée, notes vides, rejeux,
corrections motivées/auditées, rappel unique et réouverture, atomicité, file active et notifications
entre setters. Les notifications/courriels client de réservation et les relances automatiques
restent le prochain lot ; aucun SMS ni rémunération Isolation n’est annoncé par ce lot.

## Isolation V2 — publication Google avec état confirmé (lot 4)

Le nouveau formulaire demande une publication Google : le contrôle final requiert un compte
Google connecté et la publication explicitement activée par le client. L’intention de visite
est conservée en base avec état « en cours » avant l’appel fournisseur. Le navigateur demande
ensuite sa publication avec une preuve signée liée à la visite ; le worker existant reprend
également les intentions si le navigateur se ferme. Le compte rendu Google est retransmis au
CRM par échange serveur signé et l’interface distingue en cours, confirmé, retiré et à vérifier.
Une visite n’est jamais annoncée confirmée dans Google sur un simple enregistrement local.

Le moteur existant conserve une clé de création persistante, recherche le même événement lors
d’une reprise et ne crée pas aveuglément un second événement après réponse incertaine. Il revérifie
les occupations avant écriture et protège les événements modifiés hors Orvia. Les retours de
publication vérifient client, révision et horodatage ; une réponse obsolète ne confirme pas une
visite annulée ou modifiée. Le retour serveur a lieu après libération des verrous fournisseur.
Les anciens parcours API internes restent compatibles et identifiables comme internes. Assurance
ne publie toujours pas les réservations effectuées via un lien externe.

Vérifications : intention/rejeu, preuve liée, statut sans preuve refusé, mauvaise révision/client,
annulation et horodatage, reprise après réponse incertaine avec même clé, Google et activation
requises, publication après sauvegarde et absence de double réservation frontend. Fournisseurs
simulés, aucune création réelle dans l’agenda du client pendant les tests.
Limites : une réponse fournisseur incertaine peut nécessiter une vérification manuelle ; aucune
transaction atomique commune entre Google et les bases. Notifications/courriels et autres lots V2
restent à livrer ; ce lot ne constitue pas la V2 complète.

## Isolation V2 — horaires du client et créneaux de l’agenda (lot 3)

Le menu client expose « Agenda et disponibilités » avec ses connexions personnelles et des plages
hebdomadaires au Québec. L’administration peut régler les horaires, mais ne connecte pas l’agenda
personnel du client. Aucun représentant ne connecte d’agenda (précision utilisateur). Le client
reste unique ; les représentants restent affectés aux visites dans le CRM.

Les plages sont versionnées et auditées, limitées à 28, sans chevauchement ni traversée de minuit.
Lorsque la restriction est active, les jours sans plage sont fermés. Par compatibilité, elle est
désactivée tant que le client n’a pas choisi ses horaires ; aucun horaire réel n’est inventé.
Une réservation ou un report vérifie ces plages sous verrou et les rendez-vous existants ne
sont pas déplacés lors d’un changement d’horaires.

Le sélecteur de créneaux setter interroge maintenant le compte connecté par échange serveur
signé, puis combine uniquement les périodes occupées avec les réservations Orvia et horaires
fermés. Période limitée à sept jours, aucune information privée d’événement. Absence de connexion,
erreur fournisseur ou réponse invalide empêchent l’affichage de créneaux libres. Le contrôle
final existant est conservé. L’ancien GET de disponibilité interne reste compatible ; le nouveau
parcours utilise le POST attesté. Documentation API consultée :
https://developers.google.com/workspace/calendar/api/v3/reference/freebusy/query

Vérifications : client/admin vs setter, règles de plage et révision, audit atomique, réservation
hors horaires, créneaux externes signés et erreurs, absence de connexion et période bornée,
contrat du pont serveur sans données privées ; édition et conflit frontend, calendrier existant.
Limites : agenda principal du client seulement ; publication fiable de la visite dans Google,
notifications/courriels et autres lots V2 restent à livrer. Aucun appel réel à un agenda client
n’est déclenché par ces tests simulés. La V2 n’est pas déclarée terminée.

## Isolation V2 — qualification préremplie et âge facultatif (lot 2)

L’âge est facultatif lors de la programmation ; s’il est renseigné, ses bornes 0–120 restent
contrôlées. Le coût d’électricité reste numérique facultatif. Les autres champs requis et
les valeurs Oui/Non inconnues ne sont pas inventés.

La qualification propose les coordonnées connues, ainsi que l’adresse, la ville et le code
postal disponibles sur la première ligne d’import d’origine non dupliquée. Seules des colonnes
explicitement reconnues sont utilisées, avec validation et normalisation du code postal.
Des colonnes contradictoires ou invalides restent vides ; aucun champ source privé arbitraire
n’est transmis. Les valeurs déjà enregistrées dans la qualification, y compris un blanc explicite,
priment sur les valeurs proposées. Les copies historiques des visites restent inchangées.

Vérifications : réservation sans âge, maintien des autres champs obligatoires, imports valides,
conflictuels/invalides et doublons, droits d’un autre setter, priorité du brouillon dans le
frontend, sauvegarde et conflits existants. Les créneaux réels et la publication Google de la
V2 restent à livrer ; ce lot ne les annonce pas comme terminés.

## Isolation V2 — parcours d’appel et qualification (lot 1)

Périmètre confirmé : un seul client Isolation pour le moment ; rémunération future en CAD avec
montant par visite tenue et prime supplémentaire de vente, configurables par setter.

Le choix des résultats propose les sept libellés demandés, dont « Numéro non attribué » et
« Autre résultat ». L’ancien résultat Injoignable reste lisible et accepté dans l’API. Répondeur,
numéro non attribué et appel coupé enregistrent avant de fermer la fiche ; en session, le décompte
habituel prépare le prochain prospect. Une erreur d’enregistrement ou de rechargement conserve
la fiche ouverte. Le rappel conserve date/heure Québec et note facultative. « Rendez-vous pris »
ouvre directement la qualification et la programmation ; aucun faux rendez-vous n’est déclaré
avant la réservation. Une visite créée enregistre son résultat d’appel lié dans la même transaction,
sans doublon lors d’une répétition. Le retour de programmation recharge la révision de la fiche.

Les libellés visibles « Formulaire C2 » deviennent « Qualification » ; les routes et snapshots
historiques C2 restent compatibles. Ce lot ne livre pas les nouvelles disponibilités Google,
notifications, non-qualifiés ou rémunérations de la V2.

### Isolation V2 — état consolidé après les lots 1 à 12

Livrés : résultats d’appel et qualification préremplie, agenda Google unique du client avec
horaires et contrôle des créneaux, publication avec états explicites, représentant choisi à
la programmation, visites programmées et historique, tenue/vente indépendantes, rappels et
notifications client/setter, nouvelles occurrences liées après absence, base des non-qualifiés
et reprise directe par le client, rapport hebdomadaire/personnalisé et tarifs CAD par setter.
Le détail, les vérifications et les limites de chaque lot figurent en tête du document.

Reste la recette réelle avec le client : connexion Google et publication activée, programmation,
réception des courriels, retour de visite et tarifs réels à renseigner par l’administration.
Les contrôles automatisés utilisent des fournisseurs simulés ; aucun appel ou courriel réel
n’est lancé pour la recette automatique. Aucun SMS disponible tant qu’un service n’est intégré.
La revue esthétique finale est séparée et non demandée dans cette tranche. Assurance conserve
son parcours de réservation externe et ne demande pas de résultat de vente au conseiller.

Correction de clôture : la commande principale du tableau de bord client ouvre les visites
programmées, au lieu de l’ancien menu Contacts retiré. Les heures de la synthèse Isolation
utilisent le Québec, y compris pour les anciennes visites enregistrées avec un autre fuseau.

## Statistiques Assurance : journées du Québec cohérentes

L’ancien module Statistiques (administrateur et setter) utilise maintenant America/Toronto
pour les bornes de période, les séries quotidiennes, la période précédente et les dates par
défaut. Ses compteurs ne basculent plus sur la journée suivante à minuit UTC. Les raccourcis
7/30 jours et mois courant/précédent suivent la date du Québec, même si le navigateur est en
Europe. Les exports CSV/XLSX identifient leurs dates de période comme Québec ; l’horodatage
du calcul reste explicitement en UTC. Les règles métier des indicateurs et les permissions
restent celles de ce module ; la rémunération conserve ses règles propres de présence validée.

Vérifications : rendez-vous à 23 h 30 le dimanche du passage à l’heure d’hiver, exclusion du
lendemain, regroupement quotidien, date par défaut, en-têtes CSV/XLSX et raccourcis mensuels
avec une horloge UTC déjà au lendemain. Tests de permissions/export existants et typage Vue.
Aucune donnée ni configuration d’agenda n’est modifiée.

## Suivi hebdomadaire et rémunération Assurance en CAD

L’administration dispose de « Suivi et rémunération » : semaine du lundi au dimanche au Québec
par défaut, navigation de sept jours et période personnalisée de 366 jours maximum. Le tableau
présente par setter les appels Orvia dont le poste a décroché, rendez-vous enregistrés, transmis
par le nouveau formulaire externe, à venir, honorés, absents déclarés, présences validées pour
rémunération, présences sans tarif et montant valorisé en CAD. Les réservations externes jamais
transmises sont inconnues du CRM ; les anciennes occurrences restent dans « Pris ». Les appels
composés hors Orvia ne sont pas reconstitués à partir des résultats manuels de fiche. Une panne
du service d’appels donne une valeur indisponible, pas un faux zéro. Les totaux d’appels incluent
les administrateurs, le tableau détaille les setters associés ou connus par un rendez-vous.

Le tarif est individuel, nullable, versionné, modifiable seulement par un administrateur avec
motif audité. Aucun tarif réel n’est inventé à la migration. Une présence confirmée conserve son
tarif et sa révision lors de sa validation ; une correction négative ou une annulation l’exclut
du montant courant sans effacer son ancien tarif. Un tarif de zéro est distinct d’un tarif
absent. Les présences anciennes sans tarif peuvent être valorisées pour une période avec motif,
confirmation et contrôle de révision ; aucun montant déjà valorisé n’est remplacé. Les calculs
utilisent des décimaux à deux positions, et non des flottants. Les accès setter/conseiller n’ont
aucun accès aux tarifs ni aux données de rémunération.

Le détail par setter affiche chaque occurrence, conseiller, date Québec, présence, tarif conservé,
date de valorisation et montant actuellement retenu. L’export CSV reprend toutes les pages du
périmètre appliqué avec protections contre les formules de tableur et échec explicite si les
appels sont indisponibles. Il peut être régénéré après correction d’une présence ; ce suivi
n’est pas une clôture de paie et ne déclenche aucun paiement.

Vérifications : droits, tarifs négatifs/décimales/revisions, somme de centimes, absence et annulation,
corrections Oui/Non/Oui, conservation des tarifs anciens, valorisation idempotente/audit atomique,
semaine Québec et changement d’heure, appels acceptés distincts des refus/incertitudes/blocages,
absence de fuite des tarifs via les sorties conseiller. Concurrence de valorisation contrôlée
sur PostgreSQL en CI. Tests frontend de tarifs, période appliquée, détails et export multi-page.

Les lots fonctionnels demandés dans la demande Assurance du 30 octobre sont implémentés.
Restent : revue esthétique finale si demandée, recette métier par les utilisateurs et éventuel
raccordement SMS (aucun service d’envoi SMS n’est intégré à ce parcours).

## Relance conseiller à J+1, 18 h au Québec

Le premier rappel de compte rendu manquant intervient le lendemain de la date du rendez-vous,
à 18 h dans America/Toronto par défaut. L’administration peut modifier l’heure et les minutes
avec révision et motif audité. Le calcul suit les jours locaux et les changements d’heure ; un
ancien rendez-vous de plusieurs jours doit être terminé avant la relance. Les anciens délais
en heures restent acceptés par l’API pour compatibilité mais ne pilotent plus cette échéance.

Une seule relance est prévue par occurrence et destinataire, même après changement de règle.
Le courriel contient le nom du prospect, la date/heure du rendez-vous au Québec et le lien vers
sa fiche autorisée. Le contrôle avant envoi exclut annulation, compte rendu déjà saisi, changement
de destinataire ou reprogrammation. Aucun statut de présence n’est inventé. Les comptes de
recette .invalid ne reçoivent pas de mail. Le seuil d’activation antérieur et la fenêtre de sept
jours évitent une reprise massive d’anciennes relances. Les événements de l’ancienne cadence
n’ont aucune éligibilité avant recalcul du nouveau seuil.

Vérifications : génération avant/à l’échéance, transitions hiver/été, modification administrateur,
permissions, absence de doublon, annulation/compte rendu et flux signé. Relais mail et rendu HTML
échappé vérifiés avec moteur locmem, sans envoi à un conseiller réel ; typage frontend vérifié.
Limites : SMS non intégré pour ce parcours ; rémunération CAD encore à livrer.

## Retour conseiller Oui/Non et suivi d’absence Assurance

Le conseiller répond à « Le prospect a-t-il répondu à la rencontre ? », avec rappel du type
vidéo/téléphone et notes facultatives. Oui donne le statut « Rendez-vous validé » ; Non donne
« Non honoré » et un rappel setter prévu au plus tard sous 24 heures, même si la règle générale
de suivi prévoit un délai supérieur. Une tâche fermée est rouverte et auditée lorsqu’une nouvelle
absence le nécessite ; les tâches et anciennes résolutions ne sont pas effacées de l’historique.
Les corrections restent motivées et versionnées. Une ancienne déclaration de vente est conservée
lorsqu’elle n’est pas modifiée ; aucune réponse commerciale supplémentaire n’est requise.

Le setter reçoit une notification de présence/absence, peut ouvrir le rendez-vous concerné
dans le bon mois de l’agenda et consulter les observations du conseiller. La lecture ne valide
aucune rencontre. Le conseiller consulte les différentes occurrences du même prospect depuis
le panneau de rendez-vous et peut passer de l’une à l’autre avec protection des saisies non
enregistrées. Les libellés Assurance sont aussi cohérents dans les dossiers et exports ; Isolation
conserve ses libellés et règles propres. Le décompte existant reste fondé sur les présences.

Vérifications : notes/vente facultatives, conservation des ventes anciennes, correction auditée,
notification dédupliquée et privée, absence sous 24 h et réouverture, refus avant fin/annulation
ou par un autre rôle, historique scoped, exports et règle générale de suivi. Tests frontend
Oui/Non sans valeur implicite, notes vides, historique et accès au rendez-vous setter.
Limites : une correction de présence ne clôture pas automatiquement un suivi déjà ouvert ;
le setter le termine selon ses permissions. Le nouveau délai de relance à J+1 18 h et le calcul
de rémunération CAD sont les deux lots suivants.

## Fiche, résultats d’appel et navigation Assurance simplifiés

Toutes les ouvertures de fiche setter/administrateur utilisent les quatre rubriques guidées :
coordonnées, appels et rappels, qualification et rendez-vous, historique. Les résultats proposés
sont « Rendez-vous pris », « Répondeur », « Numéro non attribué », « Appel coupé », « Pas
intéressé », « A demandé à être rappelé » et « Autre résultat ». L’ancien résultat « Injoignable »
reste lisible dans l’historique et accepté pour compatibilité API, sans être proposé en saisie.
Répondeur/numéro non attribué/appel coupé enregistrent le résultat avant la fermeture de fiche
et l’avancement de la session d’appels ; aucun formulaire de qualification n’est ouvert.
Le choix rendez-vous ouvre le formulaire combiné. Les tâches de rappel peuvent être créées
avec date et heure sans note obligatoire.

Les anciens formulaires Assurance de réservation, disponibilités et reprogrammation internes
sont retirés de l’interface. L’agenda reste consultatif ; « Nouveau rendez-vous » renvoie à la
fiche prospect. Une reprogrammation passe par le fournisseur puis une nouvelle transmission.
L’annulation du suivi dans Orvia reste disponible avec motif et indication de l’action à faire
aussi dans le fournisseur. Les API internes antérieures restent protégées pour compatibilité.

Le conseiller dispose de deux rubriques principales : « Mes rendez-vous » et « Mes prospects ».
Son lien se règle dans le volet repliable « Mon lien de réservation » de ses rendez-vous.
Les données et connexions existantes ne sont pas effacées.

Vérifications : tests des sept choix et de l’avancement après sauvegarde, rappel sans note,
absence de chargement des disponibilités internes, navigation conseiller, conservation du
parcours de transmission et de l’agenda ; typage et lint. Le retour Oui/Non du conseiller,
la relance J+1 18 h et les rémunérations restent à livrer séparément.

## Réservations externes exclues de la publication calendrier

Les occurrences Assurance enregistrées via un lien externe, comme celles issues de Calendly,
ne sont jamais publiées une seconde fois par le connecteur Google/Microsoft d’Orvia. Le
fournisseur de réservation reste propriétaire de son événement ; seule la fiche de suivi
est conservée dans Orvia. Vérification : passage dans le vrai moteur de synchronisation,
sans appel de publication ni suppression d’un événement du fournisseur externe.

## Transmission combinée Assurance après réservation externe

La fiche guidée setter réunit « Qualification et rendez-vous » : qualification Assurance,
seul champ « Notes utiles pour le conseiller », conseiller associé, ouverture de son lien
dans un nouvel onglet, type vidéo/téléphone, date/heure America/Toronto et confirmation que
la réservation externe est faite. L’unique attribution est présélectionnée ; recherche et
pagination permettent de choisir parmi plusieurs conseillers. « Envoyer le rendez-vous »
enregistre qualification, occurrence, résultat d’appel « Rendez-vous pris » et notification
dans une transaction idempotente. Aucun appel API de réservation/contrôle de disponibilités
externe n’est exécuté par cette transmission ; les conflits déjà connus d’Orvia sont refusés.

Le conseiller voit une notification dans son agenda Orvia, avec accès direct au rendez-vous.
Le type de rencontre et la copie de qualification y sont conservés. La lecture d’une
notification ne renseigne aucun résultat de rencontre. Chaque transmission/reprogrammation
crée une nouvelle occurrence liée au même prospect ; l’historique reste consultable dans
le formulaire. Les anciennes notes complémentaires restent stockées, mais ne sont pas
copiées dans une nouvelle transmission externe. La fiche guidée masque les anciens blocs
statut commercial, notes internes et documents et expose l’historique aussi aux setters.

Vérifications : atomicité et rollback, répétition idempotente, révision/verrou et affectations,
validations du lien/type/heure/confirmation, confidentialité des notifications, conservation
des occurrences ; concurrence PostgreSQL dans la CI. Tests frontend de présélection, envoi
combiné, fuseau Québec, choix multiple et reprise après réponse interrompue ; régressions
qualification, rappels et agenda. Contrôle typage/lint et contrat API mis à jour.

Limites : notification de nouveau rendez-vous **dans Orvia**, pas encore d’e-mail d’annonce ;
le fournisseur externe n’est pas synchronisé. Les anciens composants/API de réservation et
de reprogrammation existent encore pour compatibilité et doivent être retirés des autres
entrées d’interface dans la simplification suivante. La nouvelle relance J+1 18 h, le retour
conseiller simplifié et la rémunération ne sont pas livrés par ce lot.

## Liens externes de réservation des conseillers Assurance

Chaque conseiller peut enregistrer son lien public HTTPS depuis « Mon agenda et disponibilités ».
L’administrateur peut le modifier depuis « Associations → Lien de réservation » ; il est commun
aux associations du même conseiller. Le setter voit uniquement les liens de ses associations
actives et peut les ouvrir dans un nouvel onglet depuis « Mes conseillers ». Les changements
sont versionnés, les conflits refusés et l’action auditée sans copier la requête du fournisseur
dans l’audit. Aucun appel au fournisseur ni connexion Microsoft/Calendly n’est nécessaire pour
enregistrer ou ouvrir ce lien.

Vérifications : droits par rôle, isolation entre conseillers/setters, associations suspendues,
URL HTTPS sans identifiants, suppression du lien, conflits de version et concurrence PostgreSQL
dans la CI. Limite : cette livraison gère les liens ; elle ne constitue pas encore le nouveau
parcours complet de transmission manuelle ni une synchronisation du fournisseur.

### Demande Assurance du 30 octobre — état actuel

Les liens externes, la transmission combinée, la fiche simplifiée, les retours Oui/Non,
la relance J+1 à 18 h et le suivi des rémunérations CAD sont implémentés et décrits en tête
de ce document. Les paragraphes plus anciens conservent le périmètre de chaque livraison
à sa date. La recette utilisateur et l’éventuel raccordement SMS restent distincts.

## Relance douce du conseiller après un rendez-vous Assurance

Un compte rendu manquant déclenche une seule relance au conseiller assigné, une heure après
la **fin** du rendez-vous par défaut. L’e-mail invite à indiquer présence/absence, vente ou
contrat conclu et notes ; son bouton ouvre directement le panneau du rendez-vous, même
dans un mois passé et après une connexion avec plusieurs espaces autorisés.
L’ouverture du lien ne modifie aucune donnée et les permissions habituelles s’appliquent.

Les workers existants génèrent le rappel, le transmettent au portail puis l’envoient via
la file SMTP. L’éligibilité est revérifiée avant l’envoi : compte rendu déjà saisi,
annulation, report du créneau ou changement de conseiller rendent l’ancien rappel caduc.
L’identité persistante empêche une nouvelle relance du même créneau au même conseiller,
y compris après changement de politique ; une reprogrammation constitue un nouveau créneau.
Les adresses de démonstration en `.invalid` sont exclues du relais.

L’activation de la migration démarre aux rendez-vous se terminant après son passage pour
les politiques existantes, sans relancer le stock historique. Les tâches et escalades
administrateur conservent leurs règles ; les escalades ne sont pas activées par cette livraison.
L’administration peut suspendre les relances et ajuster le délai initial. Le champ API
historique `report_interval_hours` reste accepté pour compatibilité, sans répétition des
relances conseiller.

Vérifications : échéance exacte à une heure, absence de doublons, expiration, politique,
flux signé, rôle/adresse destinataire, arrêt avant SMTP, lien et maintien après connexion,
agenda passé et accès refusé ; concurrence des workers dans la CI PostgreSQL.
Commandes opérateur : `generate_assurance_reminders` (service Assurance),
`relay_assurance_mail --stream reminders` et `dispatch_portal_mail` (portail), avec les
settings de chaque service. Limites : traitement à la cadence des workers, puis délai du
fournisseur mail ; rattrapage limité à sept jours après l’échéance et aucune absence déduite
automatiquement. Le test SMTP utilise une boîte mémoire, sans envoi réel à un conseiller.

## Bloc logo aligné sur la barre latérale

Le bloc sombre du logo dépassait la barre latérale resserrée : il gardait l’ancienne largeur de 248 px alors que la colonne est passée à 216 px. Il fait maintenant exactement 216 px et son logo est plus petit (icône 28 px, « Orvia » 21 px). L’en-tête passe de 78 à 64 px de haut (barre latérale et zone de travail suivent), et le tiroir mobile fait aussi 216 px.

Limites : réglage visuel non vérifié à l’écran par moi ; revue esthétique à la revue finale.

## Barre latérale resserrée

La barre latérale du CRM (setters, administrateurs) est plus compacte : colonne de 216 px au lieu de 248 px, entrées de 38 px au lieu de 58 px avec 2 px d’écart au lieu de 9 px, icônes de 19 px au lieu de 26 px, texte de 13,5 px, groupe « Pilotage » resserré (entrées de 34 px), logo du haut légèrement réduit. Toutes les entrées d’un administrateur tiennent ainsi sans défilement sur un écran courant. Aucun changement de contenu ni d’ordre des entrées.

Limites : réglage purement visuel, non vérifié à l’écran par moi (pas de compte de test utilisable dans le navigateur) ; la revue esthétique reste à la revue finale.

## Retrait de la simulation publique pour les essais téléphoniques réels

Le portail monte exclusivement le CRM authentifié. Les liens « Simuler un appel », la page
d’aperçu et son adaptateur en mémoire sont retirés. Un ancien lien `?simulation=appel` est
nettoyé en conservant les autres paramètres et fragments, puis affiche le CRM normal.
La modale de décompte des sessions réelles reste disponible avec ses contrôles et son arrêt.
Vérifications : normalisation des liens, tableaux Assurance/Isolation, navigation, typage,
lint et build ; CI avant fusion. Aucun appel réel déclenché pendant cette livraison.
Les associations téléphoniques et secrets de déploiement sont gérés hors Git.

## Composeur : appel d’un numéro saisi aussi en Isolation

Le composeur d’Isolation fonctionne désormais comme celui d’Assurance : « Appeler ce numéro » retrouve le prospect qui porte ce numéro ou en crée un dans une campagne technique « Appels directs », confié à la personne qui compose, puis ouvre le parcours d’appel habituel. Le prospect créé à la main est marqué appelable (« Appel libre : numéro composé par l’utilisateur ») : c’est un choix assumé, car sinon aucun numéro tapé ne pourrait partir. Refus avec message : numéro de la liste d’exclusion, prospect d’un autre setter, prospect existant en attente d’autorisation d’appel d’un administrateur, numéro non nord-américain. Le champ de saisie a la même présentation dans les deux espaces ; « Trouver la fiche » reste disponible.

Limites : aucun contrôle de consentement ni de vérification de ligne pour un appel libre, seulement les règles d’appel (heures, liste d’exclusion) ; non essayé dans un navigateur ; revue visuelle reportée à la revue finale.

## Composeur : appeler un numéro saisi (Assurance)

Dans « Appels → Composer », le setter ou l’administrateur Assurance compose un numéro au clavier (ou le tape) et clique sur « Appeler ce numéro » au lieu de chercher une fiche. Le CRM retrouve la fiche qui porte ce numéro, quel que soit son format, ou en crée une vide (créée par la personne, tracée dans l’audit), puis ouvre le parcours d’appel habituel : prise en charge de la fiche, confirmation ou décroché automatique, heures autorisées, liste d’exclusion, qualification et historique restent rattachés à un dossier. Si le numéro appartient à la fiche d’un autre setter, l’appel est refusé avec un message ; une fiche créée à la main reste visible de son auteur même quand les lots sont actifs. « Trouver la fiche » reste disponible pour chercher par nom.

Limites : Isolation inchangé (un appel Isolation exige une fiche dont la conformité est validée, donc pas d’appel libre) ; l’appel libre ne vérifie pas de consentement : seules les règles d’appel s’appliquent ; non essayé dans un navigateur ; revue visuelle reportée à la revue finale.

## Décroché automatique du poste (option NEWT, désactivée par défaut)

NEWT (Phonetico) a confirmé par e-mail que le décroché automatique fonctionne dans le logiciel de bureau, après redémarrage du logiciel, et dans l’application mobile. Le CRM sait désormais envoyer le paramètre `_a=Y` avec la commande d’appel : le poste du setter décroche tout seul et le prospect est composé immédiatement, sans geste du setter, y compris dans une session d’appels enchaînés. Le réglage `NEWT_AUTO_ANSWER` (défaut `false`) s’active dans le `.env` du serveur, puis un redéploiement ; il vaut pour Assurance et Isolation. Les garde-fous (heures, liste d’exclusion, 60 secondes entre deux commandes) s’appliquent avant l’envoi.

Limites : non essayé avec un vrai appel ; le format exact de la réponse de NEWT avec `_a=Y` n’est pas confirmé (toute réponse inattendue reste classée « indéterminé », sans relance) ; un setter qui s’éloigne de son poste le laisse décrocher seul : à expliquer aux équipes.

## Simulation interactive de l’interface d’appel Assurance

`/crm?simulation=appel` propose un décompte puis la vraie fiche Assurance et son composant
d’appel, alimentés exclusivement par un adaptateur en mémoire. Aucun callback métier réel,
appel HTTP, appel Phonetico, courriel ou écriture calendrier n’est utilisé. Les coordonnées
sont fictives, le numéro invalide et le mode simulation reste signalé dans la fiche. Le
résultat accepté simule seulement le décrochage du poste et la composition ; aucun audio
ni conversation ne sont reproduits. Résultats, notes, rappels, qualification et réservation
peuvent être essayés en mémoire. Les actions non implémentées sont refusées sans réseau.
Les tableaux Assurance et Isolation proposent le lien vers cet aperçu Assurance.
La fermeture/redémarrage supprime les saisies ; le décompte est arrêté à la sortie.
Vérifications : adaptateur sans réseau, typage, lint, build et CI avant fusion. La recette
visuelle et le véritable parcours opérateur restent distincts.

## Session d’appels — décompte en modale

Le décompte entre deux prospects est affiché dans une modale commune à Assurance et Isolation.
À zéro, le parcours existant ouvre la prochaine fiche et demande l’appel après ses contrôles.
« Appeler maintenant » avance immédiatement ; « Arrêter la session », Échap ou le fond arrêtent
le minuteur et la session. La fermeture ne déclenche jamais un appel. Les minuteurs sont nettoyés
à la sortie et avant un nouveau décompte. Vérifications : tests des deux tableaux, typage, lint
et build ; aucun appel réel effectué.

## Icône du navigateur : rechargement forcé

L’icône Orvia (`/favicon.svg`) est servie correctement, mais les navigateurs avaient mémorisé son absence. Son adresse porte désormais un numéro de version (`?v=2`) dans le CRM et les trois pages publiques, ce qui oblige chaque navigateur à la recharger. À l’avenir, changer l’icône impose d’incrémenter ce numéro. Limite : l’icône reste la version simple actuelle, en attendant le logo définitif.

## Typographie plus compacte pour administrateurs et setters

Les deux rôles reçoivent une taille de texte plus discrète en Assurance et Isolation :
menus à 13 px, titres de page à 25 px (22 px sur petit écran), sous-titres à 17 px,
tableaux/libellés/actions à 11,5 px et champs à 12 px sur ordinateur. Les indicateurs
volumineux sont réduits sans supprimer leur adaptation à la largeur des cartes. Les champs
tactiles restent à 16 px pour éviter le zoom de saisie sur mobile. Les surfaces de clic et
les icônes restent inchangées. Conseillers, closers, client, connexion et présentation ne
reçoivent pas cette classe de rôle. Vérifications : typage, lint, formatage, tests de
navigation et build ; validation visuelle par le client restant à effectuer.

## Favicon Orvia sur le portail et les pages publiques

Le symbole Orvia existant est servi à `/favicon.svg` et déclaré dans le portail CRM,
la présentation, la confidentialité et les conditions. Le même symbole est utilisé dans
les onglets du navigateur. Validation : SVG et liens contrôlés, build et CI avant fusion.
Le navigateur peut conserver temporairement son ancienne icône en cache.

## Sélection d’espace — continuité avec la connexion Orvia

Après la connexion, les comptes disposant de plusieurs espaces accèdent à une page dédiée,
sans la navigation métier vide. Elle reprend le fond crème, le vert olive et le lilas de la
connexion : cartes Assurance et Isolation, rôle par espace, compte connecté et déconnexion.
Seuls les accès transmis par la session sont proposés. Les boutons restent accessibles au
clavier, le contenu s’adapte au mobile et les mouvements respectent la préférence de réduction
des animations. Le cas sans accès affiche une explication. L’ouverture automatique d’un seul
espace et la reprise du dernier espace au rechargement sont conservées.

Validation : typage Vue, lint, formatage, build et contrôles CI avant fusion. La vérification
visuelle dans un navigateur reste à effectuer ; aucune modification des droits métier.
Le test PostgreSQL de double soumission téléphonique définit explicitement sa configuration
de recette, pour ne plus dépendre de l’heure réelle à Montréal ; les restrictions de production
et leurs tests dédiés sont inchangés.
Les identifiants des comptes créés à la demande restent hors de Git dans un fichier privé.

## Dimensionnement pour environ 20 setters et entretien automatique

Serveur visé : 8 vCPU, 24 Go de RAM. Le portail, Assurance et Isolation passent à 4 processus de 2 tâches chacun (au lieu de 2 ou 3 processus d’une tâche), pour qu’un appel qui attend l’opérateur ne bloque pas les autres écrans ; chaque processus se relance après environ 1 000 demandes, ce qui libère la mémoire sans intervention. En production, tous les services redémarrent seuls (incident ou redémarrage du serveur), les journaux Docker sont limités (3 fichiers de 10 Mo) et Redis est plafonné à 1 Go sans éviction. Le script `scripts/maintenance.sh`, lancé après chaque déploiement vérifié, conserve les 5 dernières sauvegardes de `.backups` (elles s’accumulaient sans limite) et retire les images et caches Docker inutilisés depuis 7 jours. La limite de connexions passe de 10 à 30 par minute et par adresse : un bureau de 20 personnes partage une adresse et se connecte à la même heure. Le script `scripts/load_test_setters.py` simule des setters connectés (lecture seule, aucun appel) et affiche médianes, p95 et erreurs ; essayé en local avec 5 setters.

Limites : aucune mesure n’a été faite sur le serveur réel ni avec 20 setters ; le premier déploiement recrée tous les conteneurs (interruption de quelques minutes) ; les appels restent espacés de 60 secondes par setter côté portail ; la limite de connexions plus haute affaiblit un peu la protection contre le devinage de mots de passe, compensée par des mots de passe de 12 caractères minimum.

## L’administrateur s’attribue un lot et lance sa propre session d’appels (Assurance et Isolation)

Dans « Attribuer des lots » (Assurance) et « Lot de la semaine » (Isolation), l’administrateur apparaît dans la liste des destinataires, marqué « administrateur » côté Assurance : il peut se donner un nombre de prospects, comme à un setter. Le bouton « Lancer une session d’appels » est maintenant proposé à l’administrateur : la session parcourt uniquement les prospects de son propre lot (nouveaux filtres `mine=true` côté Assurance et `owner=me` côté Isolation), avec le même compte à rebours arrêtable ; s’il n’a pas de lot, un message lui indique de s’en attribuer un. L’administrateur continue de voir tous les prospects de l’équipe ; ses appels passent par les mêmes garde-fous (heures, liste d’exclusion) que ceux des setters.

Limites : la preuve du portail pour un lot accepte setter ou administrateur actif de l’espace ; le test d’appel réel reste à faire ; revue visuelle reportée à la revue finale.

## Retrait de l’onglet Opportunités (Assurance)

L’onglet « Opportunités » de l’administrateur Assurance disparaît : c’était un second tableau des mêmes fiches par statut commercial, déjà présent dans « Prospects » (tableau par statut, avec import, lots et appels). Le menu de l’administrateur devient Accueil, Prospects, Rendez-vous, Tâches ; les réglages du pipeline (étapes) restent dans « Paramètres métier ». Aucune donnée n’est supprimée.

## Calendly — notifications signées, annulations, reports et rapprochement

Le conseiller active la synchronisation depuis ses agendas connectés après le consentement et
le choix de sa page. Orvia crée une souscription propre à son utilisateur, sans gérer une équipe
Calendly. La clé serveur `CALENDLY_WEBHOOK_SIGNING_KEY` est nécessaire. Sans activation, aucune
nouvelle réservation n’est envoyée ; le contrôle préalable évite les fausses demandes en attente.
Un timeout d’activation est rapproché par lecture avant tout nouvel essai de création.

Les notifications `invitee.created`/`invitee.canceled` sont authentifiées sur leurs octets exacts,
limitées en taille, dédupliquées et mises en file durable sans stocker questions/notes/courriels
reçus. Le worker `portal-calendly` vérifie l’état canonique chez Calendly, suit les chaînes de
reports et livre des versions signées au service Assurance. Les doublons et livraisons anciennes
ne créent pas de rendez-vous supplémentaire et ne remettent pas un ancien créneau. Le snapshot
de qualification, les affectations et le dossier sont conservés ; les changements externes sont
attribués au système Calendly dans l’audit, sans les faire passer pour une action du setter.

Une réponse de création perdue est récupérable par l’identifiant opaque du webhook, après contrôle
du compte, de la page, du destinataire et du créneau. Un rapprochement périodique des références
connues couvre aussi les notifications manquées. La commande de récupération contrôlée documentée
dans `docs/CALENDLY.md` permet le cas où réponse et webhook sont tous deux perdus, sans créer de
rendez-vous externe. Les erreurs sont reprises puis signalées. Les liens de report/annulation
Calendly sont disponibles sur les rendez-vous pour les rôles autorisés.

Un report externe créant un conflit est reflété et signalé ; les comptes rendus déjà enregistrés
ne sont jamais écrasés automatiquement : le changement est signalé pour examen. Déconnecter le
compte arrête le suivi mais conserve les rendez-vous/historiques. Les événements personnels non
liés à une demande Orvia ne sont pas associés par supposition à un prospect. Les pages d’équipe
et les formulaires Calendly exigeant des champs additionnels non fournis ne sont pas couverts.

Vérifications : signatures invalides/expirées, réception dupliquée, intention perdue,
rattachement incorrect refusé, chaîne de reports et annulation tardive, livraison rejouée,
conflit externe et compte rendu préservé ; reprise Vue après timeout/fermeture de fiche ;
concurrence PostgreSQL et contrôles CI avant fusion. Les tests fournisseur sont simulés :
identifiants, consentement, activation et réservation réelle de recette restent à effectuer.

## Lots Assurance : tous les setters du portail proposés

Correctif de la première livraison des lots Assurance : le panneau « Attribuer des lots » n’affichait ni setter ni champ de nombre tant qu’aucun conseiller n’était associé à un setter. Il liste maintenant tous les setters Assurance actifs depuis le portail, avec le nombre de prospects en cours de chacun, et le formulaire (setter, nombre de prospects — les premiers, par défaut 100 —, provenance) est toujours visible. Le setter est attesté par une nouvelle preuve signée du portail (lot-proof), comme pour Isolation, au lieu de dépendre d’une association avec un conseiller.

Vérifié sur le CRM local : attribution des deux fiches de démonstration au setter de recette, le cloisonnement s’active ensuite. Limite : revue visuelle reportée à la revue finale.



## Calendly — réservation depuis la fiche Assurance, heure de Montréal

Le setter ou administrateur choisit Calendly dans la réservation du prospect, puis une attribution
active, une date au Québec et un créneau proposé par le compte personnel du conseiller. Montréal
(`America/Toronto`) est imposé pour ce parcours, avec conversion des instants et tests des passages
été/hiver, dont les deux occurrences de l’heure répétée en automne. Bail de fiche, révision de
qualification, attribution et conflits internes sont contrôlés avant envoi. La durée vient de la
page personnelle choisie par le conseiller. Nom, courriel et identifiant opaque sont transmis à
Calendly ; la qualification reste partagée dans Orvia, via le snapshot du rendez-vous confirmé.

Une confirmation canonique Calendly crée un rendez-vous dans les parcours existants. Les demandes
incertaines persistent sans compter comme rendez-vous, bloquent le créneau et se retrouvent depuis
la fiche ; aucun renvoi automatique d’écriture après timeout. Google/Microsoft ne republient pas
ces événements. Annulations/reprogrammations Orvia bloquées pour ce fournisseur en attendant le
lot webhooks, afin d’éviter la divergence. Les anciennes connexions doivent être réautorisées avec
les nouveaux scopes. Identifiants/consentement et forfait compatible restent nécessaires.

Tests de bail/droits/qualification/idempotence, attente, conflit, timeout et refus fournisseur,
RPC interne signé, conversion Montréal et non-régression services/Vue. Les contrôles CI précèdent
la fusion. Tests externes simulés ; aucun rendez-vous réel créé, recette fournisseur en attente.
La synchronisation créations/annulations/reports et le rapprochement automatique restent le lot
suivant, demandé dans la même tâche.

## Garde-fous d’appel : heures autorisées et liste d’exclusion (Assurance et Isolation)

Le portail refuse désormais, avant toute commande à l’opérateur, un appel placé hors des heures autorisées ou vers un numéro de la liste d’exclusion. Les heures par défaut sont 9 h 30–21 h 30 en semaine et 10 h–18 h le week-end, heure de Montréal ; elles sont réglables, désactivables et le fuseau est modifiable. L’administrateur gère les deux dans Accès → « Règles d’appel » : réglage des heures avec l’état du moment, ajout de numéros en lot (collés, un par ligne ou séparés par des virgules, normalisés comme les numéros composés), recherche et retrait. Le message de refus est affiché au setter (y compris en session d’appels, qui n’envoie rien), le refus est tracé dans l’audit sans enregistrer le numéro, et aucune commande ni ligne d’historique n’est créée.

Comportement à connaître : le contrôle des heures est actif dès le déploiement ; pour un test hors horaires, l’administrateur le désactive dans « Règles d’appel ». Limites : l’heure est celle d’un seul fuseau, pas celle du prospect ; l’exclusion porte sur le numéro composé exact, sans importer de liste officielle ; la liste est partagée par les deux espaces ; revue visuelle reportée à la revue finale.


## Session d’appels enchaînés avec compte à rebours (Isolation)

Sur la page Prospects Isolation, le setter lance une « session d’appels » : le premier prospect de son tableau (avec un numéro, hors « Non intéressé ») s’ouvre en parcours d’appel et la commande d’appel part d’elle-même, sans confirmation, une fois les contrôles habituels passés (appels activés, poste associé, conformité). Après son échange, le setter clique sur « Terminer · prospect suivant » : un compte à rebours de 10 secondes s’affiche avec « Appeler maintenant » et « Arrêter la session ». À zéro, le prospect suivant est ouvert et appelé ; à la fin de la liste, la session s’arrête avec un message. Même mécanique que la session Assurance.

Limites : le décompte démarre à la fermeture de la fiche, pas à la détection de fin d’appel ; sans décroché automatique NEWT, le setter décroche son poste à chaque appel ; pas de contrôle serveur des plages horaires ni des listes d’exclusion ; un prospect dont l’appel est bloqué est simplement affiché comme tel puis le setter passe au suivant ; test d’appel réel à faire ; revue visuelle reportée à la revue finale.

## Lot de la semaine aux setters (Isolation)

Sur la page Prospects Isolation, l’administrateur ouvre « Lot de la semaine », choisit un setter et un nombre de prospects (1 à 1000) : les prochains prospects non attribués, ni en rendez-vous ni refusés, lui sont donnés. Le panneau indique la semaine en cours, les prospects non attribués, le nombre en cours par setter avec la date de son lot, et « Reprendre » rend à l’équipe les prospects que le setter n’a pas encore travaillés (statut « À contacter »). L’attribution se fait à la main, chaque semaine ; elle est rejouable sans doublon, tracée dans l’audit, et le setter est attesté par le portail. Un setter Isolation ne voyait déjà que ses prospects : rien ne change pour lui.

Limites : la répartition existante par sélection (25 prospects) est conservée ; pas d’attribution automatique chaque semaine ; les prospects dont la conformité d’appel n’est pas validée peuvent faire partie d’un lot (l’appel reste bloqué pour eux) ; la session d’appels enchaînés Isolation est la fonctionnalité suivante ; revue visuelle reportée à la revue finale.

## Session d’appels enchaînés avec compte à rebours (Assurance)

Sur la page Prospects, le setter lance une « session d’appels » : le premier prospect de son tableau (avec un numéro) s’ouvre en parcours d’appel et la commande d’appel part d’elle-même, sans étape de confirmation, une fois les contrôles habituels passés (appels activés, poste associé). Le setter qualifie le prospect, réserve éventuellement un rendez-vous, puis clique sur « Terminer · prospect suivant » : un compte à rebours de 10 secondes s’affiche avec « Appeler maintenant » et « Arrêter la session ». À zéro, le prospect suivant est ouvert et appelé ; à la fin de la liste, la session s’arrête avec un message.

Limites : le décompte démarre à la fermeture de la fiche, pas à la détection de fin d’appel (le journal NEWT arrive après coup) ; sans décroché automatique NEWT (option payante non activée), le setter doit décrocher son poste à chaque appel ; aucune plage horaire ni liste d’exclusion n’est encore contrôlée côté serveur ; le test avec de vrais appels reste à faire avec le poste de recette ; revue visuelle reportée à la revue finale.

## Attribution de lots de prospects aux setters (Assurance)

Sur la page Prospects, l’administrateur Assurance ouvre « Attribuer des lots », choisit un setter, un nombre de prospects (1 à 1000) et éventuellement un import d’origine : les prochains prospects non attribués et non traités lui sont donnés. Il voit le nombre de prospects en cours par setter et peut « Reprendre » les prospects non travaillés (ceux qui ne sont pas verrouillés). Chaque opération est rejouable sans doublon et tracée dans l’audit. Changement de comportement : tant qu’aucun lot n’a été attribué, les setters partagent la liste comme avant ; dès le premier lot, chaque setter ne voit que les prospects de son lot, et l’administrateur voit tout. Les setters proposés sont ceux qui ont un conseiller associé actif.

Limites : l’équivalent côté Isolation existe déjà (répartition par sélection de 25 prospects maximum) et n’est pas modifié ; l’appel automatique avec compte à rebours est la fonctionnalité suivante ; revue visuelle reportée à la revue finale.


## Calendly — connexion personnelle et page préférée du conseiller Assurance

Premier parcours livré : OAuth par conseiller, profil, pages personnelles actives, choix persistant
d’une page préférée, ouverture chez Calendly, actualisation et déconnexion locale. Accessible dans
les agendas connectés et Mon compte. Un compte par conseiller, indépendant de l’abonnement central
et de Google/Microsoft ; aucune place Calendly créée ni souscription déclenchée. Configuration
serveur `CALENDLY_CLIENT_ID`/`CALENDLY_CLIENT_SECRET`, callback `/crm/oauth/calendly`, scopes de
lecture seulement. Sans identifiants le bouton est désactivé. Procédure : [CALENDLY.md](CALENDLY.md).

Jetons, profil et pages chiffrés ; OAuth PKCE/session/état à usage unique et révisions ; rotation
des jetons sérialisée et persistée même si la découverte suivante échoue ; échec ambigu du
renouvellement traité par reconnexion. Audits sans contenu externe ni secret. Protection des liens
et endpoints, pagination bornée, seuls les types personnels solo proposés. Déconnexion accessible
au propriétaire même après retrait du rôle, sans toucher aux comptes des autres ni à Google.
Politique publique complétée pour le traitement Calendly facultatif.

Vérifications : tests backend de droits, chiffrement, OAuth refusé/expiré/rejoué/autre session,
retour obsolète après déconnexion, choix hors compte, rotation et perte de rôle ; concurrence
PostgreSQL incluse dans la CI ; parcours Vue de choix/actualisation et fournisseur non configuré,
non-régression du parcours agenda existant, typage et build. Aucun compte Calendly réel connecté
ni réservation effectuée ; recette OAuth réelle en attente des identifiants et du consentement
du conseiller. Le navigateur local étant désactivé, aucune recette visuelle revendiquée.

**Limites et suite** : ce lot ne réserve pas dans Orvia, ne transmet pas de prospect, ne synchronise
pas les réservations/annulations/reports, n’ajoute aucun événement ou décompte CRM. Le partage aux
setters selon leurs associations, la réservation compatible avec le forfait du conseiller et les
webhooks restent à livrer. Ne pas présenter ce connecteur comme un module de réservation terminé.

## Renommage visible AMX / CallVerify en Orvia

Les textes visibles passent à « Orvia » : page de connexion, logo et titre de l’onglet, messages de session et de mot de passe, notifications de tâches, libellés des événements d’agenda, expéditeur par défaut des e-mails, application d’authentification (TOTP) et documentation de déploiement. Limites volontaires : les pages Confidentialité et Conditions gardent AMX comme exploitant légal ; les noms techniques (classes CSS, clés de stockage, dépôt, bases, clé de propriété des événements Google « AMXSyncKey ») sont inchangés pour ne pas casser la production ni les événements déjà synchronisés.


## Vitrine Orvia CRM — présentation commerciale Assurance

La page publique `/presentation/` devient une vitrine centrée sur le cœur métier Assurance : fiches prospects, qualification, résultats d’appels, rappels, rendez-vous, relais setter/conseiller/administrateur et suivi de présence/conclusion. Aucune mention commerciale de l’Isolation. Le rythme et les codes graphiques de la référence Patch sont adaptés dans un HTML/CSS original : bleu électrique quadrillé, grands titres condensés, accents violet/orange, visuels géométriques originaux, parcours numéroté, aperçu explicitement illustratif, agendas, offres, FAQ et contact final. Aucun contenu, témoignage, logo client, chiffre de performance ou police propriétaire de Patch repris.

Les trois formules « Essentiel », « Équipe » et « Sur mesure » sont indicatives, sur devis, avec périmètre et conditions à convenir. Les actions ouvrent un courriel prérempli au contact confirmé ; aucun paiement, abonnement ou réservation automatique. Les fonctionnalités spécifiques ou intégrations sur mesure sont présentées comme à évaluer. Les dépendances de téléphonie et le fonctionnement de Google sont explicités ; Microsoft/Calendly ne sont pas annoncés comme disponibles.

Polices libres Archivo et Barlow Condensed livrées localement avec licences OFL. Feuille de style propre à la présentation ; les deux pages juridiques et la vérification Search Console restent inchangées. Navigation mobile et FAQ natives, skip-link, un h1, sections nommées, focus visible et réduction du mouvement. Le petit script local ferme le menu mobile et ajoute des animations d’apparition ; tout le contenu, la navigation et les contacts restent utilisables sans JavaScript. Aucun traceur, cookie, formulaire de collecte ni chargement tiers ajouté. Cette refonte remplace la description antérieure de la présentation comme une page sans script ; les pages juridiques restent sans script.

Validation : formatage explicite des actifs publics, syntaxe JavaScript, liens/ancres/sections et fichiers référencés, SVG, présence des licences et du HTML dans le build Vite, absence d’Isolation dans la présentation. Le navigateur est désactivé dans les réglages Work : aucune comparaison visuelle au pixel près, recette mobile visuelle ni audit/certification RGAA/WCAG revendiqué. Les styles adaptatifs sont fournis mais leur rendu doit encore être revu visuellement. Les contrôles GitHub et les contenus HTTPS sont vérifiés avant clôture de livraison. Aucun appel, consentement externe, e-mail envoyé ni événement créé.

Suite : revue visuelle de la présentation par l’utilisateur, adaptation des offres et tarifs ; puis reprise du premier consentement Google du conseiller. Cette présentation ne constitue pas une validation juridique, une approbation Google ni un module de vente/facturation.

## Vérification du domaine pour Google Search Console

Ajout du fichier de vérification Google à la racine publique (/google6195fcacccb8a875.html), servi tel quel par Nginx sans session, afin de prouver la propriété de orvia-crm.com avant la validation de l’écran de consentement OAuth. Le fichier ne contient aucun secret. Limite : la validation elle-même se fait dans Search Console après déploiement.

## Connexion des agendas — présentation et logos des fournisseurs

L’onglet conseiller « Mes agendas connectés » présente Google Calendar et Microsoft Outlook dans deux cartes distinctes avec leurs logos officiels, conservés localement dans le build. Le composant partagé reprend cette présentation dans les autres accès personnels aux agendas. Le bandeau et les trois étapes expliquent connexion, horaires puis activation volontaire de la publication. L’état de chaque fournisseur provient toujours de l’API : non connecté, connecté ou connexion non activée (« À venir »). Un compte déjà connecté doit être déconnecté avant de choisir un autre fournisseur ; les commandes de retrait des événements et de récupération restent accessibles.

Les outils de consultation des périodes occupées, publication, pause, synchronisation manuelle et historique sont conservés. Le retrait des événements, la récupération par mot de passe/confirmation et les limites de confidentialité restent regroupés dans des détails dépliables. Les boutons désactivés ne présentent plus d’explication technique OAuth ; aucune activation Microsoft/Calendly ni changement d’autorisations ou d’API dans ce lot. La mise en page passe en une colonne sur petit écran, possède des états de chargement/erreur et respecte la réduction des animations.

Validation : typage Vue, ESLint sur les composants modifiés, trois tests du parcours agenda (horaires, conflit de révision, fournisseur non configuré et conversion des dates avec fuseau), build Vite et contrôle visuel du parcours conseiller dans la recette locale (connexion, ouverture des deux onglets, logos et fournisseurs non configurés). Les contrôles CI précèdent la fusion. Aucun consentement Google réel, écriture calendrier, appel ou e-mail déclenché ; les états connectés et la publication réelle restent à recetter avec le propriétaire du compte. Les logos sont documentés dans `frontend/src/assets/calendar/README.md`.

Suite : le conseiller autorise son compte Google en production ; vérifier ses créneaux occupés, puis la publication sur un rendez-vous de test explicitement choisi. Microsoft et Calendly restent en attente à la demande de l’utilisateur.

## Import de contacts visible pour l’administrateur Assurance

Sur la page Prospects, l’administrateur voit désormais un bouton « Importer des contacts » en haut à droite : il ouvre directement l’écran d’import (CSV ou Excel) sans passer par « Liste et imports ». Quand le tableau est vide, un message l’invite à importer une liste avec le même bouton. Les setters et conseillers ne voient pas ce bouton. Limite : aucun changement du format d’import ni des règles de dédoublonnage ; revue esthétique reportée à la revue finale.

## Pages publiques Orvia CRM pour l’identité OAuth

Correctif de permissions après la première recette HTTPS : le checkout de production en umask restrictif produit des fichiers publics en 600, conservés par Vite, qui répondent 403 pour Nginx. L’image web normalise uniquement son répertoire d’assets compilés en dossiers 755/fichiers 644 ; aucun fichier privé ni secret n’est concerné. La correction est vérifiée sur les trois pages et la feuille de style, puis intégrée au build pour résister aux prochains déploiements.

Trois pages publiques sont servies sans session : `/presentation/` (fonctionnalités et accès CRM), `/confidentialite/` et `/conditions/`. Les informations confirmées sont AMX, Bénin et l’adresse de contact assistance/confidentialité choisie par l’utilisateur. Les pages sont du HTML statique avec une feuille de style locale, une navigation commune, liens croisés et raccourci vers `/crm`, sans script, suivi ni requête à l’API. Le build les copie dans ses fichiers publics ; le fallback existant de Nginx sert leurs index. La racine/connexion et les callbacks OAuth ne sont pas modifiés.

La politique décrit comptes/dossiers, données de calendrier lues/utilisées/conservées/partagées, permissions Google, publication facultative d’événements neutres, jetons chiffrés, arrêt de publication, retrait/déconnexion et révocation Google, demandes de suppression et autres droits, cookies nécessaires, fournisseurs Contabo/Brevo et traitement hors Bénin. Elle précise l’utilisation limitée des données Google et leurs exclusions publicitaires/vente/entraînement général. Aucun renseignement d’immatriculation, adresse postale, durée fixe de conservation ou déclaration réglementaire non confirmé n’est inventé. Les conditions décrivent comptes autorisés, responsabilités de saisie, usages, agendas et disponibilité sans garantie absolue.

Validation : format des fichiers publics, contrôle des liens internes et de l’absence de script, identité/contact, compilation Vite et présence des trois documents/feuille de style dans le build. Les contrôles GitHub précèdent la fusion ; la recette de production vérifiera chaque contenu HTTPS sans authentification après CD. Aucun consentement, appel, e-mail ni événement externe créé. Aucune donnée privée ni secret ajouté.

Limites : ces pages ne constituent ni une validation juridique exhaustive, ni une approbation Google, ni une publication automatique de l’application OAuth. Les durées opérationnelles de rétention restent à préciser par AMX. Aucun logo raster ajouté. `docs/GOOGLE_PUBLIC_PAGES.md` fournit les champs à recopier dans Branding et distingue ces liens de l’URI de retour OAuth.

Suite : vérifier les pages publiques après CD, renseigner les liens dans Google Auth Platform, vérifier le domaine dans Search Console, puis terminer le premier consentement et les étapes Google nécessaires à la publication.


## Google Calendar configuré en production — consentement propriétaire attendu

Le client OAuth Web Google créé par l’utilisateur est configuré dans le `.env` privé du VPS. L’ID et le vrai secret client ont été saisis localement puis transmis par SSH vérifié après autorisation explicite de l’utilisateur. Une première saisie avait confondu ID et secret ; cette valeur a été retirée, puis remplacée après contrôle qu’ils sont distincts. La configuration précédente est sauvegardée hors Git ; la clé de chiffrement calendrier existante reste inchangée. Aucun secret, fichier OAuth ni jeton n’est ajouté au dépôt. Les services ont été rechargés avec la configuration Compose valide.

Validation serveur : paramètres Google chargés, redirection exacte `https://orvia-crm.com/crm/oauth/google`, URL d’autorisation vers Google avec PKCE S256 et accès hors ligne, absence du secret dans cette URL et page de retour HTTPS à 200. Aucun compte Google interrogé par cette recette ; aucun consentement réel, échange de code, lecture des périodes occupées ni publication d’événement encore validé. Zéro agenda connecté à ce stade. Cette livraison est une configuration serveur, pas une intégration fournisseur entièrement recettée.

Le parcours existant permet au conseiller Assurance et au client Isolation de connecter leur propre agenda principal. Les administrateurs et setters ne consentent pas à leur place. Chaque propriétaire doit être autorisé dans l’audience du client OAuth ; en mode Google Test, ajouter ses comptes aux utilisateurs tests. La publication automatique des rendez-vous demande ensuite une activation explicite du propriétaire. Aucun rappel, e-mail, appel ou événement externe n’a été créé par ce lot. Microsoft reste non configuré et Calendly est reporté.

Suite : effectuer le premier consentement Google depuis le compte propriétaire, vérifier la connexion et les périodes occupées, puis activer et recetter la publication sur un rendez-vous de test autorisé. Préparer ensuite Microsoft et la publication/validation OAuth Google pour l’accès hors mode test.

## Accueil — section « Alertes et notifications » refondue

Les deux panneaux repliables de l’accueil Assurance (« Alertes et notifications » pour l’administrateur, « Rappels et notifications » pour le setter) deviennent une seule section toujours visible, avec des cartes à chiffres.

- **Échéances des mandats et contrats** (administrateur) : trois tuiles — date de fin dépassée, dans les 30 jours, sans date de fin. Les deux premières sont cliquables, et se colorent quand elles sont non nulles.
- **Notifications de suivi** (administrateur et setter) : tuiles « liées à un suivi ouvert » et « non lues », puis « Voir les notifications » (filtres, marquer comme lue, pagination, inchangés) et « Ouvrir les tâches de suivi ».
- **Rappels automatiques** (administrateur seulement) : compteur d’escalades administratives actives et réglage de la cadence des rappels, avec le même formulaire et les mêmes règles qu’avant.
- Le bloc **« Rappels actifs »** et ses boutons (liste des rappels, tâches de suivi, rendez-vous et comptes rendus) sont retirés pour tous les rôles : les notifications de suivi couvrent les mêmes événements. Le réglage des rappels n’est pas perdu : il reste dans la carte des administrateurs.
- Mise en page adaptée : deux colonnes sur ordinateur, une colonne sur téléphone, sans débordement.

Validation : typage, ESLint, Prettier, 119 tests frontend et build ; contrôle dans le CRM local en administrateur (trois cartes, réglage des rappels et liste des notifications qui s’ouvrent et se ferment), en setter (une seule carte) et en vue téléphone 375 px (une colonne, aucun débordement).

Limites : aucun test automatisé dédié à ces trois composants (vérifiés dans le navigateur). Les chiffres étaient à zéro dans la base locale : le rendu avec des données réelles (listes de notifications, tuiles colorées) reste à voir en production.

## E-mails — nouveau format avec bandeau et mise en page mobile

Les e-mails du portail adoptent un format à bandeau : logo en haut à droite, titre en majuscules sur fond bleu, « Bonjour Prénom, », informations en liste à puces, bouton arrondi et pied de page en deux colonnes. Le modèle s’adapte aux téléphones : sous 480 px, le bouton occupe toute la largeur, les marges se resserrent et le pied de page s’empile. Le prénom est déduit de l’identifiant (« camille.exemple » devient « Camille Exemple ») ; une adresse e-mail n’est jamais affichée. Les appelants (invitation, mot de passe oublié, rappels Assurance) passent simplement l’identifiant, et `layout()` reste compatible avec l’existant.

Validation : deux tests du modèle (prénom et échappement, règles responsives) ; suites portail (246) et Assurance (347) ; Ruff ; galerie bureau et mobile contrôlée dans le navigateur : trois e-mails en deux tailles, sans débordement horizontal à 360 px, bouton en pleine largeur uniquement sur mobile.

Limites : rendu vérifié dans un navigateur, pas dans chaque messagerie (Outlook de bureau applique ses propres règles ; le bouton y reste lisible mais sans coins arrondis). Pas de logo image ni de mode sombre. Le texte brut de chaque e-mail est inchangé.

## E-mails transactionnels Orvia CRM — HTML et texte

Les nouvelles invitations aux espaces Assurance/Isolation, réinitialisations de mot de passe et notifications de suivi Assurance (rappels, signalements, escalades) utilisent une présentation commune Orvia CRM : bandeau bleu nuit, titre explicite, bouton bleu, encadré d’information et lien de secours copiable. Le HTML autonome utilise des tableaux et styles en ligne, sans police distante, image externe ni pixel de suivi. Les valeurs dynamiques sont échappées et les liens d’action utilisent les URL existantes du CRM. Les objets et versions texte sont harmonisés avec Orvia CRM ; les détails de dossiers ne sont pas ajoutés aux notifications de suivi.

Le HTML est conservé dans la charge utile chiffrée de la file d’envoi avec le texte, le destinataire et les garde-fous existants, puis envoyé en multipart texte/HTML. Les messages en attente issus de l’ancienne version, sans clé HTML dans leur charge utile, restent envoyables en texte seul. Les liens à usage unique, vérifications d’éligibilité, expirations, reprises SMTP, audits et effacement terminal restent en place ; aucune migration de schéma. Les messages déjà en attente ne sont pas réécrits. Les rappels concernés sont les notifications existantes destinées aux utilisateurs autorisés, pas de nouveaux rappels de rendez-vous adressés aux prospects ni d’e-mails Isolation ajoutés.

Validation : 244 tests du portail réussis localement (11 scénarios PostgreSQL ignorés sur SQLite), dont quatre nouveaux tests de rendu sécurisé, liens identiques et échappement HTML, refus d’URL dangereuses, chiffrement/envoi multipart/effacement et compatibilité des anciennes charges utiles. Les parcours invitation, récupération et suivi existants vérifient maintenant aussi leur HTML. Après ces ajouts d’assertions, 45 tests e-mail ciblés réussis (3 scénarios PostgreSQL ignorés localement), Ruff et génération de la galerie synthétique. La CI exécute aussi les parcours PostgreSQL. `python scripts/preview_crm_emails.py CHEMIN.html` génère une galerie locale bureau/mobile avec liens non utilisables et sans SMTP.

Point de production relevé pendant ce lot : le CD de la livraison documentaire précédente (40045103279) a appliqué le commit et terminé ses migrations, puis échoué au contrôle HTTPS /crm à 404. Les quatre DNS autoritaires LWS publient à nouveau un AAAA vers l’ancien hébergement ; le VPS ciblé avec certificat valide et le domaine en IPv4 répondent 200. La résolution normale privilégie l’ancien serveur en IPv6. La correction DNS est demandée à l’utilisateur avant de déclarer le prochain CD validé.

Limites : aperçu HTML généré, pas de validation visuelle exhaustive dans Gmail/Outlook ni en mode sombre. Les styles en ligne et tableaux facilitent la compatibilité sans la garantir dans tous les clients. Aucun e-mail réel supplémentaire envoyé par ce lot ; la réception en boîte et les rendus natifs restent à vérifier avec l’utilisateur. Le transport et l’expéditeur Brevo restent ceux configurés sur le VPS. Aucun nouveau type d’événement métier ni connecteur ajouté.

Suite : valider les aperçus avec l’utilisateur et relever les retouches précises, puis vérifier les parcours transactionnels autorisés en messagerie réelle.


## CD activé et premier déploiement GitHub validé

La variable de dépôt `CD_ENABLED` est à true après autorisation explicite de l’utilisateur. La validation CI de main a été relancée, puis le workflow Deploy CRM production a réellement exécuté le déploiement du commit validé via le compte SSH dédié et la clé hôte vérifiée. Exécution GitHub `40044574801` réussie : sauvegarde préalable des trois bases, fichiers et configuration privée, mise à jour du clone, construction, migrations et contrôles HTTPS par DNS normal. Le marqueur de déploiement n’est écrit qu’après les réponses attendues. L’environnement production reste limité à main et les secrets restent hors Git.

Validation après ce premier CD : recette authentifiée HTTPS du portail (connexion, session, rôle administrateur des deux espaces), lecture des listes Assurance et Isolation de production vides, déconnexion effective. Aucun appel, réservation, e-mail supplémentaire ou jeu de démonstration créé par cette recette. Le CD est désormais opérationnel pour les futures fusions de main dont les contrôles réussissent ; ce lot ne promet ni absence d’interruption pendant les migrations ni rollback automatique.

Limites conservées : sauvegardes privées locales au VPS, sans copie hors serveur ni recette de restauration complète ; vérifications HTTP et parcours d’accès restreints, pas recette métier exhaustive. La réception du précédent test Brevo reste à confirmer par l’utilisateur. Les connecteurs d’appels, Twilio et agendas ne sont pas activés par le CD.

Suite : travailler avec l’utilisateur la présentation des e-mails transactionnels du CRM, puis vérifier les gabarits et les parcours concernés.


## Transport Brevo de production configuré et test SMTP accepté

Après autorisation de l’IP du VPS dans Brevo par l’utilisateur, l’authentification SMTP réussit sur le port 587 avec STARTTLS et validation du certificat. Le refus précédent était identifié par le code 525 (IP non autorisée), distinct du refus 535 d’identifiants. Le transport du portail et celui d’Isolation sont configurés dans le `.env` privé du VPS, avec l’expéditeur validé indiqué par l’utilisateur et le nom Orvia CRM. La configuration précédente a été sauvegardée hors Git avant modification ; Compose valide la configuration et les services ont été relancés. Aucune clé SMTP ni adresse de destinataire n’est ajoutée au dépôt.

Validation : authentification SMTP depuis le VPS, envoi d’un seul message de test explicitement autorisé via `django.core.mail.send_mail` du portail (un message accepté par le relais), connexion SMTP Isolation sans envoi supplémentaire, quinze services en cours d’exécution et page CRM en HTTPS à 200 via le DNS normal du VPS. Le secret est utilisé sans affichage et reste dans des fichiers privés exclus de Git. L’utilisateur doit encore constater la réception : l’acceptation SMTP ne prouve pas la livraison en boîte ni le classement hors spam.

Limites : test du transport, pas recette exhaustive des invitations, réinitialisations et rappels planifiés. L’expéditeur utilise l’adresse Gmail choisie par l’utilisateur ; l’authentification d’un domaine d’expédition propre et la délivrabilité restent à valider dans Brevo. Aucun autre message métier, appel ou jeu de démonstration ajouté. CD toujours désactivé à cette étape ; les sauvegardes hors serveur et la restauration réelle restent à mettre en place.

Suite : confirmer la réception du test, puis activer et valider le workflow CD sur un commit main contrôlé. Vérifier ensuite les parcours transactionnels e-mail avec les destinataires autorisés.


## Première installation HTTPS et administrateur de production

Le domaine racine pointe vers le VPS sur les serveurs DNS LWS ; l’ancien AAAA a disparu de la zone autoritaire et du résolveur Cloudflare. La première installation réelle a été exécutée avec la configuration privée existante : images reconstruites, trois bases PostgreSQL initialisées et migrées, services CRM démarrés et certificat HTTPS valide obtenu pour `orvia-crm.com`. Un premier administrateur dispose des deux espaces ; son mot de passe aléatoire reste dans des fichiers privés sur le serveur et sur le PC de l’utilisateur, jamais dans Git ni les journaux. Aucune donnée de démonstration n’a été transférée.

Recette HTTPS ciblant explicitement l’IPv4 du VPS, sans désactiver la validation du certificat : page CRM et CSRF à 200, connexion par mot de passe et session, accès signés administrateur aux listes Assurance et Isolation vides, déconnexion et refus de la session terminée. Les API sans authentification répondent 401/403 ; une route interne du portail est inaccessible (404) ; HTTP redirige vers HTTPS (308). Une sauvegarde locale initiale des trois bases et des fichiers a été créée, avec contrôle des catalogues `pg_restore --list` et de l’archive ; cela ne constitue pas encore un test de restauration ni une sauvegarde hors serveur.

La sauvegarde via SSH a révélé qu’un processus Docker attaché à stdin pouvait consommer la suite du script CD transmis par SSH et laisser une sortie 0 sans déploiement ni contrôle final. `deploy-release.sh` fournit désormais `/dev/null` aux exports, à l’archivage et au script de déploiement ; la validation des dumps conserve son entrée fichier. Le nouveau test transmet réellement le script sur stdin, avec enfants qui consomment l’entrée : échec reproduit avant correction, puis suite complète de neuf tests réussie après correction. Ruff et les contrôles GitHub complètent cette validation ; aucune modification des règles métier.

Limites : certains résolveurs du PC et du VPS répondent encore avec l’ancienne IPv6 LWS en cache malgré la suppression autoritaire, ce qui peut afficher une page LWS/404. Les tests ci-dessus valident le VPS et son certificat, pas une propagation terminée partout. Le CD reste à false jusqu’à validation des contrôles HTTPS sans ciblage d’IP et recette du workflow complet après correction. L’expéditeur et le transport Brevo restent à configurer ; invitations, récupération de mot de passe et rappels par e-mail ne sont pas déclarés opérationnels. Appels NEWT, lookup Twilio et agendas externes restent désactivés/non configurés. Les contrôles Django signalent encore des avertissements d’en-têtes/HTTPS gérés par Caddy et d’absence de middleware CSRF sur l’API Assurance à jetons ; ils ne constituent pas une recette de sécurité exhaustive. Aucune revue visuelle navigateur effectuée.

Suite : configurer l’expéditeur Brevo, constater l’expiration des caches DNS, puis activer et tester le CD sur un commit main validé. Restent aussi la copie des sauvegardes hors serveur, leur rétention et une restauration réelle sur une cible distincte.


## Domaine de production choisi — DNS encore chez LWS

L’utilisateur a choisi `orvia-crm.com`. Le clone propre du VPS a été synchronisé avec main ; la configuration privée de production a été générée sur le serveur pour ce domaine, avec de nouvelles clés internes et mots de passe de bases aléatoires, sans affichage ni transfert vers Git. Le fichier `.env` est vérifié en mode 600. La configuration Compose de production est valide ; DEBUG, les appels NEWT et la vérification Twilio restent désactivés. Aucune clé déjà en place n’a été régénérée.

Le DNS observé pointe encore vers l’hébergement LWS, en IPv4 et IPv6. L’utilisateur doit remplacer le A du domaine racine par l’IPv4 du VPS et supprimer l’ancien AAAA du domaine racine, sans modifier les serveurs DNS ni les entrées de messagerie. La gestion reste chez LWS ; aucun accès au compte LWS ni modification DNS n’a été effectué par l’agent.

Validation : génération du fichier privé puis contrôle de son domaine, de ses permissions et des indicateurs de fournisseurs ; `docker compose ... config -q` réussi. Aucun service applicatif démarré, certificat obtenu, compte administrateur créé, invitation envoyée ou appel passé. Aucun secret ajouté au dépôt. La configuration SMTP reste à compléter et vérifier ; les identifiants Twilio concernent la vérification Isolation et ne sont pas requis pour préparer l’installation du CRM.

Suite : constater le pointage DNS vers le VPS, renseigner la messagerie, terminer la première installation et la recette HTTPS avant d’activer le CD, toujours à false.


## Secrets CD de production configurés — activation toujours suspendue

Après autorisation explicite de l’utilisateur, la clé SSH du compte de déploiement dédié et la clé hôte vérifiée ont été enregistrées respectivement dans les secrets `CD_SSH_KEY` et `CD_KNOWN_HOSTS` de l’environnement GitHub `production`. La clé privée est transmise directement à la commande de gestion des secrets, sans affichage ni ajout aux fichiers suivis. Les secrets ne figurent pas dans le dépôt public. Cette étape lève le blocage de transfert mentionné dans le lot précédent.

Validation : présence des deux noms de secrets contrôlée sans lecture de leur contenu ; environnement toujours limité à la branche main ; variable de dépôt `CD_ENABLED` vérifiée à `false`. Aucun workflow de déploiement lancé ni service applicatif démarré par ce lot. La connexion par cette clé au compte de déploiement avait été vérifiée pendant la préparation du VPS ; aucune exécution GitHub vers le VPS n’est encore déclarée réussie.

Restent à faire : domaine/DNS, paramètres SMTP, configuration privée définitive, première installation et migrations, administrateur de production, recette HTTPS des parcours authentifiés, sauvegardes hors serveur et restauration. Le CD sera activé et testé après cette recette initiale, pas simplement à la présence des secrets.

Suite : finaliser l’installation dès réception du domaine et des paramètres de messagerie.


## Préparation réelle du VPS Ubuntu — publication en attente

Le VPS a été inspecté par SSH après connexion initiale de l’utilisateur et autorisation d’une clé dédiée : Ubuntu 24.04.5 LTS, architecture amd64, environ 24 Go de RAM et 290 Go de disque. Ubuntu était déjà installé ; aucune réinstallation ni remise à zéro du serveur n’a été réalisée. Docker Engine 29.9.2 et le plugin Compose 5.6.1 ont été installés depuis le dépôt APT officiel Docker. Docker démarre avec le système. Le compte de déploiement `amx-deploy`, avec une clé distincte de l’accès administrateur, appartient au groupe Docker ; le clone de main est placé dans `/opt/amx-crm`. Le pare-feu UFW autorise SSH, HTTP et HTTPS, en IPv4 et IPv6. Les connexions par clé administrateur et déploiement ont été vérifiées avec contrôle strict de la clé hôte déjà approuvée par l’utilisateur.

L’environnement GitHub `production` est limité à la branche main, et les variables de dépôt de connexion sont préparées ; `CD_ENABLED=false` reste explicite. Les secrets SSH ne sont pas enregistrés dans GitHub : le contrôle d’approbation automatique a refusé ce transfert vers les secrets du dépôt public en attendant une autorisation explicite de l’utilisateur. Les clés privées et journaux de préparation restent dans le répertoire local ignoré par Git. Aucun mot de passe du VPS n’a été collecté dans le chat ou publié.

Validation sur le VPS : Docker actif et utilisable par le compte de déploiement, clone propre, construction des images backend et frontend (avec typage Vue et build Vite), téléchargement des images PostgreSQL, Redis et Caddy. Aucun conteneur applicatif lancé ; seuls SSH et les services DNS locaux écoutent à ce stade. Aucun `.env` de production ni base métier initialisée ; aucune donnée de démonstration transférée. La documentation de première installation utilise maintenant le dépôt APT officiel et ne propose plus le script de commodité Docker en production.

Limites : l’utilisateur n’a pas encore de domaine. La préparation du serveur ne constitue pas une production fonctionnelle. Restent à faire : domaine et DNS, génération et conservation de la configuration privée, paramètres SMTP, première installation avec migrations, administrateur de production, recette HTTPS authentifiée, sauvegardes hors serveur et restauration, autorisation/configuration des secrets GitHub puis activation et recette du CD. Aucun appel ni envoi métier effectué.

Suite : enregistrer la clé dédiée dans les secrets de l’environnement GitHub production après accord explicite, puis finaliser l’installation dès réception du domaine et des paramètres de messagerie.


## Pipeline CD préparée — activation serveur en attente

Le workflow « Deploy CRM production » attend la réussite du workflow de validation sur un push de main du dépôt d’origine. Le commit validé doit encore être la tête de main, vérifiée côté GitHub puis côté serveur. Les PR et branches ne déclenchent pas ce déploiement. Les secrets sont limités à l’environnement production ; clé SSH et known_hosts vérifiés sont requis, sans collecte de clé hôte automatique ni désactivation de sa vérification. Les déploiements sont sérialisés et ne s’interrompent pas à chaque nouveau commit.

Le script serveur verrouille l’installation, refuse les modifications Git suivies et les installations non initialisées, sauvegarde les trois bases PostgreSQL, les fichiers et le .env, puis change de commit et réutilise deploy.sh. Les services sont attendus au démarrage. Le succès n’est enregistré qu’après réponses attendues sur le HTTPS public du frontend et des trois API. Un échec avant validation ne laisse pas de marqueur de succès ; une reprise du même commit reste possible. Aucun rollback de base automatique. Les archives privées sont exclues du build Docker et de Git. deploy/CD.md décrit les paramètres, la première installation, les limites et la restauration à préparer.

Validation : huit tests Bash avec Git/Docker/HTTPS simulés (ordre sauvegarde/checkout/déploiement, échec de sauvegarde, migration et disponibilité, commit dépassé, fichiers modifiés, verrou, arguments invalides, première installation absente, reprise et idempotence), syntaxe Bash, Ruff, format et actionlint officiel v1.7.12 (archive vérifiée par SHA-256). Aucun contact SSH, changement ou déploiement effectué sur le VPS ; aucun secret serveur saisi ou publié. Le mail d’achat indique Ubuntu et l’utilisateur root ; la version d’Ubuntu, l’accès par clé et le domaine HTTPS restent à configurer.

Statut : code de la pipeline livré, CD désactivé par défaut (variable de dépôt CD_ENABLED absente ou false), environnement/secrets et recette serveur non réalisés. Limites : construction sur VPS et interruption possible, sauvegardes locales d’une application active sans instantané atomique entre services ; copie hors serveur, chiffrement, rétention et restauration périodique à mettre en place. Les contrôles HTTP ne constituent pas une recette métier authentifiée. Ce lot ne déclare pas la production déployée.

Suite : obtenir un domaine, vérifier le VPS et son empreinte SSH, initialiser l’installation, configurer les secrets GitHub puis valider le premier déploiement avant activation du CD.


## Rendez-vous précis depuis les dossiers clients

L’onglet Rendez-vous des dossiers administrateur Assurance et Isolation propose « Voir le rendez-vous » sur chaque ligne. Le panneau latéral charge l’identifiant exact du rendez-vous/visite via les composants métier existants, sans repasser par la liste des créneaux à venir du prospect. Les rendez-vous passés et annulés restent donc directement consultables, avec qualification transmise, compte rendu et historique disponibles selon le module. Les actions existantes conservent leurs permissions et contrôles serveur. « Ouvrir la fiche » et « Appels CRM » restent accessibles séparément.

La fermeture est bloquée pendant une opération et demande confirmation si des champs ont été modifiés depuis le dernier chargement/enregistrement ; une fermeture refusée conserve le panneau. Une fermeture confirmée recharge les compteurs et la liste du dossier avec leurs filtres. Aucune nouvelle API, règle de présence, vente, quota ni action téléphonique ajoutée. Les résultats conseiller/closer restent soumis à leurs permissions, sans élargissement à l’administrateur.

Validation : suite frontend complète (119 tests), dont deux nouveaux scénarios Assurance/Isolation : rendez-vous passé annulé, identifiant précis distinct de la fiche, rôle administrateur, fermeture pendant opération et conservation des saisies si confirmation refusée ; typage, lint, format et contrôles GitHub. Recette visuelle après modification non réalisée : accès navigateur local désactivé dans Work. Cette livraison ne constitue pas une revue esthétique exhaustive de l’administration.

Suite : préparer le déploiement continu après réception des paramètres du serveur et du domaine ; ne pas activer de déploiement réel sans cible configurée et vérifiée. Le fournisseur téléphonique reste désactivé dans la recette.


## Navigation des dossiers clients — repères administrateur

L’ouverture d’un dossier replace le titre du client dans la zone visible et lui donne le focus clavier, avec une marge sous l’en-tête fixe. Le retour « Tous les dossiers » restaure la dernière recherche effectivement chargée et la page du répertoire ; un brouillon de recherche non soumis ne remplace pas ce repère. Le titre est également remis en vue au retour. Les compteurs « Résultats des rendez-vous » et « Étapes commerciales des prospects » ont des groupes et libellés distincts ; le filtre actif est signalé visuellement et par aria-pressed. Aucun statut métier, quota, périmètre ni export modifié.

Validation : tests de navigation/recherche/page, défilement et focus au titre, état du filtre actif ; suite frontend complète, typage, lint et format. Le parcours Assurance a été observé dans la démonstration sur écran étroit et bureau avant correction : le défaut de position conservée masquait le titre. Cette correction ne constitue pas une refonte exhaustive des écrans administrateur.

Suite : poursuivre la recette des fiches et des rendez-vous administrateur, puis traiter les écarts visuels précis relevés avec l’utilisateur.


## Exports des dossiers clients — CSV et Excel

Dans Dossiers clients, les administrateurs Assurance et Isolation peuvent télécharger soit les résultats de l’onglet courant (prospects, rendez-vous, résultats d’appel, tâches), soit la synthèse métier générale du dossier. L’export de liste reprend la dernière recherche et le statut effectivement chargés et porte sur toutes les pages, pas uniquement les 25 lignes affichées. La synthèse reste indépendante de ces filtres. Le format CSV utilise un séparateur point-virgule et un BOM UTF-8 ; le classeur Excel contient des cellules textuelles pour les valeurs susceptibles d’être interprétées comme des formules. Les appels répétés pendant un téléchargement sont bloqués ; les fichiers portent l’espace, le client et la section dans leur nom.

Les listes et exports partagent les mêmes requêtes et sérialiseurs de périmètre, avec les mêmes comptes rendus et auteurs. Les dates des fichiers sont en UTC ISO 8601 avec décalage explicite ; le fuseau du rendez-vous est conservé. Les présences et ventes déclarées du compte rendu restent consultables même après annulation ; les indicateurs, eux, excluent ces annulations du décompte des présences/ventes. Aucun compte rendu manquant n’est transformé en absence. Chaque export réussi ajoute un audit (administrateur, client, section, format et nombre de lignes), sans téléphone, note ou recherche en métadonnées. Au-delà de 50 000 lignes CSV ou 20 000 lignes Excel, le fichier est refusé explicitement, jamais tronqué.

Limites affichées : export des listes métier et de leurs indicateurs, sans pièces jointes binaires, qualification complète, historique technique NEWT, objectif administratif ni quota restant (ces derniers proviennent du portail). Les auteurs non nommés dans les listes restent identifiés par leur compte numérique. Les résultats d’appel sont des déclarations, pas des conversations connectées. L’historique complet des fiches peut précéder une réaffectation ; les prospects de plusieurs dossiers ne constituent pas des populations disjointes. Le périmètre et cette règle sont rappelés dans les fichiers. Aucun nouveau connecteur, appel, message ou réservation ajouté.

Validation : 21 tests backend ciblés, dont 8 nouveaux tests d’export ; 116 tests frontend, dont 3 nouveaux contrôles des filtres appliqués, du nom du fichier et du verrouillage de téléchargement ; typage Vue, lint, format et build. Recette sur la base PostgreSQL synthétique : CSV complets de 250 prospects Assurance et 1 250 prospects Isolation, synthèses Excel de 16 et 14 indicateurs relues avec openpyxl. Seules quatre entrées d’audit d’export ont été ajoutées aux données de recette. Aucun changement de schéma. Les autres exports de prospects conservent leur nom et leurs filtres par défaut. Contrôle visuel navigateur non réalisé (accès local désactivé dans Work).

À suivre : revue des parcours administrateur et validation des interfaces avec l’utilisateur. Les autres écarts métier/production restent recensés plus bas.


## Statistiques — tableau de bord (indicateurs, tendances, anneau et histogramme)

Les pages Statistiques Assurance et Isolation adoptent une présentation de tableau de bord :

- **En-tête** : « Bonjour, … » avec le périmètre affiché.
- **Indicateurs** : quatre indicateurs en cartes, chacun avec sa tendance par rapport à la période précédente de même durée (badge vert ou rouge, inversé quand une hausse est défavorable, comme les comptes rendus manquants) et une courbe quotidienne.
- **Graphiques** : un anneau « Issue des rendez-vous » et un histogramme « Volume des rendez-vous » regroupable par jour, semaine ou mois. Une infobulle donne le détail au survol ou au clavier.
- **Détail par setter ou closer** : présenté dans une carte.

Contenu par espace :

- **Assurance** : rendez-vous, effectués, taux effectué (écart en points) et comptes rendus manquants. L’anneau répartit effectués, absences, autres non effectués, sans compte rendu, à venir et annulés.
- **Isolation** : rendez-vous réservés, tenus, ventes conclues et taux de conclusion. L’anneau répartit les ventes conclues, les tenus sans vente ou à vente non renseignée, les non tenus, les résultats manquants, les rendez-vous à venir et les annulés. L’histogramme montre réservés, tenus et ventes.

Les filtres, exports, comparaisons et la méthode sont conservés.

Les API de statistiques renvoient en plus, hors export, `daily` (une ligne par jour, complétée par des zéros ; UTC en Assurance, fuseau choisi en Isolation) et `previous` (totaux de la période précédente de même durée, avec le même périmètre de rôle). Les exports CSV et Excel sont inchangés. La mise en page s’adapte à la largeur réellement disponible : quatre, deux ou une colonne, sans débordement sur téléphone.

Validation :

- Backend : un test Assurance et un test Isolation (série quotidienne, période précédente, périmètre setter ou client).
- Frontend : test des tendances (hausse, stabilité, points, sens inversé), de l’histogramme et de la courbe.
- Les harnais existants affichent désormais les vrais composants.
- Suites Assurance (335), Isolation (254) et frontend (108) complètes, typage, ESLint, Prettier, Ruff et build.
- Démo `admin.demo` : Assurance et Isolation contrôlés sur ordinateur et en vue téléphone.

Limites :

- **Démo** : les services de démo, lancés sans rechargement par une autre session, ne renvoyaient pas encore la série quotidienne. Les tendances et l’histogramme n’y apparaîtront qu’après redémarrage ; sans série, l’histogramme affiche un message.
- **Période précédente** : les rendez-vous qui y sont « à venir » ou « sans compte rendu » sont évalués à la date du jour.
- **Contenu non repris de la maquette** : pas de colonne de messages.
## Connexion sans choix de profil et invitation en français clair

L’écran de connexion demande directement l’identifiant et le mot de passe. Une personne qui n’a qu’un espace entre directement dans cet espace : c’est le cas d’un conseiller, qui arrive sur son agenda Assurance. Une personne qui a plusieurs espaces arrive sur « Mes espaces », qui ne présente que les espaces autorisés. L’erreur « Votre compte n’a pas accès à ce profil » disparaît donc. L’e-mail d’invitation affiche l’espace et le rôle en français, par exemple « l’espace Assurance en tant que Conseiller », et précise que l’espace s’ouvrira directement.

Validation : test frontend de la connexion (identifiants seuls, mot de passe effacé après envoi) ; test backend du libellé de l’invitation ; suites portail (231) et frontend complètes, typage, ESLint, Prettier et Ruff ; contrôle visuel de l’écran de connexion.

Limites : à la reconnexion, une personne qui a plusieurs espaces choisit son espace dans « Mes espaces ». Le dernier espace utilisé n’est rouvert automatiquement que lors de la reprise d’une session existante.
## Préparation du déploiement

Le dépôt contient désormais de quoi mettre le CRM en ligne sur un serveur Linux avec Docker :

- `deploy/env.production.template` : la configuration complète, commentée en français.
- `scripts/generate_production_env.py` : crée le `.env` du serveur à partir du domaine, avec des clés et mots de passe aléatoires (clés Fernet valides). Il refuse de remplacer un fichier existant et n’affiche jamais les valeurs.
- `scripts/deploy.sh` : vérifie la configuration, construit, migre les trois bases, lance `check --deploy` puis démarre ; il est réutilisé tel quel pour les mises à jour.
- `scripts/create_admin.sh` : crée le premier administrateur des deux espaces, avec un mot de passe saisi de façon masquée.
- Nouveau service `portal-call-journal` (profil `newt-journal`) : il rapproche les durées NEWT et ne démarre que si `NEWT_CDR_HISTORY_ENABLED=true`.
- `.dockerignore` exclut aussi `.claude`, toutes les bases SQLite et les variantes de `.env`.
- `.gitattributes` garde des fins de ligne Linux pour les scripts shell.
- `deploy/README.md` : guide pas à pas en français (prérequis, DNS, déploiement, premier administrateur, mises à jour, sauvegardes, dépannage).

Validation : génération testée (aucun marqueur restant, 12 secrets distincts, clés Fernet valides, refus d’écrasement et de domaine invalide) ; `docker compose config` valide avec la configuration générée, avec et sans le profil `newt-journal` ; syntaxe bash des scripts ; Ruff.

Limites : non exécuté de bout en bout, faute de Docker démarré sur le poste de développement ; la première mise en ligne sur le serveur fera office de recette. Le serveur, le domaine et le compte SMTP restent à fournir. Les sauvegardes automatiques restent à planifier sur le serveur.
## Sécurité avant la mise en production

Un audit ciblé a été mené : contrôles Django `check --deploy` des trois services en mode production, failles connues des dépendances avec pip-audit, recherche de motifs à risque (routes publiques, SQL brut, HTML non échappé, exécution de commandes, secrets en dur).

Corrections :

- **Dépendances** : `cryptography` passe de 46.0.7 à 50.0.0 (sept avis de sécurité) et `certifi` de 2026.7.22 à 2026.10.19. pip-audit ne signale plus aucune faille.
- **Limites de connexion derrière Caddy** : le portail et l’API Isolation ne retiennent plus que l’adresse ajoutée par le proxy (`NUM_PROXIES=1` quand `TRUST_PROXY=true`). Un en-tête `X-Forwarded-For` falsifié ne permet plus de contourner la limite de tentatives.
- **Caddy** : les routes internes entre services (`/api/portal/internal/`, `/api/assurance/internal/`) répondent 404 depuis Internet ; elles restaient de toute façon protégées par des preuves signées. Ajout de l’en-tête HSTS et suppression de l’en-tête `Server`.

Points vérifiés sans correction nécessaire : cookies de session `Secure`, `HttpOnly` et `SameSite=Strict` ; protection CSRF du portail (Assurance n’utilise pas de cookie) ; limite de tentatives sur la connexion et la récupération de mot de passe ; webhook Twilio vérifié par signature ; aucun SQL construit à partir de données utilisateur ; aucun HTML non échappé dans l’interface ; aucun secret en dur.

Validation : suites portail (231), Assurance (334) et Isolation (253) complètes avec les nouvelles versions ; `pip check` ; pip-audit sans faille ; contrôle de l’adresse retenue avec et sans en-tête falsifié ; Ruff.

Limites : le Caddyfile n’a pas pu être validé par Caddy lui-même (Docker indisponible sur le poste). Audit ciblé, qui ne remplace pas un test d’intrusion. Les points relevés par `check --deploy` restants sont couverts par Caddy (redirection HTTPS, X-Frame-Options, HSTS).
## Tests d’intrusion (environnement local)

Une série de tests d’intrusion a été menée sur l’environnement local (127.0.0.1), avec des comptes et des données fictives, pour vérifier les contrôles d’accès avant la mise en production. Aucune faille n’a été trouvée ; aucun correctif n’a été nécessaire.

Scénarios vérifiés, tous bloqués comme attendu :

- **Accès sans authentification** : les API métier et d’administration répondent 403.
- **Élévation de privilèges** : un setter ne peut pas créer d’accès ni se faire passer pour administrateur ; un conseiller n’atteint pas les écrans d’administration.
- **Accès horizontal** : un setter ne voit et n’ouvre que ses prospects (fiche d’un autre : 404) ; un conseiller ne voit que ses contacts attribués. L’isolement est appliqué côté serveur, pas seulement masqué à l’écran.
- **Jetons d’espace** : un jeton Isolation réutilisé sur Assurance, tronqué ou falsifié est refusé (401). Le rôle est fixé par le serveur, non modifiable par le client.
- **CSRF** : toute écriture sans jeton CSRF (connexion, création d’accès) est refusée (403).
- **Force brute** : la connexion est limitée (429 au-delà du quota).
- **Énumération de comptes** : un compte inexistant et un bon compte avec mauvais mot de passe renvoient le même message « Identifiants incorrects ».
- **Injection** : les tentatives SQL dans la recherche ne renvoient aucun résultat ; un paramètre d’état invalide est rejeté (400).
- **Routes internes entre services** : elles exigent une preuve signée (403 sans elle) et sont en plus masquées par Caddy en production (voir lot sécurité).
- **En-têtes** : `X-Content-Type-Options: nosniff` présent sur les réponses.

Limites : tests ciblés sur les contrôles d’accès et les abus courants, menés en local. Ils ne remplacent pas un test d’intrusion professionnel sur l’environnement de production réel, recommandé une fois le CRM en ligne avec de vraies données.
## Dossiers clients — administration Assurance et Isolation

Nouvelle entrée « Dossiers clients » réservée aux administrateurs de chaque espace. Les comptes conseillers Assurance et le client Isolation existant sont présentés sous forme de dossiers recherchables, paginés par 12, sans créer de nouveaux clients. Les comptes inactifs encore présents dans l’annuaire restent consultables. Chaque dossier ouvre une vue regroupant les prospects confiés (fiches distinctes, historique d’attribution inclus), les rendez-vous de ce client, les résultats d’appel déclarés et les tâches/rappels des fiches, avec recherche et pagination par 25. Les fiches traitées restent consultables.

Compteurs sur le dossier entier, indépendants des filtres de la liste : prospects et statuts commerciaux configurés, rendez-vous attribués dont annulations, états métier mutuellement exclusifs, ventes explicitement conclues lors d’un rendez-vous tenu, tâches ouvertes et en retard. Les comptes rendus manquants ne deviennent pas des absences. L’objectif Assurance reste diminué uniquement par les rendez-vous tenus non annulés, toutes périodes confondues ; une correction de résultat se reflète au prochain chargement. Les états commerciaux restent distincts des preuves de présence/vente. Une panne de statistiques affiche une indisponibilité, pas des zéros inventés.

Le suivi affiche le setter, l’auteur réel de la réservation et du compte rendu, ou un identifiant stable si le nom historique n’est plus résoluble. Les résultats d’appel et tâches indiquent leur auteur/responsable et les notes. Depuis une ligne, l’administrateur ouvre la fiche latérale existante (qualification, notes, pièces, rendez-vous et journaux selon les commandes du module) ; en Isolation, l’accès aux visites/C2 est conservé. Une action « Appels CRM » consulte les commandes téléphoniques de cette fiche, tous agents de l’espace, avec compte, poste, état et durée rapprochée disponible. Elle ne lance aucun appel et ne consulte pas NEWT.

Périmètre explicite : les appels et tâches reprennent l’historique complet des fiches, y compris avant une réaffectation ; ils ne prouvent donc pas une commande de ce client à cette date. Les rendez-vous sont limités à ce client. Un prospect partagé historiquement peut figurer dans plusieurs dossiers : ne pas additionner ces totaux comme une population unique de l’espace. Le total « résultats d’appel » compte les déclarations, pas les conversations réellement connectées. « Poste joint » signifie que la composition a pu commencer. Les appels passés hors CRM ne sont pas inclus. L’historique technique reste consultable par fiche, pas de total téléphonique global par client ni de nouvel export client livré dans ce lot. L’unicité du client Isolation existante reste inchangée ; aucun mécanisme multi-client n’a été ajouté.

Validation locale : 27 tests backend ciblés (2 contrôles de concurrence PostgreSQL ignorés sur SQLite), dont 7 nouveaux tests de dossiers/permissions/pagination/historique ; 113 tests frontend, dont 3 nouveaux tests de navigation, décompte, panne et espace Isolation ; typage, lint, format et build. Recette API en lecture seule sur la base PostgreSQL synthétique de 10 000 prospects : 5 dossiers Assurance, 1 dossier Isolation ; dossier Assurance de 250 prospects et dossier Isolation de 1 250 prospects, appels déclarés et suivis paginés, cohérence des totaux vérifiée. Aucun appel, fournisseur, message, réservation ou donnée de recette déclenché/modifié. Aucun changement de schéma. Recette graphique navigateur non réalisée : contrôle local désactivé dans Work.

Export du dossier et des indicateurs livré dans le lot décrit ci-dessus ; revue visuelle utilisateur des pages administrateur à poursuivre. Les autres écarts métier/production recensés plus bas restent ouverts.


## Prospection active et traçabilité du travail

Dans les tableaux Assurance et Isolation, les fiches avec un rendez-vous planifié ou un refus sortent de la prospection active par défaut. Assurance utilise le dernier résultat d’appel déclaré (RDV pris / Pas intéressé) et les rendez-vous planifiés ; Isolation utilise le statut Non intéressé et les visites planifiées. L’option « Afficher aussi les fiches traitées » les retrouve dans le même périmètre d’accès, avec un badge explicite. Les filtres, la pagination et les exports utilisent la même sélection côté serveur. Aucune fiche, note, attribution, résultat ou rendez-vous n’est supprimé, et le statut commercial personnalisé n’est pas écrasé. Les API historiques sans paramètre queue conservent leur comportement. Le filtre de prospection Assurance est interne aux setters et administrateurs : il ne révèle pas les résultats d’appels internes aux conseillers. Un nouveau résultat explicite peut réouvrir un refus ; une réservation annulée ne suffit plus à bloquer la file, sauf si un résultat RDV pris reste le dernier résultat déclaré en Assurance.

L’historique Assurance indique l’identifiant exact de l’auteur de chaque interaction pour l’administrateur uniquement ; un onglet Historique est accessible dans la fiche latérale, avec accès au journal des modifications (auteur, date et détails avant/après disponibles). Les noms des comptes sont résolus par le portail dans l’espace autorisé, y compris pour les accès suspendus encore conservés. La même résolution rend les auteurs Isolation lisibles. Si un compte ne peut plus être résolu, son identifiant reste affiché. Les dates, détails, résultats et journaux existants sont conservés. La recherche de noms est bornée et interdite aux non-administrateurs.

Validation : 338 tests Assurance (26 ignorés sur SQLite), 36 tests Isolation ciblés (6 ignorés), 238 tests portail (11 ignorés), 110 tests frontend. Tests de retrait de la file active, réapparition explicite, accès direct conservé, export filtré, périmètres conseiller/setter/admin et historique sans fuite d’identité aux autres rôles ; recherche des auteurs avec contrôle d’espace et comportement en échec ; typage, lint, formatage et build. Aucun appel ou fournisseur interrogé, aucune réservation réelle. Recette visuelle non effectuée (navigateur local désactivé). GitHub Actions reste indisponible à cause du paiement/plafond du compte ; validation locale, avec les contrôles PostgreSQL ignorés sur SQLite explicitement signalés.


## Appels sortants pour les administrateurs

Les administrateurs actifs peuvent préparer et confirmer leur propre appel dans Assurance et Isolation : icône de téléphone de l’en-tête, boutons sur les prospects, action de la fiche et onglet Composer dans Appels. Leur historique d’équipe reste accessible. Ils doivent disposer de leur propre poste NEWT, configurable dans l’association des postes (qui accepte désormais setters et administrateurs). Aucun poste d’un setter n’est utilisé implicitement. Les règles de modification d’un poste partagé entre espaces exigent les droits administrateur dans chaque espace concerné. Le diagnostic de poste accepte aussi les postes des administrateurs.

Le serveur transmet le rôle effectif au service métier pour la vérification finale, sans déguiser l’administrateur en setter. Assurance conserve un verrou de fiche personnel et la révision ; Isolation permet l’appel d’un prospect du périmètre administratif sans réattribution, tout en conservant autorisation, exclusions, numéro utilisable et révision. Les autres rôles restent refusés. Confirmation explicite, activation serveur, preuve liée à l’acteur, déduplication, délai entre commandes, audit et vérification du résultat restent inchangés. Les identifiants NEWT ne sont ni ajoutés ni exposés.

Validation : 236 tests portail (11 ignorés sur SQLite), 6 tests de preuve Assurance, 7 de preuve Isolation, 108 tests frontend sur le lot isolé ; rôle réel de la vérification, poste propre ou absent, accès révoqué, droits multi-espaces, non-vol du verrou, conservation du setter assigné et exclusion tardive. Typage, ESLint, Ruff, Prettier, build. Aucun appel réel ni lecture réelle du fournisseur. Pas de recette navigateur (accès local désactivé). GitHub Actions ne démarre pas ses jobs (paiement/plafond du compte) ; les validations locales sont conservées dans la PR. Les appels effectifs nécessitent toujours les secrets et l’activation NEWT ; la démo reste sans appel réel.


## Mes conseillers — contraste et rythme visuel

Correction des surcharges du thème global qui aplatissaient les cartes (coins de 7 px, marges imposées, suppression des ombres) et réintroduisaient des bordures dans la recherche. La page setter possède désormais ses règles contextualisées : bandeau compact bleu/lavande, cartes arrondies avec accents bleu/menthe/abricot, textes plus contrastés et boutons visibles. L’état sans quota précise toujours l’absence d’objectif. Les cartes remontent dans la page sans déplacer les boutons sous une grande zone vide. Animation discrète au survol, désactivée avec la préférence de mouvement réduit. Données, permissions et parcours conservés.

Validation : tests existants associations/navigation/filtre, typage, lint, formatage et build. Recette visuelle navigateur non effectuée (accès local désactivé dans Work) ; correction guidée par la capture utilisateur et la cascade CSS identifiée. Aucun appel ni réservation déclenché.


## Mes conseillers — disposition annuaire selon référence

La présentation setter reprend la référence fournie : fond gris bleuté, bandeau de recherche intégré, filtres nom/association, compteur des résultats, grille de trois cartes sur grand écran (deux puis une sur petit écran), identité par initiales et boutons bleus arrondis. Les quotas, états et rendez-vous tenus proviennent des données existantes. Aucun portrait, tarif, avis ou indicateur de disponibilité horaire fictif. Le bouton « Préparer un rendez-vous » ouvre les prospects : la réservation reste effectuée depuis une fiche et le conseiller doit y être sélectionné. Les associations suspendues ne proposent pas cette action. Administration conservée.

Validation : tests associations et navigation/filtre setter, typage, ESLint, Prettier, build, contrôles GitHub. Aucun appel ni rendez-vous déclenché. Contrôle visuel navigateur non effectué : accès au navigateur local désactivé dans Work.


## Mes conseillers — présentation setter

La liste setter Assurance utilise des cartes sans photo, avec nom, association active/suspendue et objectif du conseiller : quota restant, rendez-vous tenus et progression. Les objectifs non définis, en chargement ou indisponibles sont distingués. Le total compte les associations accessibles ; recherche et pagination restent côté serveur. Les absences ne consomment pas le quota ; la progression est celle du conseiller, non une statistique personnelle du setter. Présentation lavande/menthe cohérente avec l’accueil et Appels, grille adaptative et état vide. Le tableau administratif, ses commandes et panneaux restent disponibles.

Validation : tests de permissions et de création/filtrage des associations, typage, lint et build frontend. Aucun appel, message ou réservation déclenché. Recette visuelle navigateur non réalisée : accès local désactivé dans Work.


## Présentation de la page Appels

Page commune Assurance/Isolation : en-tête propre, tons lavande et menthe cohérents avec l’accueil, composition en deux panneaux (pavé numérique et résultats), état vide explicatif et historique en carte. Le parcours reste une recherche de fiche puis ouverture du prospect ; aucun appel automatique ajouté. Adaptation en une colonne sur petit écran, focus clavier et réduction des animations. Aucun indicateur fictif.

Validation : tests existants de recherche, ouverture de fiche, historique et droits ; typage, lint et build frontend. Contrôle visuel navigateur non effectué : accès navigateur local désactivé dans Work. Le journal des durées NEWT, livré séparément, est conservé.

## Appels — durée réelle via le journal NEWT 511

L’historique des appels affiche une colonne « Durée », renseignée à partir du journal NEWT (fonction 511). Ce journal est en heure de Montréal ; ses colonnes From, To, Description, DNID, Date, Time, Duration et Amount ont été confirmées par NEWT.

Chaque commande d’appel conserve désormais une empreinte chiffrée du numéro composé (HMAC avec la clé du portail), jamais le numéro en clair. Le rapprochement retient une ligne du journal si elle remplit trois conditions :

- elle vient du poste utilisé pour l’appel ;
- elle vise le même numéro (indicatif 1 ajouté si absent, puis comparaison des empreintes) ;
- elle commence entre 60 s avant et 3 min après la commande.

Les cas incertains ne sont jamais tranchés :

- **Plusieurs lignes, ou une ligne commune à deux commandes** : statut « À vérifier ».
- **Aucune ligne au-delà de 15 minutes** : statut « Absent du journal ».
- **Aucune ligne avant ce délai** : statut « En attente du journal ».

Une durée rapprochée est définitive. Seules les commandes « Poste joint » ou « Indéterminé » sont concernées.

Le rapprochement porte sur les sept derniers jours. Il se lance de deux façons :

- **Depuis l’historique d’équipe**, par le bouton « Rapprocher le journal NEWT » réservé à l’administrateur (`POST /api/portal/<espace>/call-history/reconcile/`). Il affiche le nombre de durées récupérées, à vérifier et absentes.
- **Par la commande `python manage.py reconcile_call_journal`**, qui accepte `--loop --interval 900` pour une exécution planifiée.

Garanties :

- **Données conservées** : seules la durée et l’heure de début sont enregistrées, sur nos propres appels. Les lignes globales du fournisseur ne sont jamais stockées ; le journal d’audit ne contient ni numéro ni ligne brute.
- **Configuration** : le rapprochement exige `NEWT_CDR_HISTORY_ENABLED` et les accès NEWT. Si le journal est indisponible, rien n’est modifié.
- **Migration** : `identity.0018`, additive.

Validation :

- Backend : tests des règles de rapprochement sur les lignes d’exemple fournies par NEWT (correspondance, ambiguïté, ligne partagée, autre poste, attente puis absence) ; droits du bouton, fenêtre de sept jours, définitivité et journal sans numéro ; journal indisponible ou non configuré ; empreinte et anciens appels.
- Frontend : formats de durée et statuts, bouton et compte rendu réservés à l’administrateur.
- Suites portail et frontend (107) complètes, typage, ESLint, Prettier et Ruff.
- Non vérifié contre le vrai journal NEWT, les appels réels n’étant pas activés.

Limites :

- **Unité de Duration** : elle est interprétée en secondes, ce que NEWT doit encore confirmer, de même que le traitement d’un appel sans réponse (durée 0 ou absence de ligne).
- **Pas de réponse prouvée** : la durée ne prouve pas à elle seule une conversation avec le prospect.
- **Anciens appels** : ceux passés avant ce lot n’ont pas d’empreinte et ne peuvent pas être rapprochés.
- **Exécution planifiée** : la commande n’est pas encore planifiée en production.

## Agenda et disponibilités personnelles du conseiller Assurance

Le menu conseiller donne un accès direct à « Mon agenda et disponibilités », avec deux onglets : horaires CRM et connexion Google/Microsoft. Le conseiller définit ses plages hebdomadaires (plusieurs par jour), son fuseau et leur activation dans un panneau à droite. Sans plage un jour est fermé ; avec les horaires activés et aucune plage, aucune nouvelle réservation n’est acceptée. Les profils existants restent sans restriction horaire personnalisée jusqu’à activation explicite. Les rendez-vous déjà pris restent conservés.

La configuration personnelle est sauvegardée avec révision, contrôle du rôle et audit ; elle est verrouillée sur la même ligne que les réservations pour éviter une écriture concurrente incohérente. La création et la reprogrammation contrôlent les horaires côté serveur, même pour une saisie manuelle. Le sélecteur de créneaux exclut les horaires fermés en plus des occupations CRM ; lorsqu’un horaire est configuré, la grille couvre la journée complète pour proposer aussi un horaire avant 8 h ou après 20 h. L’agenda externe reste contrôlé lors de la confirmation. Les bornes inexistantes au changement d’heure ne créent pas de fausse plage libre.

La connexion personnelle Google/Microsoft existante est réutilisée, sans exposer les secrets OAuth. La consultation des périodes occupées propose désormais des dates/heures usuelles avec un fuseau explicite sur cet écran. Les commandes de synchronisation existantes restent disponibles. Une configuration OAuth manquante est indiquée ; aucune connexion réelle ne peut être affirmée sur ce seul écran.

Validation : six tests backend ciblés (droits, révision, plages invalides et chevauchements, réservation et reprogrammation refusées avant appel fournisseur, plages fermées dans les créneaux, fuseaux, changement d’heure, rollback de l’audit) ; suite Assurance 334 tests dont 26 ignorés sur SQLite, suites frontend, typage, ESLint, Prettier, Ruff et build. Tests du formulaire et du conflit conservant le brouillon, dates de consultation converties avec le décalage Montréal, configuration OAuth absente, liaison et extension de la grille horaire. Recette sur la démo PostgreSQL : portefeuille personnel chargé (250 prospects, 54 rendez-vous tenus), horaires fictifs du lundi au vendredi de 9 h à 17 h enregistrés et relus pour `conseiller.demo01`, week-end fermé, boutons OAuth accessibles mais désactivés faute de configuration serveur. Sauvegardes privées avant migrations des bases de démo et SQLite locales ; migration additive Assurance 0029, mises à niveau portail 0016/0017 nécessaires à la recette.

Limites : plages récurrentes le même jour, sans plage traversant minuit ni exceptions par date dans le CRM. Les absences ponctuelles peuvent être bloquées dans l’agenda externe connecté ; ses occupations ne sont pas préchargées dans la grille CRM et sont vérifiées à la confirmation. L’agenda externe principal est celui prévu par les intégrations existantes. Les clés OAuth et le consentement du conseiller restent nécessaires à une connexion réelle ; aucun appel, envoi de message ou consentement externe effectué pendant cette recette.

Suite : statistiques et exports des ventes déclarées, distinctes des contrats enregistrés.

## Mes prospects du conseiller et décompte sur les présences uniquement

Le conseiller dispose désormais d’un onglet « Mes prospects » : liste personnelle paginée (25 lignes), recherche nom/téléphone/courriel, total des clients distincts attribués, nombre de rendez-vous tenus, absences et reste sur l’objectif fixé par l’administration. Un dossier lié à un rendez-vous s’ouvre dans le panneau existant pour consulter/modifier la fiche et son résultat. Un prospect directement attribué sans rendez-vous est listé, sans inventer de rendez-vous ni de qualification. Une fiche explicitement réattribuée à un autre conseiller sort de ce portefeuille ; les dossiers historiques sans attribution explicite restent liés à leurs rendez-vous.

Correction de la règle précédente : l’objectif n’est plus consommé à la réservation. Seuls les rendez-vous non annulés avec présence explicitement confirmée (`report.performed=True`) consomment une unité. Absence, rendez-vous non tenu, planifié, en attente de résultat ou annulé : zéro unité. Une correction du résultat recalcule le compteur ; enregistrer deux fois le même résultat ne le double pas. Le reste est borné à zéro, l’objectif n’interdit pas de dépasser. Cette règle est commune à l’agenda, au choix du conseiller lors de la réservation et à la liste des affectations. L’usage d’un conseiller est limité à lui-même dans son API ; setters/administrateurs conservent leur vue de préparation des réservations.

Vérifications : tests backend de présence/absence/annulation, correction aller-retour et répétition, droits, unicité des prospects, recherche, pagination et réattribution ; tests frontend du calcul (réservations différentes des présences), des compteurs et de la pagination, et suites existantes de réservation/affectation/calendrier ; typage, ESLint, Prettier, Ruff et build.

Limites : pas de période ni de remise à zéro par lot : tous les rendez-vous historiques tenus comptent. Plusieurs rendez-vous tenus pour le même client consomment plusieurs unités, tandis que la liste affiche des clients distincts. Le quota reste une information, sans blocage automatique des réservations. La connexion d’agenda et le paramétrage des disponibilités constituent le lot suivant.

## Historique — quota initial et ancien décompte à la réservation

Lorsqu’il invite un conseiller Assurance ou lui crée un compte, l’administrateur doit saisir le « Nombre de prospects à fournir » au client de ce conseiller : le champ est obligatoire dans les deux formulaires dès que le rôle Conseiller est choisi. Une invitation conserve ce quota jusqu’à son acceptation, puis le transmet à l’accès créé. L’écran Utilisateurs et accès permet de le modifier ou de l’effacer. Un conseiller qui change de rôle perd son quota. Toutes ces opérations sont journalisées, avec les valeurs avant et après.

Décompte : chaque rendez-vous réservé pour le conseiller consomme une unité, et une annulation la rend. Le quota est visible par tous les membres Assurance :

- **Le conseiller** voit, en tête de son agenda, le nombre de prospects qui lui restent à recevoir et le nombre de rendez-vous réservés sur le quota. Une fois le quota atteint, la carte passe en orange.
- **Le setter et l’administrateur** voient le reste de chaque conseiller lors du choix du conseiller à la réservation, avec un avertissement quand le quota est atteint, ainsi que dans « Mes conseillers » / « Affectations » (« N restant(s) sur Q » ou « Non défini »).

API :

- `GET /api/portal/assurance/advisor-quotas/` : réservé aux membres Assurance actifs, liste les conseillers actifs et leur quota.
- `GET /api/assurance/advisor-usage/` : nombre de rendez-vous non annulés par conseiller.
- `prospect_quota` (1 à 100 000) est accepté par les invitations, la création d’accès et la modification d’accès ; il est refusé pour tout autre rôle que conseiller Assurance.

Les données sont enregistrées par la migration additive `identity.0017`.

Validation :

- Backend : quatre tests portail (transmission de l’invitation à l’accès et journal, réservation aux conseillers et bornes, modification et effacement au changement de rôle, lecture par les membres et refus hors espace) et un test Assurance (réservations consommées, annulation rendue, authentification).
- Frontend : calcul du décompte, carte du conseiller (reste, quota atteint, absence de quota) et colonne « Prospects à fournir » vue par un setter.
- Suites complètes : portail 227, Assurance 326, frontend 100 ; typage, ESLint, Prettier, Ruff et build.

Démo non vérifiée : la migration 0017 n’y est pas appliquée, et les services de démo, lancés par une autre session, n’ont pas été redémarrés.

Limites :

- Le quota n’empêche pas de réserver au-delà : il informe et avertit.
- Tous les rendez-vous non annulés du conseiller sont comptés, y compris ceux antérieurs au quota et les absences, et sans notion de période.
- Le quota est obligatoire dans l’interface, mais facultatif dans l’API ; les conseillers existants affichent « Non défini » tant qu’un administrateur ne l’a pas saisi.

## Export des prospects — CSV et Excel

L’écran Prospects propose désormais « Exporter : CSV / Excel » au setter et à l’administrateur, en Assurance comme en Isolation. Le conseiller Assurance dispose du même bouton, « Mes prospects », dans son agenda.

L’export reprend exactement la visibilité de la liste. En Assurance, setter et administrateur voient tous les contacts, et le conseiller seulement ceux qui lui sont attribués ou liés à l’un de ses rendez-vous. En Isolation, le setter voit ses prospects affectés et l’administrateur toute l’équipe. L’export applique aussi les filtres en cours : recherche en Assurance ; recherche, responsable, statut et rappels à traiter en Isolation. Il porte sur toutes les pages, pas seulement sur celle affichée.

- **Colonnes Assurance** : référence de la fiche, nom, téléphone, e-mail, étape, date de mise à jour, puis les champs métier actifs. Pour le conseiller, seuls les champs que l’administration lui a rendus visibles figurent dans l’export.
- **Colonnes Isolation** : référence de la fiche, référence, nom, téléphone saisi, numéro normalisé, campagne, setter, statut commercial et rappel prévu.
- **Format CSV** : UTF-8 avec BOM et séparateur point-virgule, pour une ouverture directe dans Excel en français.
- **Protection contre les formules** : en CSV, les valeurs qui pourraient être lues comme des formules sont neutralisées, sans altérer les numéros de téléphone. En Excel, elles sont enregistrées comme du texte.

Chaque export est journalisé (auteur, format, nombre de lignes, filtres). Endpoints : `GET /api/assurance/contacts/export/?file=csv|xlsx` et `GET /api/work-queue/export/?file=csv|xlsx`, réponses `no-store`.

Validation : cinq tests Assurance (filtres et ordre, protection CSV et Excel, périmètre et champs du conseiller, refus, plafonds sans troncature) et trois tests Isolation (périmètre setter, filtres administrateur et Excel, refus). Deux tests frontend du composant d’export (filtres transmis, téléchargement, message d’erreur). Suites Assurance (325), Isolation (253) et frontend complètes, typage, ESLint, Prettier et Ruff. Mesure locale : 50 000 lignes en CSV en 0,5 s, contre environ 7 s pour Excel en openpyxl.

Limites : au plus 50 000 lignes en CSV et 20 000 en Excel ; au-delà, l’export est refusé avec une invitation à filtrer ou à passer en CSV, sans jamais tronquer. Les données de qualification, les notes et l’historique ne sont pas exportés. Démo non vérifiée en conditions réelles : les services de démo, lancés par une autre session sans rechargement, n’ont pas été redémarrés.

## Appels — composeur, historique personnel et historique d’équipe

Le module « Appels » est débloqué dans les deux espaces. L’icône téléphone de l’en-tête du setter, jusqu’ici désactivée, ouvre le composeur. Le setter tape un numéro (pavé numérique) ou un nom : la recherche porte sur ses prospects (`contacts/` en Assurance, `work-queue/` en Isolation). « Appeler » ouvre la fiche du prospect en mode appel, avec les contrôles, la qualification et l’historique habituels. Aucun appel ne part d’un numéro libre. Un numéro inconnu renvoie vers l’import des prospects, car il n’existe pas de création unitaire de fiche. Un bandeau signale que les appels réels ne sont pas encore activés, ou qu’aucun poste n’est associé au compte.

L’onglet « Mon historique » liste les appels du setter : prospect, date et résultat en français. « Poste joint » signifie seulement que le poste a décroché. Un filtre porte sur le résultat, et chaque ligne mène à la fiche. L’administrateur voit l’historique de toute l’équipe, avec l’appelant et le poste, et peut filtrer par résultat et par setter. Le nouvel endpoint `GET /api/portal/<espace>/call-history/` est réservé aux setters et administrateurs actifs de l’espace. Il est paginé par 25 et non mis en cache ; le filtre par appelant est refusé au setter. Le nom du prospect est désormais signé dans la preuve d’appel émise par le service métier (120 caractères au plus) et enregistré sur la tentative (migration additive `identity.0016`).

Validation : tests backend de la signature du libellé, du périmètre setter/administrateur, des filtres et des refus ; tests d’appel Assurance et Isolation existants ; quatre tests frontend du centre d’appels (composeur vers la fiche en mode appel, numéro inconnu et recherche Isolation, historique setter sans appelant, historique d’équipe filtré par setter) et un test du shell (icône active, entrée « Appels »). Suites portail et frontend complètes, typage, ESLint, Prettier, Ruff et build. Démo non vérifiée : la base PostgreSQL de démo ne répondait pas pendant le lot.

Limites : la téléphonie réelle reste désactivée, donc les commandes sont refusées tant qu’elle n’est pas configurée. Les appels antérieurs à ce lot n’ont pas de libellé et s’affichent « Fiche n° X ». La recherche du composeur dépend de la recherche existante des prospects (format du numéro saisi). Pas de durée d’appel ni d’enregistrement, et pas de création de fiche depuis le composeur.

## Conseiller Assurance — agenda, résultat commercial et fiche client

Le conseiller accède au calendrier mensuel partagé, limité à ses rendez-vous, avec recherche, filtres de statut et fuseau horaire. Chaque créneau ouvre un panneau à droite : résultat, fiche client modifiable et qualification reçue à la réservation en lecture seule. Le résultat demande explicitement la présence Oui/Non et la vente ou le contrat conclu Oui/Non, avec note. Une vente ne peut pas être déclarée sans rendez-vous tenu. Les anciens comptes rendus conservent une vente « non renseignée » ; aucune valeur positive ou négative n’est déduite rétroactivement. Une correction exige un motif, une révision à jour et conserve les valeurs avant/après dans l’audit. Le résultat est disponible après la fin d’un rendez-vous non annulé. L’absence ou le besoin de suivi conserve le parcours existant de tâche setter, sans doublon.

Depuis son rendez-vous, le conseiller modifie les coordonnées et les champs de qualification partagés de la fiche client. L’API vérifie le conseiller du rendez-vous et refuse une fiche explicitement réattribuée à un autre conseiller. Les fiches historiques sans attribution explicite restent accessibles au conseiller de leur rendez-vous. Une révision périmée ou un verrou setter actif bloque l’écriture ; les saisies restent à l’écran. Les notes internes courantes ne sont ni exposées ni modifiables par cette commande ; la qualification figée lors de la réservation reste intacte. Fermer le panneau demande confirmation en présence de saisies non enregistrées.

Validation : neuf tests backend ciblés (droits, réattribution avant et après verrouillage, conflits, verrou, audit et rollback, anciennes données, règles présence/vente et répétition sans doublon) ; suite Assurance complète, avec 26 contrôles PostgreSQL ignorés sur SQLite ; trois tests du panneau et un test d’accès au calendrier conseiller, suites frontend complètes ; typage, ESLint, Prettier, Ruff et build. Recette Chrome sur la démo PostgreSQL : connexion `conseiller.demo01`, calendrier personnel, résultat présence/vente et modification d’une note partagée sur un rendez-vous fictif, qualification d’origine conservée. Sauvegardes privées puis migrations additives 0027/0028 appliquées à la démo et à la base SQLite locale.

Limites : vente déclarative, sans création automatique de mandat/contrat ni nouveau calcul de chiffre d’affaires ; les agrégats et exports de ventes déclarées restent à intégrer. Une correction positive ne ferme pas automatiquement une tâche de suivi existante. Le motif des corrections est conservé dans l’audit, sans nouvel écran d’historique dédié. Synchronisation avec un agenda externe selon les intégrations déjà configurées ; aucun compte externe, appel ou message réel utilisé pendant la recette.

Suite : poursuivre la revue des écrans métier et intégrer les ventes déclarées aux statistiques et exports Assurance, en les distinguant des contrats enregistrés.

## Alertes des tâches — extension à l’espace Isolation

Les alertes de l’en-tête fonctionnent désormais dans les deux espaces pour le setter et l’administrateur. Isolation n’ayant pas de boîte de notifications, les rappels en tiennent lieu : pastille et fenêtre (une fois par session et par espace) sur les rappels en retard, panneau des rappels ouverts avec le nom du prospect et la mention « en retard », bandeau « Nouvelle tâche » et notification du navigateur à l’apparition d’un nouveau rappel ; ouvrir un rappel mène aux tâches (pas d’accusé de lecture en Isolation). `follow-ups/` (Isolation) accepte `order=recent` pour lister les rappels les plus récemment créés d’abord ; l’ordre par défaut (échéance) est inchangé et toute autre valeur est refusée. Les priorités Assurance sont affichées en français (basse, normale, haute, urgente).

Validation : test backend de l’ordre `recent` ; test frontend Isolation (pastille sur les retards, fenêtre par espace, bandeau et notification du navigateur, aucun appel aux notifications Assurance ni accusé de lecture) ; tests Assurance existants maintenus. Démo non vérifiée : la base PostgreSQL de démo ne répondait plus au moment du lot.

Limites : en Isolation, la pastille compte les rappels en retard (pas de notion de « non lu ») ; un nouveau rappel n’est repéré que parmi les 25 plus récents.

## Alertes des tâches — cloche, bandeau, rappel des retards et notifications du navigateur

Pour le setter et l’administrateur Assurance, la cloche de l’en-tête devient un centre d’alertes (`TaskAlerts`), interrogé toutes les 30 secondes : pastille du nombre de notifications non lues ; panneau listant les notifications ouvertes avec le nom du prospect, l’échéance et la priorité, le nombre de tâches en retard (de l’équipe pour l’administrateur) et l’accès aux tâches ; ouvrir une notification la marque comme lue et mène aux tâches. Une nouvelle notification affiche un bandeau « Nouvelle tâche » (Ouvrir, Fermer) ; les notifications présentes au chargement ne déclenchent pas de bandeau. S’il existe des tâches en retard, une fenêtre « N tâche(s) en retard » propose Traiter maintenant ou Plus tard, une seule fois par session. Les notifications du navigateur s’activent depuis le panneau (accord demandé au navigateur) et s’affichent quand l’onglet n’est pas au premier plan. L’API des notifications renvoie désormais `contact_id` et `contact_name` (fiche de la tâche, sinon celle de son rendez-vous) ; la liste blanche des champs est mise à jour.

Validation : trois tests frontend (pastille, panneau et lecture ; bandeau et notification du navigateur onglet masqué, sans doublon ; rappel des retards une fois par session) ; test backend des champs exposés ; suite Assurance 311. Démo `admin.demo` : panneau « 668 tâche(s) de l’équipe en retard », fenêtre de retards puis « Traiter maintenant » vers les tâches. Tests frontend, typage, ESLint, Prettier, build, Ruff.

Limites : pas de service worker, donc pas de notification navigateur lorsque l’application est fermée ; e-mails toujours en attente de la configuration SMTP ; alertes limitées à Assurance (les rappels Isolation n’ont pas de boîte de notifications). La démo ne contient pas de notification non lue.

## Pilotage Assurance (4/4) — refonte UX/UI des paramètres métier

Paramètres métier repensés sans changer l’API ni les données envoyées. Deux onglets : « Statuts du pipeline » et « Champs personnalisés ». Chaque élément devient une ligne compacte éditable sur place : numéro d’ordre, libellé, interrupteurs (Actif/Archivé ; pour les champs Obligatoire et Visible au conseiller), flèches pour réordonner les statuts, type et choix pour les champs. La « clé stable » n’est plus saisie : pour un nouvel élément elle est générée depuis le libellé (minuscules, sans accents, unique), puis affichée en petit et jamais modifiée pour un élément existant. Une barre d’enregistrement signale les modifications non enregistrées et ne demande le motif qu’à ce moment, avec Annuler. Explications réduites à une phrase, détails dans « À savoir ».

Validation : trois tests (génération des clés, pipeline avec barre d’enregistrement, réorganisation et charge utile identique, champs en onglet avec clé générée) ; démo `admin.demo` (interrupteurs, clé « date_de_naissance » générée, rien enregistré). 83 tests frontend, typage, ESLint, Prettier et build. Aucun changement backend.

Limites : réorganisation par flèches (pas de glisser-déposer) ; la clé générée n’est pas modifiable manuellement.

## Pilotage Assurance (3/4) — refonte UX/UI des mandats et contrats

Registre des mandats et contrats repensé sans changer l’API ni l’export. Barre d’outils : recherche, type en un clic (Tous, Mandats, Contrats), « Plus de filtres » replié (état, horizon, bornes de début et de fin, avec compteur de filtres actifs) et export Excel à droite. Cartes d’alerte (dates dépassées, échéances dans l’horizon, sans date de fin, total mandats/contrats) : les deux premières appliquent ou retirent le filtre d’échéance. Pastilles de répartition par état. Tableau allégé : référence et prospect (identifiant technique retiré), type et état en pastilles, période lisible « début → fin », échéance, pièces jointes. Fiche du prospect ouverte dans un panneau latéral avec garde des modifications, comme sur l’écran Prospects. État vide explicatif (création depuis la fiche d’un prospect, réinitialisation). Mentions juridiques et périmètre de l’export regroupés dans « À savoir ».

Validation : trois tests (cartes d’alerte et filtre de type, filtres avancés repliés et fiche en panneau, état vide) ; démo `admin.demo` à 1 440 px. 80 tests frontend, typage, ESLint, Prettier et build. Aucun changement backend.

Limites : la démo ne contient aucun mandat ni contrat (seul l’état vide est visible) ; dates d’échéance toujours calculées en UTC.

## Pilotage Assurance (2/4) — refonte UX/UI des affectations

Écran Affectations repensé sans changer l’API ni les règles (attestation du portail, révision, historique). Administrateur : barre d’outils avec recherche, filtre d’état en un clic (Toutes, Actives, Suspendues) et bouton « Nouvelle association » ; la création (deux sélecteurs avec recherche et pagination) passe dans un panneau latéral et se referme après l’association ; liste lisible (avatars, setter → conseiller, pastille Active/Suspendue, actions Suspendre/Réactiver et Historique) ; historique dans un panneau latéral en langage clair (« Association créée », « suspendue », « réactivée », date, auteur) au lieu du JSON brut. Setter (« Mes conseillers ») : liste simple des conseillers avec lesquels il peut réserver ; texte obsolète sur le « lot dédié » retiré.

Validation : trois tests (filtre d’état et historique lisible, création dans le panneau puis fermeture, vue setter sans commandes) ; démo `admin.demo` à 1 440 px (filtre, historique, panneau de création avec 10 setters et 5 conseillers). Tests frontend, typage, ESLint, Prettier et build. Aucun changement backend.

Limites : pas de confirmation avant suspension (action réversible) ; l’auteur de l’historique reste un numéro d’utilisateur.

## Pilotage Assurance (1/4) — refonte UX/UI des statistiques

Écran Statistiques (administrateur et « Mes statistiques » du setter) repensé sans changer les calculs ni l’API : barre d’outils avec raccourcis de période (7 jours, 30 jours, ce mois, mois dernier), dates libres et Calculer, exports Excel/CSV regroupés à droite ; ligne de contexte (période, périmètre, heure de calcul) ; quatre cartes clés (Rendez-vous avec annulés et à venir, Taux effectué avec jauge, Absences déclarées, Comptes rendus manquants mis en évidence) et indicateurs secondaires en pastilles ; détail par setter allégé (identifiant technique retiré, « dont N absents », badge orange des comptes rendus manquants, jauge du taux) ; méthodologie et réserves regroupées dans « Comment sont calculés ces chiffres ? ». Intitulés de colonnes disponibles pour l’affichage en cartes sur téléphone.

Validation : trois tests (cartes et détail équipe, raccourci de période qui recalcule, setter sans tableau d’équipe) ; démo `admin.demo` à 1 440 px. 74 tests frontend, typage, ESLint, Prettier et build. Aucun changement backend.

Limites : dates toujours en jours UTC (API inchangée) ; pas de graphique d’évolution dans le temps. Affectations, Mandats et contrats, Paramètres métier : lots suivants.

## Setter Assurance — retrait d’Opportunités

Le module Opportunités n’apparaît plus dans le menu du setter Assurance (Accueil, Prospects, Rendez-vous, Tâches, Mes conseillers, Appels, Mes statistiques). Il reste disponible pour l’administrateur. Les statuts du pipeline restent utilisés par le tableau des prospects du setter.

Validation : démo avec `setter.demo01`, menu sans Opportunités. 71 tests frontend, typage, ESLint, Prettier et build. Aucun changement backend.

Limites : retrait d’interface ; l’API du pipeline reste accessible aux setters (les statuts servent au tableau des prospects).

## Socle technique — fin des `import *` historiques

`core/views.py` et `core/tests.py` importent désormais explicitement leurs modèles et sérialiseurs au lieu de `from .models import *` / `from .serializers import *`. Les exceptions Ruff correspondantes (F403/F405) sont retirées : tout le Python est contrôlé par les mêmes règles. Aucun module n’importait de modèle via `core.views`. Aucun changement de comportement.

Validation : `ruff check` sans exception de ce type ; suites core 249, portail 221, Assurance 311, unittest base commune/démo, `manage.py check`.

## Correctif — test d’appel instable

`test_phone_calls.test_one_dispatch_replay_status_and_private_output` vérifiait que le poste (« 501 ») et le numéro (« 1514… ») n’apparaissent pas dans la réponse, y compris dans l’identifiant de requête aléatoire : un UUID contenant « 501 » (#127) puis des microsecondes « 144501 » (#129) faisaient échouer la CI par hasard. Le test vérifie désormais la liste exacte des champs renvoyés et l’absence de ces chiffres dans les seules valeurs texte (hors identifiant aléatoire et dates). Aucun changement applicatif.

## Rôles terrain — intitulés de colonne dans les cartes sur téléphone

En mode carte (téléphone, conseiller, closer et client), chaque valeur affiche désormais l’intitulé de sa colonne au-dessus d’elle ; la première cellule (prospect ou dossier) sert de titre de carte, en gras. Colonnes étiquetées : rendez-vous Assurance (Conseiller, Créneau, Statut), visites du closer (Rendez-vous, Setter, Résultat), dossiers du client (Téléphone, Référence, Suivi) et indicateurs des statistiques Isolation. Affichage inchangé sur ordinateur.

Validation : démo à 375 px, statistiques du client avec intitulés (« Rendez-vous réservés », « Rendez-vous tenus »…) et sans débordement. 71 tests frontend, typage, ESLint, Prettier et build.

Limites : seuls ces quatre tableaux sont étiquetés ; un nouveau tableau destiné aux rôles terrain devra porter ses `data-label`.

## Titres en double supprimés

Sur les écrans à mise en page générique, le titre de page était répété par l’en-tête de la carte (« Visites » puis « Visites »), puis souvent par le composant (« Visites Isolation », « Rendez-vous Assurance »). L’en-tête de carte est supprimé partout (avec ses règles CSS devenues inutiles) ; les titres internes des listes de visites et de rendez-vous ne s’affichent plus que lorsqu’ils apportent un contexte (fiche d’un prospect : « Visites · nom », « Rendez-vous du prospect » ; formulaire de réservation).

Validation : démo — Statistiques Assurance de trois titres à deux, Visites du client Isolation à un seul. 71 tests frontend, typage, ESLint, Prettier et build. Aucun changement backend.

Limites : « Mes dossiers » du client garde le titre « Mon espace client Isolation » de son composant (la mise en page Contacts masque déjà le titre de page) ; titres internes des autres modules inchangés.

## Accès direct au dernier espace — fin de la page « Mes espaces »

Un compte autorisé dans les deux espaces n’est plus arrêté sur la page « Mes espaces » au rechargement ou au retour sur le site : le dernier espace utilisé (mémorisé dans le navigateur) est rouvert, sinon l’espace d’accueil du portail, sinon le premier espace autorisé. Le changement d’espace se fait par le menu du profil. La connexion ouvrait déjà l’espace du profil choisi. La page ne subsiste que pour un compte sans espace actif. Mémorisation au mieux : stockage indisponible sans effet bloquant.

Validation : démo avec `setter.demo01` — connexion Isolation puis rechargement : Isolation ; bascule Assurance par le profil puis rechargement : Assurance ; page de choix jamais affichée. 71 tests frontend, typage, ESLint, Prettier et build. Aucun changement backend.

Limites : mémorisation par navigateur (pas par compte côté serveur).

## Closer et client Isolation — cadre commun utilisable sur téléphone

Le closer et le client Isolation passent sur le cadre commun, comme le conseiller : leurs menus et libellés sont conservés (closer : Mes visites, Mes statistiques ; client : Vue d’ensemble, Mes dossiers, Visites, Statistiques), sans recherche, appels ni Pilotage ; profil « Isolation · Closer » ou « Isolation · Client ». La mise en cartes des tableaux sur téléphone (sous 700 px) est désormais commune aux rôles terrain (conseiller, closer, client) et portée par le cadre ; la copie propre au conseiller est retirée.

Validation : tests de cadre closer et client (libellés conservés, ni recherche, ni appels, ni Pilotage). Démo à 375 px : aucun débordement horizontal pour le closer (visites, statistiques) ni pour le client (vue d’ensemble, dossiers, visites). 71 tests frontend, typage, ESLint, Prettier et build. Aucun changement backend.

Limites : en carte, les cellules n’ont plus l’intitulé de leur colonne ; double titre « Visites » / « Visites Isolation » encore présent sur plusieurs écrans. Parcours terrain à repenser plus tard.

## Réservation Isolation — disponibilités du client dans la fiche

La réservation de visite (« Préparer le C2 et réserver ») affiche la même grille que la réservation Assurance : créneaux du jour libres, occupés (barrés) ou passés, pour la durée choisie ; un clic remplit la date et l’heure. La grille devient un composant partagé `AvailabilitySlots`, utilisé par les deux espaces.

Nouvelle API `GET visits/availability/?prospect_id=&start=&end=` : plages occupées du client Isolation (client unique garanti par le portail, donc toutes les visites planifiées) et du prospect. Horaires uniquement, aucune identité d’autre prospect. Setters (prospects qui leur sont affectés) et administrateurs ; client refusé ; sept jours au plus.

Validation : test backend (motifs client/prospect, administrateur, setter affecté, autre setter 404, client 403, plages invalides) ; tests frontend du composant partagé et de la requête Assurance. Démo : client occupé de 13 h 30 à 17 h 30, créneaux libres ensuite. Suites core 249, Assurance 311, 70 tests frontend, typage, lint, format et build.

Limites : agenda externe du client vérifié à la confirmation seulement ; plage 8 h–20 h fixe. Le report d’une visite garde la saisie ISO existante.

## Réservation Assurance depuis la fiche — disponibilités du conseiller

Dans l’onglet Rendez-vous de la fiche prospect, dès qu’un conseiller attribué est choisi, une grille du jour (8 h–20 h, pas de 30 minutes, navigation jour par jour) affiche les créneaux libres, occupés (barrés) et passés, selon la durée choisie et le fuseau affiché. Un clic remplit la date et l’heure ; la saisie manuelle reste possible. Plus besoin de réserver à l’aveugle pour découvrir « Créneau indisponible ».

Nouvelle API `GET appointments/availability/?assignment_id=&start=&end=[&contact_id=]` : plages occupées du CRM pour le conseiller de l’attribution et, si fourni, pour le prospect. Horaires uniquement (début, fin, motif conseiller/prospect), aucune identité d’autre prospect. Réservée aux setters (leurs attributions actives) et administrateurs ; période de sept jours au plus, dates ISO avec décalage.

Validation : test backend (périmètre setter/administrateur, refus autre setter et conseiller, motif prospect, plages invalides, absence d’identité) ; test frontend (requête, créneaux occupés/libres, sélection). Démo : avec `setter.demo01`, créneau occupé barré et créneaux passés grisés, clic reporté dans le champ. 69 tests frontend, 311 tests Assurance, typage, lint, format et build.

Limites : l’agenda Google/Microsoft du conseiller n’est consulté qu’à la confirmation (contrôle ponctuel existant), la grille peut donc proposer un créneau occupé à l’extérieur. Plage 8 h–20 h fixe, sans horaires de travail paramétrables par conseiller.

## Conseiller Assurance — harmonisation simple, utilisable sur téléphone

Le conseiller passe sur le cadre commun (en-tête, barre latérale, menu mobile) avec un seul menu, **Mes rendez-vous**, et Mon compte ; il y arrive directement à l’entrée dans l’espace. Recherche, appels, Contacts, Opportunités et Vue d’ensemble ne lui sont plus proposés. La liste des rendez-vous n’affiche plus de double titre ni le texte de réservation (le conseiller ne réserve pas) : un texte dédié rappelle qualification et compte rendu ; la colonne Conseiller (toujours lui-même) est masquée. Sous 700 px, chaque rendez-vous devient une carte empilée, boutons pleine largeur ; vérifié à 375 px dans la démo sans aucun débordement horizontal.

Validation : test de cadre conseiller (menu unique, ni recherche, ni appels, ni Pilotage) ; client Isolation conservé sur l’ancien cadre. 68 tests frontend, typage, ESLint, Prettier et build. Aucun changement backend.

Limites : harmonisation volontairement minimale ; parcours conseiller (cartes par jour, appel direct, compte rendu mobile) à repenser ultérieurement. Closer et client Isolation gardent l’ancien cadre.

## Socle technique — formatage des templates Vue

Lot technique sans changement fonctionnel. Les `<template>` des 63 composants sont désormais formatés par Prettier et contrôlés en CI ; plus aucun composant exclu. Les fichiers `.vue` utilisent `semi: true` (dérogation commentée dans `.prettierrc.json`) : sans point-virgule, Prettier répartissait les gestionnaires à plusieurs instructions (`emit(…); ouvert = false`) sur plusieurs lignes que le compilateur Vue ne sait pas lire, ce qui cassait le build. Les conversions `as Record<string,string>` des templates (`AssuranceContacts`, `AssuranceQualification`, `AssuranceQualificationSnapshot`, `IsolationProspectActivity`, `Portal`) deviennent des constantes typées du script.

Tests : les recherches de boutons par texte exact comparent désormais le texte sans espaces de bord (le formatage ajoute des espaces autour des libellés, sans effet à l’écran).

Validation : comparaison du texte produit par chaque template avant/après — contenu identique, seules des espaces de début/fin de texte apparaissent. Build, typage, ESLint, Prettier et 67 tests réussis ; écrans d’accueil, visites et vérification contrôlés en démo sans erreur console.

Limites : ces espaces de bord pourraient se voir à côté d’une icône dans un conteneur non flexible ; non constaté sur les écrans parcourus, à surveiller lors de la revue esthétique finale.

## Socle technique — lint frontend (ESLint)

ESLint 9 (versions figées) avec règles de justesse uniquement : JavaScript et TypeScript recommandés, `vue/flat/essential` ; la mise en forme reste à Prettier. `pnpm lint` et la CI l’exigent. Exceptions commentées : `no-explicit-any` désactivée (charges d’API typées librement dans tout le projet), `catch` vides autorisés (stockage navigateur « au mieux »), nom à un mot autorisé pour le composant racine `Portal`.

Corrections : un élément de la fiche tâche Assurance portait à la fois `v-if` et `v-else` ; il devient `v-else-if="selected"`, comme voulu (fiche setter seulement quand une tâche est ouverte, éditeur administrateur sinon). Imports d’icônes, de composant et variables inutilisés retirés (`Portal`, `CrmOverview`, `AssuranceSetterTasks`, `AssuranceContacts`, `AssuranceContactFollowups`, `IsolationQualification`, `PortalLogin`), index de boucle inutile, imports inutiles dans six tests.

Validation : `eslint .` sans erreur, 67 tests frontend, typage, Prettier et build réussis.

Limites : typage strict des réponses d’API (`any`) non entrepris.

## Socle technique — lint Python (Ruff check)

Lot technique sans changement fonctionnel. `ruff check .` (règles par défaut : pyflakes et erreurs pycodestyle) est désormais exigé en CI. Corrections : imports inutilisés retirés (les ré-exports réellement utilisés, comme `Unavailable` des contrôles d’agenda, sont conservés explicitement), imports tardifs remontés en tête dans les tests, `appointments.py` et `calendar_sync.py`, affectations inutiles retirées en conservant les appels à effet (dont `get_object()` qui contrôle l’accès), `lambda` remplacées par des fonctions.

Exceptions explicites et commentées dans `ruff.toml` : imports tardifs des settings (configuration des schémas), des `urls.py` construits par blocs, des scripts opérateur (après `django.setup()`) et des modules `isolation_followups`/`isolation_work` (imports mutuels) ; `import *` historiques de `core/views.py` et `core/tests.py`.

Validation : suites core 248, portail 221, Assurance 310, unittest base commune/démo, `manage.py check` des trois projets, `ruff check` et `ruff format --check`.

Limites : ESLint pour le frontend reste à ajouter dans un lot séparé ; les `import *` de `core/views.py` et `core/tests.py` restent à remplacer.

## Calendrier d’équipe — filtre par membre côté serveur

`appointments/` (Assurance) accepte `setter_id` et `advisor_id` ; `visits/` (Isolation) accepte `setter_id`, `closer_id` et `client_id`. Ces paramètres ne font que restreindre le périmètre déjà appliqué selon le rôle : un setter ou un client ne voit jamais au-delà de ses propres rendez-vous ; un identifiant non numérique est refusé (400). Le calendrier transmet le membre choisi et recharge : naviguer de mois en mois sur un membre ne charge plus toute l’équipe. Les membres rencontrés dans les mois déjà chargés restent proposés dans le filtre.

Validation : deux tests backend (filtres Assurance et Isolation, combinaison, refus d’identifiant invalide, absence d’élargissement pour setter/client), tests calendrier mis à jour (paramètres envoyés, mémoire des membres). Suites core 248, Assurance 310, 67 tests frontend, typage, format et build. Aucune migration.

Limites : la vue « Toute l’équipe » charge toujours le mois complet ; la liste des membres provient des rendez-vous déjà chargés (pas d’annuaire dédié). Les API de démo déjà lancées doivent être redémarrées pour en bénéficier.

## Correctifs issus de la revue en démo — parcours administrateur

Revue navigateur des lots administrateur sur la démo fictive (`admin.demo`, Assurance et Isolation). Quatre défauts corrigés :

- **Chiffres des cartes d’accueil** : la taille des compteurs suit désormais la largeur de la carte (container query), ils ne passent plus sous le bouton flèche sur écran moyen. Vaut aussi pour l’accueil setter ; la date du prochain rendez-vous garde son retour à la ligne.
- **Chargement du calendrier d’équipe** : `appointments/` (Assurance) et `visits/` (Isolation) acceptent `page_size` borné à 100 ; le calendrier l’utilise. Un mois de 620 rendez-vous passe de 28 requêtes séquentielles (≈ 9 s en démo) à 7. Pagination par défaut inchangée (25) et `Pager` Isolation partagé non modifié pour les autres listes.
- **Libellé** : dans « Tâches de l’équipe » Assurance, le bouton devient « Voir l’agenda de l’équipe » pour l’administrateur.
- **Recherche sur mobile** : l’icône de recherche de l’en-tête ne se réduit plus à une pastille vide.

Validation : deux tests backend (taille de page optionnelle et bornée, Assurance et Isolation), assertions frontend sur le libellé et `page_size=100`. Suites core 247, portail 221, Assurance 309, migrations, 67 tests frontend, typage, format et build. En démo : compteurs lisibles, libellé et icône mobile vérifiés ; la requête calendrier porte `page_size=100`, mais les API de démo déjà lancées gardent l’ancien code jusqu’à leur redémarrage (non redémarrées).

Limites : le chargement reste séquentiel et côté navigateur pour le filtre par membre ; au-delà de quelques milliers de rendez-vous par mois, un filtre serveur sera nécessaire.

## Prospects Assurance administrateur — tableau par statut et imports conservés

L’administrateur Assurance ouvre désormais Prospects sur le même tableau que le setter : colonnes par statut du pipeline, cartes, recherche serveur, filtre de statut, pagination par colonne et fiche dans le panneau latéral avec ses commandes administratives existantes. Intitulé « Équipe Assurance ». Les commandes d’appel ne sont pas proposées à l’administrateur, comme en Isolation. Une bascule **Tableau / Liste et imports** redonne l’écran Contacts existant (imports CSV/XLSX avec aperçu, mappage et historique, onglets et filtres) ; le nombre de contacts importés met toujours à jour l’accueil, et le retour au tableau le recharge. Aucun changement backend, aucune migration.

Validation : trois tests (tableau d’équipe sans commande d’appel, bascule vers la liste avec remontée de l’import puis tableau rechargé, setter inchangé avec appel et sans bascule). Suite frontend 67 tests, typage, format et build réussis.

Limites : l’import reste dans l’écran liste, sans refonte de son parcours. Pas de revue visuelle en navigateur ; revue esthétique différée.

## Calendrier d’équipe administrateur — Assurance et Isolation

L’administrateur ouvre désormais Rendez-vous ou Visites sur le calendrier mensuel déjà utilisé par le setter, intitulé « Équipe » avec l’agenda de toute l’équipe. Un filtre **Membre de l’équipe** regroupe setters et conseillers (Assurance) ou setters d’origine, closers et clients (Isolation), construit à partir des rendez-vous du mois chargé ; la recherche couvre aussi ces noms. Une bascule **Calendrier / Liste** redonne accès à la liste de gestion existante sans rien retirer ; la réservation et le détail complet restent disponibles depuis le calendrier. Les modifications de visites Isolation depuis la liste rafraîchissent les compteurs de l’espace. Aucun changement backend, aucune migration : les participants étaient déjà renvoyés aux seuls administrateurs.

Validation : quatre tests (filtre setter/conseiller Assurance sans nouvelle requête, bascule liste/calendrier, groupes setters/closers/clients Isolation, setter sans filtre ni bascule). Suite frontend 64 tests, typage, format et build réussis.

Limites : filtrage côté navigateur sur le mois chargé ; un mois très chargé est récupéré page par page (25 lignes) avant affichage. Un membre sans rendez-vous ce mois n’apparaît pas dans la liste. Pas de revue visuelle en navigateur ; revue esthétique différée. Prochain lot : prospects Assurance administrateur alignés sur l’écran setter, import conservé.

## Accueil et navigation administrateur — Assurance et Isolation

L’administrateur utilise désormais le même cadre que le setter : en-tête avec recherche, tâches et profil (« Assurance · Administration »), barre latérale sombre. La navigation principale regroupe Accueil, Prospects, Rendez-vous ou Visites, Opportunités (Assurance) et Tâches ; un bloc **Pilotage** rassemble Statistiques, Affectations, Mandats et contrats, Paramètres métier, Vérification des numéros (Isolation) et, pour les gestionnaires d’accès, Utilisateurs et accès. Les commandes d’appel restent réservées au setter. Conseiller, closer et client conservent l’ancien cadre.

Nouvel accueil administrateur : prospects du périmètre, tâches ouvertes et tâches en retard de l’équipe, raccourcis vers les affectations (Assurance) ou le nombre de prospects sans affectation (Isolation), l’agenda et les statistiques, et les trois prochains rendez-vous ou visites de l’équipe. Les alertes d’échéance des mandats, rappels et notifications Assurance restent affichés, ouverts par défaut. Les compteurs viennent des API existantes (`follow-ups/summary/` en Assurance, total de `follow-ups/?state=overdue` en Isolation) : aucun changement backend, aucune migration. Un échec de compteur affiche « Indisponible » et une alerte avec reprise, jamais un zéro trompeur.

Validation : quatre tests de cadre (modules principaux et Pilotage, accès réservé aux gestionnaires, entrée active unique, autres rôles inchangés) et quatre tests d’accueil (compteurs et agenda Assurance, retards et prospects sans affectation Isolation, échec de compteur, accueil setter inchangé). Suite frontend 60 tests, typage, format et build réussis. Aucun appel, message ni fournisseur sollicité.

Limites : pas de revue visuelle en navigateur dans ce lot (environnement démo non lancé) ; revue esthétique différée. Les compteurs ne se rafraîchissent qu’à l’ouverture ou via Actualiser. Le calendrier en vue d’équipe et l’alignement des prospects Assurance administrateur restent au lot suivant.

## Socle technique — formatage automatique du code

Lot technique sans changement fonctionnel. Python formaté par Ruff 0.6.9 (`ruff.toml` : 100 colonnes, guillemets simples, migrations exclues) ; frontend formaté par Prettier 3.3.3 (`frontend/.prettierrc.json` : guillemets simples, sans point-virgule, 100 colonnes) pour les `<script>`, `<style>`, fichiers TypeScript, configurations et tests. La CI refuse désormais un code non formaté (`ruff format --check .`, `pnpm exec prettier --check .`).

Les `<template>` Vue restent volontairement intacts grâce à un `<!-- prettier-ignore -->` : les harnais de test transforment par expressions régulières le rendu compilé, que la remise en forme des templates modifie. Cinq composants sont exclus entièrement (`AssuranceContacts`, `AssuranceQualification`, `AssuranceQualificationSnapshot`, `IsolationProspectActivity`, `Portal`) : le parseur Prettier ne lit pas les conversions `as Record<string,string>` de leurs templates. Seule adaptation des tests : les harnais tolèrent la virgule finale des imports d’icônes.

Validation : bundle JS de production identique hors identifiants de portée Vue ; CSS identique hors espaces dans les valeurs de variables CSS et identifiants d’animations portés. Suites core 246 (19 ignorés), portail 221 (11 ignorés), Assurance 308 (26 ignorés), unittest base commune/démo, contrôle des migrations des trois projets, 52 tests frontend, typage, builds principal et démo réussis.

Limites : templates Vue (environ 225 Ko) encore sur de longues lignes ; leur formatage demande d’abord des harnais de test indépendants de la forme du code compilé. Prochain lot fonctionnel inchangé : accueil, navigation et calendriers administrateur.

## Reprise des tâches — Isolation et administration Assurance

Isolation setter et administrateur disposent du tableau À traiter / En retard / Terminées, avec cartes, compteurs sur tout le périmètre filtré, recherche serveur avant pagination, 25 lignes par état et chargement complémentaire indépendant. Les totaux sont indisponibles lorsqu’une colonne échoue, plutôt qu’affichés partiellement comme complets. Les échéances restent en heure de Montréal. Édition et clôture s’ouvrent à droite ; les brouillons et opérations en cours empêchent une fermeture silencieuse. La création manuelle depuis la fiche prospect reste disponible.

La recherche Isolation couvre nom, téléphone et note sans élargir l’affectation du setter ; l’administration garde son périmètre existant et voit le nom du responsable actuel. Aucun changement de rôle, aucune migration.

Assurance administrateur reprend le même tableau que le setter, avec vue d’équipe et commandes administratives dans la fiche : réattribution, historique, planification, clôture et réouverture. Les règles des suivis sont accessibles dans un panneau propre avec protection des modifications. Le sélecteur de date remplace la saisie ISO pour la planification et convertit explicitement l’heure de Montréal, sans modifier les règles backend. Les setters ne reçoivent aucune commande administrative.

Validation : tests dédiés des tableaux et commandes par rôle, pagination avec filtres appliqués, préparation de clôture sans POST automatique, planification avec décalage Montréal, recherche backend limitée au propriétaire ; tests existants de création/clôture maintenus. Suite core : 246 tests dont 19 ignorés ; suite frontend 51 tests plus le test de planification administrateur, typage et build réussis. Aucun appel, message ni fournisseur sollicité. Revue visuelle toujours indisponible dans Work.

Limites : tableaux à actualiser, sans glisser-déposer ni garantie transactionnelle entre les trois lectures d’état ; les tâches sont classées selon leur échéance réelle. Les outils administratifs existants restent disponibles dans les panneaux, sans refonte de leurs contrats métier. Prochain lot : accueil, navigation et calendriers administrateur, et alignement des prospects Assurance administrateur en conservant l’import.

## Reprise des prospects Isolation — setter et administration

La file Isolation utilise les cartes du modèle Assurance, sans photo : statuts vides masqués, recherche et filtres, pagination indépendante de 25 par statut, quatre cartes par ligne sur grand écran si un seul statut reste visible. Les six statuts commerciaux Isolation sont conservés. Chargement borné à trois requêtes simultanées, réponses périmées ignorées, erreurs par colonne et recherche appliquée conservée lors de la pagination. La page utilise toute la largeur disponible.

Les cartes donnent accès à la fiche, à la préparation explicite d’appel pour le setter et au C2/visites. La fiche latérale sépare résultat déclaré, notes/statut, rappels et historique par onglets sans démonter leurs brouillons. La préparation recharge le numéro courant, conserve la confirmation CallAction et n’envoie jamais automatiquement un appel. Fermeture bloquée pendant une commande et confirmation existante des brouillons préservée.

L’administrateur conserve la répartition et les affectations groupées (sur les cartes chargées), la recherche des setters, l’affectation individuelle et l’historique dans des panneaux à droite. Aucun bouton d’appel setter ajouté à l’administration, aucun nouveau droit. Les routes et contrôles backend restent inchangés.

Validation : trois tests de composants dédiés (statuts vides, pagination et recherche appliquée, ouverture de fiche/appel sans POST, commandes administrateur et absence d’appel), suite frontend complète, typage et build production. Aucun appel ni Lookup réel. Revue visuelle non réalisée : accès navigateur local désactivé dans Work. La mise en forme ne vaut pas validation visuelle définitive.

Prochain lot : harmoniser les tâches Isolation puis les vues d’administration communes (navigation, accueil et calendrier), en gardant les actions propres à chaque rôle.

## CRM unique — retrait du front autonome CallVerify

La racine, /demo et les anciennes pages à hash montent désormais uniquement le portail et normalisent leur adresse vers /crm. L’ancien choix entre App et Portal était la cause de l’application séparée encore visible à la racine. Suppression des composants App.vue, Workspace.vue et de leur client API exclusivement historique ; titre HTML AMX. La connexion à profils existante est conservée selon la demande initiale. Retours OAuth et liens centraux invitation/récupération préservés ; les anciens jetons locaux ne sont pas convertis en identités centrales.

Le lot intégré est nommé Vérification des numéros dans la navigation administrateur Isolation : listes, import/aperçu/confirmation, Lookup explicite, résultats et exports. Il reste absent des autres rôles et d’Assurance ; l’API contrôle l’audience et le rôle, sans accepter une session administrative locale historique. Correction des collisions de routes GET/POST import/export qui masquaient des méthodes. Téléchargement des exports via le client métier authentifié, sans navigation vers un lien sans ticket.

Validation : 245 tests core dont 19 ignorés, 44 tests frontend, typage et build réussis (JS 482,33 kB). Tests des anciennes entrées et OAuth, quatre onglets, import/export synthétique, téléchargement et erreurs, refus de onze opérations pour six profils non autorisés et d’une session locale. Treize contrôles HTTP sur la recette vérifient racine unique et périmètres administrateur Isolation/setter/administrateur Assurance. Aucun fournisseur, appel ou Lookup réel exécuté ; aucun compte ou fichier métier supprimé. Revue visuelle à faire. [Détails et limites](CRM_ENTRYPOINT.md).

Limites : ancien front retiré, traitements/modèles et API backend historiques conservés pour compatibilité ; aucune migration des données ou fusion de comptes. La recette 5174 a été rechargée, les serveurs habituels sont préservés. Prochain lot : reprendre la répétition de centralisation des copies SQLite et la validation de restauration de la base commune.

## Recette volumineuse — données fictives dans une base commune séparée

Un générateur reproductible crée une nouvelle base PostgreSQL locale de recette, migre les trois schémas et remplit les parcours Assurance/Isolation par ORM. Aucun reset ni écrasement d’un jeu existant : nouveau dossier privé vide, nom de base aléatoire réservé, manifeste synthetic/disposable et refus de second remplissage. Volume paramétrable de 40 à 20 000 prospects par espace, 5 000 par défaut. Noms/adresses marqués Démo, courriels example.invalid et téléphones à indicatif régional invalide 000 ; aucune fausse preuve Lookup ou observation fournisseur.

Le jeu local créé contient 10 000 prospects, 2 500 rendez-vous passés/futurs avec annulations et résultats manquants, 956 comptes rendus, 3 334 tâches en retard/à venir/terminées, 10 000 notes et 10 000 résultats d’appel déclarés. Six campagnes Isolation. Vingt-deux comptes et 33 appartenances couvrent administrateur, dix setters dans les deux espaces, cinq conseillers Assurance, cinq closers Isolation et le client Isolation unique. Qualifications et C2 distincts, instantanés figés, attributions et liens de rappel conservés.

Un lanceur dédié expose la recette sur localhost:5174/crm et les API sur 8190/8191/8100, sans repli vers les serveurs actuels. Refus des ports occupés, cookies portail distincts, arrêt des seuls processus enfants. Le lanceur ne charge pas .env et filtre les variables héritées : aucun secret NEWT/Twilio/SMTP/OAuth, Lookup désactivé, courriels en mémoire, aucun worker externe ni poste téléphonique connecté. Manifestes, identifiants, données et journaux restent hors Git. Voir [le guide de recette](DEMO_DATA.md) et le fichier privé ACCES.txt.

Validation : cinq tests dédiés dont recette réelle PostgreSQL 18 à 120 prospects par espace, reprise refusée, intégrité des liens, rôles, scénarios et environnement. Suite core : 241 tests dont 19 ignorés ; portail complet : 221 tests dont 11 ignorés ; typage et build Vue réussis, avertissement bundle >500 kB conservé. Dix-huit lectures HTTP réussies via le proxy démo couvrent connexion, tableaux de bord et listes des cinq rôles sur le jeu volumineux. La CI PostgreSQL 17 rejoue le générateur. Revue visuelle à faire ; aucun appel, message ou rendez-vous externe réel lancé.

Limites : données synthétiques relatives à la date de génération, pas une simulation de fournisseur ni un test de charge concurrent. Aucun transfert des fichiers SQLite habituels, aucune bascule. Prochain lot : répétition du transfert de copies SQLite vers une autre cible commune, comparaison des données puis sauvegarde/restauration avant de considérer une bascule.

## Base commune — cible PostgreSQL jetable et séparation des schémas

La commande `scripts/crm_common_db.py` crée une nouvelle base de recette locale et trois schémas avec rôles distincts et mots de passe aléatoires conservés hors Git. Toute base/rôle existant, destination non privée, réutilisation ou nom hors préfixe de recette est refusé. Les services peuvent sélectionner explicitement leur schéma PostgreSQL via `CRM_DB_SCHEMA`, validé contre leur identité ; la configuration actuelle sans ce réglage est inchangée. Les privilèges publics de connexion, création de schéma et tables temporaires sont retirés sur cette cible.

Validation : cinq tests, dont une recette PostgreSQL 18 réelle avec les migrations des trois services dans une base unique, séquences et opérations locales, refus de lecture/écriture/création interschémas, créations publiques/temporaires, rôles et bases. Suite core : 236 tests, dont 18 ignorés ; contrôles de schéma et absence de modification des sources. Recette PostgreSQL 17 ajoutée à la CI. Aucun appel, message ni fournisseur sollicité ; aucun service CRM courant arrêté.

Limites : cible vide uniquement ; données existantes non transférées, bases courantes inchangées. Rôles de recette autorisés à migrer leur propre schéma, sans séparation migrateur/applicatif de production. Import, comparaison des données, références polymorphes, sauvegarde/restauration commune et bascule restent à réaliser. Voir [le plan](DATABASE_CENTRALIZATION.md). Prochain lot demandé : gros jeu de données fictives cohérent dans les deux espaces de recette, avec rendez-vous, rappels, résultats et comptes par rôle, sans connexion fournisseur réelle.

## Préparation de la base commune — audit SQLite en lecture seule

Un nouvel outil `scripts/crm_db_audit.py` contrôle les trois sources locales sans les modifier : intégrité et clés étrangères, inventaire et empreintes de structure, migrations attendues, références aux identités centrales et sources métier des appels/calendriers selon l’espace. Les références sans clé étrangère sont classées explicitement ; les exclusions polymorphes restent signalées comme non vérifiées. Un rapport agrégé hors Git expose les blocages sans lignes métier ni secrets. Refus des sources absentes/identiques, des liens et de tout écrasement. Codes 0 (périmètre contrôlé sans problème), 2 (blocages avec rapport), 1 (audit impossible). `migration_ready` reste toujours false, même avec la déclaration opérateur `--quiesced`.

L’audit local du 22 octobre compte 22 tables portail, 29 Assurance et 33 Isolation ; 36 contrôles d’identités et deux contrôles de sources, sans blocage détecté dans ce périmètre. Neuf noms de tables sont communs à plusieurs bases et doivent conserver leurs copies distinctes. Les services sont restés actifs : les instantanés sont cohérents séparément, sans transaction commune. Aucune copie vers PostgreSQL ni bascule effectuée ; les trois bases actuelles restent distinctes.

Le [plan de centralisation](DATABASE_CENTRALIZATION.md) décrit la cible proposée : une base PostgreSQL, trois schémas et rôles distincts, portail comme autorité d’identité, conservation des identifiants et historiques. La configuration, le transfert, les contrôles PostgreSQL, les références polymorphes/JSON, les médias et la restauration restent à réaliser et à éprouver avant migration.

Validation : huit tests dédiés ; suite core complète de 231 tests réussie, dont 17 ignorés. Contrôles WAL, intégrité, absence de fuite des valeurs et refus d’écrasement couverts. Aucun appel, accès fournisseur, arrêt de service ou changement de configuration. Prochain lot : préparer une cible PostgreSQL isolée pour répéter la centralisation et vérifier les permissions avant toute bascule.

## Historique Phonetico en fiche — consultation sortante filtrée

Les fiches Setter Assurance (Appel et rappels et activité du dossier) et Isolation (Fiche et suivi) proposent une consultation manuelle du journal Phonetico. Choix de sept dates maximum sans futur, en heure de Montréal, pagination de 25 lignes, date/heure locale et durée brute. Aucune lecture automatique au montage, aucun appel, ni commande d’enregistrement/DTMF/raccrochage. Le journal fournisseur reste distinct des déclarations du setter, sans conversion en humain décroché, validité de ligne ou résultat commercial. L’unité de Duration n’étant pas confirmée, elle reste explicitement brute.

La fiche métier émet une preuve de lecture de 60 secondes, signée pour le setter, l’espace, la ressource, la révision et le numéro actuel normalisé. Cette preuve ne peut pas autoriser un appel. Le portail exige un setter actif et prend son poste dans l’association centrale, pas dans une saisie navigateur. Les API métier vérifient l’accès avant et après lecture fournisseur ; une fiche modifiée ou réattribuée pendant la lecture refuse la réponse. En Assurance, le périmètre de contacts reste la liste partagée existante des setters, mais chaque compte consulte uniquement les lignes de son propre poste. En Isolation, l’affectation du prospect est nécessaire. Conseillers, closers, clients et administrateurs n’utilisent pas cet historique personnel.

Le rapprochement accepte seulement From égal au poste courant et To égal au numéro actuel de la fiche au format nord-américain. Il exclut les lignes hors dates, antérieures à la dernière association du poste, les dates sans instant interprétable et les autres postes/numéros. Cela évite de livrer les appels d’un ancien titulaire du poste. Les fiches ayant le même numéro peuvent correspondre aux mêmes lignes : il s’agit d’un rapprochement par poste/numéro, pas d’une preuve de campagne d’origine. Aucun rapprochement entrant ou avec un ancien numéro de fiche n’est inventé. Les heures répétées/inexistantes au changement d’heure ne sont pas devinées.

La lecture 511 reste bornée et à hôte/fonction fixes, HTTPS sans redirection, 1 Mio et 10 000 lignes maximum ; filtrage avant pagination. Aucun rapport global, description, DNID, montant ou numéro tiers n’est renvoyé ou persisté. L’audit conserve uniquement ressource, dates, nombre de lignes rapprochées et page. Les erreurs fournisseur restent indisponibles, pas des historiques vides réussis. Quota existant de cinq lectures/minute par utilisateur et verrou global NEWT conservés. Le flag serveur NEWT_CDR_HISTORY_ENABLED, indépendant des appels et du diagnostic, est false par défaut, documenté dans .env.example et transmis par le compose CRM. Aucune configuration locale ou secret n’a été modifié ni recette réelle effectuée.

Validation : portail identité complet 221 tests (210 réussis, 11 ignorés), core complet 223 tests (206 réussis, 17 ignorés), 14 tests Assurance ciblés historique/commandes/interactions, 5 tests frontend historique/commandes. Contrôles double autorisation, suppression après révocation, poste/numéro, association temporelle, pagination, dates, erreurs, preuves distinctes, CSRF et périmètres. Typage Vue et build production réussis ; aucune migration manquante dans les trois services. Aucun appel ni lecture de journal réel. Revue visuelle en attente, navigateur Work désactivé ; avertissement Vite >500 kB conservé.

Limites : lecture non persistée et opt-in serveur ; la recette NEWT 511 réelle reste à effectuer après activation de ce réglage. Pas de son navigateur, d’auto-answer ni de rapprochement de campagne/commande unique (le journal confirmé ne fournit pas d’identifiant suffisant). Les dates antérieures à une réassociation sont volontairement exclues. La période affichée est rechargée à chaque page et peut évoluer chez le fournisseur. Prochain lot : préparer la centralisation physique des bases avec inventaire des liens et contrôles de migration avant toute bascule.

## Précisions Phonetico : contrat 244/245/511 confirmé

La réponse du support fournie par l’utilisateur confirme : 245 appelle d’abord le poste, puis compose le numéro extérieur après réponse ; Success confirme cette étape et non le décrochage du destinataire, Failure signale l’échec du rappel au poste (support : délai par défaut de 20 secondes). L’adaptateur accepte désormais le format confirmé Success/Failure,poste,numéro avec champs suivants vides, en plus de l’écho de corrélation déjà supporté. Poste et destination doivent correspondre exactement ; un écho non vide différent, des données supplémentaires ou une réponse malformée restent indéterminés. La commande conserve son transport HTTPS borné, sa prévention des doublons, son timeout explicite existant et aucune relance automatique. Aucun changement n’active les appels ni l’auto-answer ; _a=Y n’est pas envoyé. Le support annonce travailler sur le décrochage automatique NEWT Desktop, mais le « now working properly » ne suffit pas à attribuer ce correctif précisément au softphone et à son audio.

244 : R = Ringing (sonnerie du poste), C = On Call (en communication), H = On Hold (en attente). Les observations affichent désormais ces libellés confirmés ; elles ne prouvent ni humain au bout de la ligne ni validité du numéro. Une liste vide conserve disponibilité indéterminée.

511 : en-tête confirmé From, To, Description, DNID, Date, Time, Duration, Amount. Le diagnostic administratif reconnaît cet en-tête exact (après retrait d’espaces de bord), conserve le diagnostic sans données d’appel et annonce le fuseau America/Toronto. L’adaptateur de lecture peut décoder ce CSV avec guillemets/accents et convertir les dates locales en UTC en appliquant les décalages saisonniers Montréal ; une heure ambiguë/inexistante ou une date invalide reste sans instant déduit. Duration et Amount restent des valeurs brutes : le support n’a précisé ni unité ni sémantique et aucune preuve de décrochage n’en est déduite. Les rapports avec colonnes différentes restent non reconnus pour le mapping.

Validation : suite portail identité complète 212 tests, 201 réussis et 11 ignorés selon l’environnement ; 3 tests frontend des commandes d’appel, typage Vue et build production. Tests des réponses 245 confirmées et incohérentes, du CSV, des décalages saisonniers et des limites d’inférence. Aucun appel, aucun accès NEWT réel, aucune lecture de journal réel, aucune modification des secrets/configurations d’activation. Pas de migration nécessaire. Revue visuelle en attente, navigateur Work désactivé ; avertissement Vite >500 kB conservé.

Limites : cette livraison fiabilise le contrat fournisseur ; elle ne prétend pas livrer l’historique métier en fiche. La lecture filtrée par numéro/poste est désormais livrée ci-dessus ; sa recette fournisseur réelle reste à réaliser. Les variantes d’en-tête, la durée, les numéros entrants et la recette fournisseur réelle restent à contrôler. Les fonctionnalités d’appel ne sont pas testées en réel sans nouvelle demande explicite.

## Résultats d’appel déclarés et tâches de rappel Isolation

Depuis Mes prospects Isolation → Fiche, le panneau de droite propose les sept résultats : rendez-vous pris, répondeur, numéro invalide déclaré, appel coupé, pas intéressé, rappel demandé et injoignable, avec note facultative. Aucune saisie n’appelle Phonetico/Twilio, n’exécute Lookup ou ne modifie le numéro importé, sa validité technique ou le statut commercial existant. Le résultat reste une déclaration datée et attribuée à son auteur. « Rendez-vous pris » exige une visite existante non annulée du même prospect, autorisée pour le setter ; le bouton C2 ouvre le parcours de réservation existant, puis le setter actualise et lie sa réservation avant d’enregistrer le résultat. Aucun rendez-vous fictif n’est créé par la déclaration.

Le résultat Rappel demandé exige date et heure et crée atomiquement une tâche. Un rappel manuel peut aussi être créé depuis toute fiche, sans rendez-vous. Les horaires se saisissent dans un fuseau canadien et sont convertis en instants explicites ; les heures ambiguës/inexistantes sont refusées. Les tâches sont affichées en heure de Montréal, avec filtres ouverts, à venir, en retard, terminés et tous, et pagination. Le setter courant et l’administration peuvent modifier date/note d’une tâche ouverte et la terminer avec résolution obligatoire, sous révision. Chaque création, modification et clôture s’ajoute à l’historique interne de la fiche et à l’audit. Les événements d’appel et de tâche ne sont pas publiables au client via le partage des observations existant.

Les tâches suivent le prospect lors d’une affectation : le nouveau setter les reprend, le précédent perd lecture/écriture, le créateur et l’historique restent conservés. La prochaine échéance ouverte alimente le repère de rappel de la fiche ; les tâches restent ouvertes jusqu’à leur clôture, indépendamment d’un changement de qualification commerciale. Les anciennes dates de rappel sont reprises par la migration sans inventer leur créateur ni des notes. Les futures saisies de rappel via l’ancienne qualification créent aussi une tâche. Les compteurs et le filtre des prospects en rappel intègrent les tâches en retard. Un onglet Tâches de rappel est disponible pour setter/administrateur Isolation ; clients et closers n’y ont pas accès.

Validation : suite core complète, 221 tests exécutés dont 204 réussis et 17 ignorés selon SQLite/Windows ; 8 tests frontend sur résultat déclaré, conversion horaire, erreur gardant la saisie, création manuelle, clôture et shell. Vérifications des permissions, transferts, historique, migration, réservation autorisée, répétitions même après l’échéance et rollback transactionnel sur erreur d’audit. Typage Vue, build production, diff et absence de migration manquante validés. Migration 0017 appliquée après sauvegarde SQLite hors Git. Aucun appel, visite réelle, message ou notification externe lancé. Revue visuelle à faire, navigateur Work désactivé ; avertissement Vite >500 kB conservé.

Limites : résultats déclarés et tâches internes, sans détection automatique d’appel ni notification externe. La clôture d’une tâche ne réécrit pas le statut commercial. Les statistiques de visites ne comptent pas ces tâches comme rendez-vous. Les réservations restent dans le C2 ; l’historique des commandes fournisseur n’est pas encore fusionné à cette chronologie. La fermeture du panneau protège les saisies ; enregistrer avant de changer de module. Historique Phonetico désormais livré ci-dessus ; la centralisation physique de la base et la recette des connecteurs restent à poursuivre.

## Performances Isolation par semaine, setter et closer

La page Statistiques propose une semaine (lundi–dimanche) ou une période personnalisée de 366 jours maximum, avec choix du fuseau Toronto/Montréal, Vancouver, Halifax ou UTC. Les bornes correspondent aux jours locaux inclus et respectent les semaines de 167/169 heures au changement d’heure. L’interface démarre sur la semaine courante à Montréal ; les requêtes historiques sans fuseau conservent leur comportement UTC. Les filtres modifiés n’altèrent pas un rapport déjà affiché : il faut recalculer ; pagination et téléchargements utilisent ensuite ses critères appliqués.

Compteurs : rendez-vous réservés dans le périmètre, tenus, non tenus déclarés, ventes explicitement conclues, tenus sans vente conclue déclarée, tenus dont la vente reste non renseignée, résultats de tenue manquants, annulations, à venir et visites sans closer. Taux de présence = tenus / résultats de tenue renseignés. Taux de conclusion observé = ventes conclues / rendez-vous tenus, y compris ceux dont la vente reste à renseigner ; ces inconnus sont affichés séparément et ne deviennent pas des ventes perdues. Aucun dénominateur donne « Non calculable ». Exemple testé : 20 rendez-vous, 15 tenus, 5 non tenus et 5 ventes donnent 75 % de présence et 33,3 % de conclusion parmi les tenus.

Le client Isolation unique et l’administration comparent les groupes paginés par setter d’origine ou closer actuellement attribué, avec groupe « Non attribué ». Les totaux portent sur toute la période, pas seulement la page. Une réattribution déplace les visites et résultats courants dans le groupe du nouveau closer ; l’auteur historique du résultat reste dans l’audit. Ces rapports décrivent donc l’état actuel de la cohorte de rendez-vous, pas une photographie historique d’effectif. Le setter conserve son périmètre existant (ses réservations dont il conserve le prospect). Le closer accède à ses statistiques personnelles depuis son espace, limitées à ses visites actuellement attribuées, sans groupes ni noms de tiers. Les autres API restent fermées au closer.

Exports Excel et CSV : toutes les lignes du regroupement affiché (limite 5 000 groupes), même au-delà de la pagination ; feuille Synthèse puis Par setter ou Par closer, intitulés français, dates/fuseau et définitions des calculs. Aucun téléphone, qualification personnelle ou note libre de prospect. Protection contre les formules dans les noms conservée, téléchargements audités. Une semaine et des dates personnalisées simultanées, fuseau inconnu, groupe invalide et bornes hors limites sont refusés.

Validation : suite core complète, 209 tests exécutés dont 192 réussis et 17 ignorés selon SQLite/Windows ; 10 tests frontend (statistiques, export selon filtres appliqués, pagination, erreur sans anciennes données, résultats closer et shell). Typage Vue, build production et absence de migration manquante validés. Aucune migration nécessaire pour ce lot, aucun appel ni rendez-vous réel créé. Revue visuelle encore à faire, navigateur Work désactivé ; avertissement Vite >500 kB conservé.

Les résultats d’appel déclarés et rappels Isolation sont désormais livrés ci-dessus. Restent l’historique fournisseur, la centralisation physique de la base, la recette externe des connecteurs et la revue des interfaces avec l’utilisateur.

## Espace closer Isolation, attribution et résultats corrigibles

Le rôle Closer est disponible dans l’administration et les invitations Isolation, distinct du client Isolation unique. Son espace affiche uniquement ses visites attribuées, leur créneau/fuseau, le setter d’origine, la copie C2 et le résultat. Il n’accède ni à la file générale des prospects, ni aux vérifications techniques, ni aux visites d’un autre closer, ni aux API historiques client/setter. Aucun nouveau compte de recette n’a été créé.

Depuis une visite, le client autorisé et l’administrateur choisissent un closer actif dans l’annuaire paginé et motivent son attribution/réattribution. Une attestation signée de 120 secondes lie acteur, visite et closer ; la mutation du service Isolation vérifie aussi le périmètre et la révision. Le nom est celui du compte authentifié, pas une identité libre saisie dans le résultat. Une réattribution retire immédiatement les prochaines lectures/écritures du précédent closer dans le service, tout en conservant le résultat et son auteur historique. La contrainte du client Isolation unique reste inchangée.

Après la fin d’une visite non annulée, le closer attribué déclare explicitement rendez-vous tenu Oui/Non et vente conclue Oui/Non, avec note facultative. Une vente conclue exige un rendez-vous tenu. Les anciens résultats restent avec vente Non renseignée ; un ancien intérêt n’est jamais transformé en vente. Chaque correction exige la révision et un motif, conserve avant/après, auteur et date dans l’audit, et reste consultable dans l’historique du closer et l’historique administrateur existant. L’idempotence empêche de dupliquer une même soumission. Le résultat courant reste visible dans les parcours client et setter ; leurs droits existants sont conservés.

Validation : suites complètes core (200 tests, 183 réussis, 17 ignorés SQLite/Windows) et portail identité (206 tests, 195 réussis, 11 ignorés selon l’environnement), 12 tests frontend (saisie closer, erreur conservant le brouillon, qualification ancienne, C2/réservation et shell), typage Vue et build production. Migration 0016 appliquée après sauvegarde SQLite hors Git, aucune migration manquante core/portail, diff sans erreur. Aucun appel, visite réelle, invitation ou message externe lancé. Revue visuelle à effectuer, accès navigateur local désactivé dans Work ; avertissement Vite >500 kB conservé.

Limites : le client/administrateur attribue après réservation ; le setter ne choisit pas un closer à la création. L’agenda externe reste celui du client Isolation configuré, sans nouvelle synchronisation personnelle du closer. Les contrôles d’activation d’un compte sont ceux des tickets existants à expiration courte. Les ventilations closer, ventes et taux de conclusion sont désormais livrés dans le lot de performances décrit ci-dessus. La base physique commune reste à réaliser.

## Formulaire C2 Isolation et copie conservée à la réservation

Depuis Mes prospects Isolation, l’action calendrier ouvre Visites et formulaire C2 dans le panneau de droite. Le setter affecté et l’administrateur peuvent enregistrer un brouillon avec nom/prénom, téléphone, adresse, ville, code postal canadien, grenier accessible Oui/Non/Non renseigné, coût mensuel d’électricité facultatif, année de construction et âge. La nouvelle réservation exige tous ces champs sauf l’électricité ; zéro et Non restent des réponses explicites. Contrôles : âge 0–120, construction 1600–année courante, électricité positive ou nulle à deux décimales, syntaxe du téléphone et du code postal. Ce contrôle de saisie ne prouve pas la joignabilité et ne déclenche pas Lookup.

La date et l’heure se choisissent en heure locale avec durée et fuseau canadien. Les horaires ambigus ou inexistants sont refusés. La réservation attend l’enregistrement du C2 et sa nouvelle révision, puis conserve les preuves, contrôles de disponibilité, attribution setter et campagne existants. Chaque visite reçoit une copie C2 datée, visible dans le détail pour le client autorisé et le setter de son périmètre. Cette copie ne change pas lors d’une modification du brouillon, d’un report, d’une annulation ou d’une répétition idempotente. Les anciennes visites conservent explicitement l’absence de copie et restent reportables selon les droits existants.

Le brouillon reste interne au parcours Isolation ; l’espace client accède à la copie via ses visites, pas au brouillon. L’API historique de vérification n’expose pas ce nouveau champ et ne permet pas de contourner sa validation. Les résultats techniques, le téléphone importé et le statut commercial restent distincts des coordonnées déclarées dans le C2. Les écritures utilisent la révision du prospect et un audit transactionnel ; conflit ou réattribution refusent l’écrasement. La fermeture du panneau demande confirmation pour un C2 modifié, et un échec de sauvegarde conserve la saisie.

Validation : 192 tests backend exécutés, 175 réussis et 17 ignorés selon l’environnement SQLite/Windows ; contrôles des droits, conflits, validation, copie, historique, résultats client, statistiques et sauvegardes existantes. Les tests ont utilisé un répertoire temporaire dans private-media pour contourner les droits du répertoire temporaire sandbox Windows. 13 tests frontend sur le C2, son enchaînement avec la réservation, le calendrier et le panneau ; typage Vue et build production réussis. Migration 0015 appliquée localement après sauvegarde SQLite hors Git, aucune migration manquante. Aucun appel ni visite réelle créé. Revue visuelle en attente, navigateur local désactivé dans Work ; avertissement Vite de taille de bundle conservé.

Limites : copie consultable dans le CRM, sans ajout d’informations C2 dans Google/Microsoft ni envoi de message. Le brouillon ne remplace pas le téléphone importé utilisé par la vérification technique. La navigation vers un autre module n’est pas bloquée par ce formulaire ; enregistrer le brouillon avant de changer de page. Pas de reprise fictive des anciennes visites. Les rôles/résultats closer, les ventes conclues, les statistiques Isolation demandées et la base physique commune restent à livrer. Suivi closer désormais livré ci-dessus ; statistiques hebdomadaires/ventes et base physique commune restent à livrer.

## Statuts métier des rendez-vous Assurance

Les listes, fiches et calendrier distinguent Planifié, Reprogrammé, Rendez-vous fait, Absent, Non effectué — autre motif, À renseigner et Annulé. Le résultat réel prime sur un ancien report ; un rendez-vous passé sans compte rendu reste à renseigner. Le conseiller choisit explicitement le résultat, sans présélection de présence. Toute absence ou non-réalisation exige une note et conserve le suivi existant. Les résultats restent immuables et les répétitions identiques idempotentes ; les droits et contrôles de révision existants sont conservés.

Chaque report conserve un compteur et sa date, sans altérer la qualification transmise. La migration reprend uniquement les reports attestés par l’audit ; les anciens comptes rendus négatifs restent « autre motif », même si leur note évoque une absence. L’historique du contact affiche l’absence déclarée. Les statistiques et exports CSV/Excel ajoutent les absences déclarées et les autres non-effectués, tout en conservant le total des non-effectués. Les filtres métier sont distincts du statut technique historique.

Validation : 44 tests backend sur les statuts, filtres, autorisations, réservations, comptes rendus, statistiques et exports ; contrôles complémentaires de chronologie. 13 tests frontend, typage Vue et build production réussis. Migration 0026 appliquée localement après sauvegarde SQLite hors Git ; aucune migration manquante. Aucun appel ni rendez-vous réel créé. Revue visuelle encore à faire, accès navigateur local désactivé dans Work. Avertissement de taille du bundle Vite conservé.

Limites : Assurance uniquement. Les corrections d’un compte rendu déjà enregistré restent soumises au parcours d’historique existant ; aucune réécriture silencieuse. Le taux effectué existant garde son dénominateur des comptes rendus renseignés et ne prétend pas remplacer les futures statistiques Isolation. Formulaire C2 Isolation désormais livré ci-dessus ; résultats closer et statistiques demandées restent à réaliser.

## Qualification Assurance dédiée et copie transmise au conseiller

Le formulaire Assurance est distinct des champs personnalisables : âge (0–120), profession et situation matrimoniale selon les choix demandés, enfants/propriétaire/fumeur/conseiller existant avec Oui/Non/Non renseigné, assurances multiples, notes complémentaires et notes utiles au conseiller. Nom/téléphone/courriel restent dans les coordonnées. Les réponses inconnues ne sont pas converties en Non. Aucune assurance connue est exclusive des autres choix, les doublons et choix inconnus sont refusés. Les champs restent facultatifs tant qu’aucune règle métier de complétude obligatoire n’a été définie ; un formulaire partiel est conservé comme tel.

La qualification est enregistrée avec verrou et révision de contact, audit et protection du brouillon. Passer à la réservation ou la confirmer enregistre la qualification modifiée ; un échec bloque le parcours. Chaque nouvelle réservation conserve une copie datée des coordonnées et de tous les champs du formulaire. Le conseiller autorisé la lit depuis son rendez-vous, ou la dernière copie de ses propres rendez-vous depuis la fiche. Les notes internes et champs personnalisés non partagés ne sont jamais copiés. Une modification de fiche ultérieure ne change pas une transmission précédente ; reports, annulations et répétitions idempotentes préservent la copie. Les anciens rendez-vous affichent explicitement l’absence de copie, sans récupération rétroactive du brouillon actuel.

Validation : 42 tests backend ciblés réussis (qualification, périmètres conseiller, instantané, conflits, réservations, partages existants, contrôles calendrier et rappels), 10 tests frontend réussis (qualification, résultat d’appel, commandes et panneau), typage Vue et build production. Migration 0025 appliquée localement après sauvegarde SQLite hors Git ; aucun schéma manquant détecté. Aucun appel, rendez-vous de recette, e-mail ni notification externe envoyé. Revue visuelle à faire : accès navigateur local désactivé dans Work. Avertissement Vite de taille du bundle conservé (>500 kB).

Limites : transmission dans l’espace CRM du conseiller ; pas d’envoi par courriel ni de copie des informations personnelles dans la description Google/Microsoft. Les synchronisations calendrier existantes conservent leur configuration et leur recette externe reste à faire. Les statuts métier de présence/absence sont livrés ci-dessus ; le formulaire C2 Isolation reste à réaliser. La plateforme n’est pas encore centralisée dans une seule base physique.

## Résultats d’appel et rappels indépendants d’un rendez-vous — Assurance

La fiche Setter propose l’onglet Appel et rappels : sept résultats métier avec note facultative, rappel daté en heure de Montréal lorsque demandé, création manuelle d’un rappel à tout moment. « Rendez-vous pris » ouvre la qualification existante ; le résultat est enregistré après la réservation effective et lié à ce rendez-vous. Si l’enregistrement du résultat échoue après réservation, retour sur sa saisie pour réessayer sans réserver de nouveau. Ce parcours ne déclenche aucun appel et ne prétend pas détecter le décrochage. Le numéro invalide déclaré par le setter n’écrase pas Lookup.

Les rappels sans RDV et les suivis existants figurent ensemble dans Mes tâches et dans l’historique du contact. Le setter peut modifier note/priorité/date d’une tâche ouverte de son périmètre et la terminer avec résolution. Les rappels à venir et en retard, les notifications et la génération périodique restent compatibles. L’historique conserve les résultats et notes, les rappels et leur résolution ; les opérations sont auditées. Les résultats d’appel sont internes et propres au setter, l’administration garde son accès. Idempotence des créations, verrou de fiche et révision pour les écritures, clôture et modifications contrôlées.

Validation : 61 tests backend réussis (5 tests PostgreSQL ignorés sur SQLite), 7 tests frontend réussis, typage Vue, build production et absence de migration manquante. Migration 0024 appliquée localement après sauvegarde SQLite dans private-media. Aucun appel, notification externe ou rendez-vous de recette lancé. Contrôle visuel non réalisé sur ce lot : l’accès au navigateur local est désactivé dans les réglages Work. Le build émet désormais un avertissement de taille du bundle (>500 kB), sans erreur de compilation.

Limites du lot initial : Assurance ; qualification et partage ont depuis été ajoutés dans la livraison décrite ci-dessus. C2 Isolation, closer, statistiques supplémentaires et base commune restent à réaliser. Les résultats restent des déclarations et ne remplacent pas les états fournisseur. Le résultat RDV pris ouvre désormais le formulaire Assurance dédié. L’historique des commandes fournisseur n’est pas encore fusionné à cette chronologie. Les statistiques de rendez-vous restent un cohort de RDV et ne comptent pas les rappels indépendants ; le tableau des tâches et le compteur de l’accueil les incluent.

## Nouveau périmètre métier — précisions du 22 octobre 2026

Premier lot livré : résultats d’appel déclarés et rappels manuels Assurance. Les résultats sont distincts des états techniques Lookup/Phonetico. Les tâches acceptent désormais un contact sans rendez-vous ; les tâches existantes liées à un rendez-vous sont conservées.

Suivi des lots :
- Qualification Assurance dédiée : livrée dans la section ci-dessus.
- Transmission contrôlée au conseiller : livrée dans le CRM avec copie datée. Présence/absence/annulation/report : livrés dans le lot des statuts métier ci-dessus, avec les preuves et transitions autorisées.
- Formulaire Isolation C2 distinct : livré ci-dessus avec brouillon et copie datée à la réservation.
- Espace et permissions closer Isolation : livrés ci-dessus, attribution contrôlée et résultats corrigibles avec historique.
- Statistiques Isolation par semaine/période, setter et closer : livrées ci-dessus avec compteurs explicites, inconnus séparés, taux et exports. Exemple 5/15 = 33,3 %.
- Centralisation physique : les services utilisent actuellement des bases distinctes (portail, Assurance, Isolation). Préparer puis vérifier une migration vers une base commune en préservant identités, liens, données et périmètres. Ce point n’est pas livré.
- Résultats d’appels et rappels Isolation : livrés ci-dessus. Compléter ensuite la chronologie des commandes d’appel fournisseur. Les campagnes silencieuses restent désactivées et aucun appel de recette n’est autorisé par cette évolution.


## Tableau des tâches Setter Assurance

Page Mes tâches reprise selon la référence : trois colonnes À traiter, En retard et Clôturées, cartes sans photos avec prospect, priorité en français, échéance, signalement et rendez-vous source. Défilement interne par colonne et chargement de 25 cartes supplémentaires. Panneau bleu d’avancement calculé sur les tâches visibles selon les filtres, volumes par priorité et accès aux rendez-vous. Aucun statut « en cours » ni pourcentage d’avancement par tâche inventé ; une tâche reste ouverte jusqu’à sa clôture justifiée.

Le détail s’ouvre à droite avec le motif complet, le dernier signalement et la résolution conservée. Clôture avec révision et justification obligatoire, confirmation visuelle, actualisation du tableau et protection du brouillon à la fermeture. Recherche serveur par prospect/motif et filtre de priorité appliqués à toutes les colonnes et au résumé. Compteurs calculés sur l’ensemble des résultats, indépendamment des pages de cartes. Les règles, réattributions et réouvertures administrateur restent dans leur parcours existant.

Validation : 18 tests backend réussis sur le tableau et les opérations de tâches ; 3 tests de concurrence réservés à PostgreSQL ignorés sur SQLite. Contrôles des périmètres setter, des colonnes exclusives, des filtres, de la pagination et de la clôture. Typage Vue, build production et revue navigateur bureau/mobile avec filtre de priorité. Le compte de revue ne contient aucune tâche : les cas renseignés et la clôture sont vérifiés dans la base de tests uniquement. Aucun appel, rendez-vous, tâche ou message réel créé pour la revue.

Limites : présentation Setter Assurance uniquement ; Isolation n’a pas de module de tâches équivalent livré ici. Pas de création manuelle ni de glisser-déposer : les tâches restent générées par les suivis de rendez-vous existants et changent de colonne selon leur échéance ou leur clôture. Les compteurs sont rafraîchis à la demande et après clôture. La prochaine reprise demandée par l’utilisateur concerne le panneau des prospects ; recette globale et revue administrateur restent à poursuivre.

## Calendrier mensuel Setter Assurance et Isolation

La page Rendez-vous/Visites Setter reprend la référence fournie : grille lundi-dimanche, navigation mensuelle, retour à aujourd’hui, repères corail, cartes pastel, recherche locale, filtre de statut et choix du fuseau canadien. Un clic sur un événement ouvre son détail dans le panneau commun à droite ; au-delà de trois événements par jour, « autres » ouvre la liste complète. Les reports/annulations continuent d’utiliser les commandes existantes, avec motif, révision et contrôles d’accès. Le report Assurance dispose de champs de date/heure locale et refuse les horaires ambigus ou inexistants. Le bouton Réserver guide vers la fiche prospect pour conserver le choix du conseiller et les contrôles métier.

Les API Assurance et Isolation acceptent une fenêtre de chevauchement bornée à 62 jours avec instants explicites. Le calendrier charge toutes les pages du créneau affiché ; une erreur n’est pas présentée comme un calendrier partiel complet. Une ancienne réponse ne remplace pas le mois courant. Les événements de plusieurs jours et ceux se terminant à minuit sont répartis selon le fuseau affiché. Les périmètres de visibilité restent appliqués avant filtrage.

Validation : 15 tests de rendez-vous Assurance, 12 de visites Isolation et 8 tests frontend (dates, heure d’été/hiver, chevauchements, chargement de 60 événements paginés, réponse périmée, erreur et panneau latéral), typage Vue, build production. Revue navigateur Assurance/Isolation, mois suivant/aujourd’hui, journée vide, entrée de réservation et présentation mobile. Aucun appel ni rendez-vous réel créé. Le compte de revue n’a pas de rendez-vous ; la répartition des événements et leur pagination sont couvertes par les données synthétiques des tests, pas par une réservation de recette.

Limites : ce nouveau calendrier concerne le rôle Setter ; les parcours administrateur, conseiller et client restent conservés. Il affiche les rendez-vous internes, sans prétendre afficher les occupations externes Google/Microsoft ; leur contrôle reste celui de la réservation existante. Recherche limitée au créneau chargé. Pas de déplacement par glisser-déposer. La réservation complète depuis le calendrier reste orientée vers la fiche prospect ; recette externe et autres pages à revoir avec l’utilisateur.

## Accueil Setter : cartes pastel et vue opérationnelle

Refonte de l’accueil Setter Assurance et Isolation suivant la référence fournie : fond doux, grandes cartes pêche/bleu/lilas, commandes noires arrondies, raccourci violet et panneaux plus légers. Navigation AMX conservée. Les cartes ouvrent les prospects, les tâches/rappels et l’agenda. Les trois prochains rendez-vous disponibles sont affichés avec date, fuseau et statut ; les rappels et notifications restent accessibles dans leur volet dépliable.

Assurance : graphique alimenté par l’API de statistiques existante, sur les 30 derniers jours selon la date du rendez-vous en UTC, avec volumes effectués/non effectués/annulés/à venir et nombre de comptes rendus. Aucune tendance, mesure IA ou donnée inventée. Les rendez-vous passés sans compte rendu ne sont pas assimilés à des rendez-vous effectués. Isolation conserve ses indicateurs disponibles et son agenda sans graphique Assurance. Chargement, absence de données et erreurs avec relance sont distingués.

Validation : typage Vue et build production, contrôle visuel bureau et mobile sur le compte Setter local. Aucun appel, rendez-vous ou message réel envoyé. Les accueils administrateur/conseiller/client ne sont pas modifiés. La recette métier globale et la reprise des autres pages restent à réaliser suivant les retours de l’utilisateur.

## Panneau latéral commun et fiche prospect guidée

Composant SidePanel réutilisable pour les futures fiches/formulaires : ouverture à droite, contexte de page visible, en-tête et actions fixes, fermeture contrôlée et Échap protégé pendant les opérations, défilement interne, format mobile et animation réduite selon les préférences. La fiche prospect utilise trois onglets Coordonnées, Qualification et Rendez-vous ; les saisies restent montées pendant les changements d’onglet. Les champs complémentaires vides et l’historique de rendez-vous vide ne prennent plus de place. Sans conseiller attribué, un encart remplace le formulaire de réservation inutilisable. Une fermeture avec note, document ou qualification non enregistrés propose de rester ou d’abandonner ces saisies.

Validation ciblée : typage Vue, tests du cycle ouverture/fermeture du panneau et des commandes d’appel, revue visuelle navigateur et abandon d’un brouillon local non enregistré. Aucun appel ni rendez-vous réel déclenché. La recette métier globale reste reportée ; les autres modales seront reprises page par page suivant ce modèle (docs/UI_PATTERNS.md).

## Filtre de statut prospects

Suppression du double encadrement causé par les styles globaux du sélecteur. Une seule bordure, flèche alignée à droite et indicateur de focus autour du contrôle complet. Contrôle du diff effectué ; recette approfondie reportée.

## Quatre prospects par ligne

Lorsqu’un seul statut est visible, sa grille affiche quatre cartes par ligne sur grand écran (>1200 px), trois jusqu’à 1200 px, deux jusqu’à 1000 px et une jusqu’à 600 px pour préserver la lisibilité. Contrôle du diff effectué ; recette approfondie reportée.

## Largeur adaptative des cartes prospects

Les statuts visibles occupent la largeur disponible. Lorsqu’un seul statut est visible, ses cartes se répartissent horizontalement dans une grille adaptative, puis passent à la ligne ; sur mobile elles restent en une colonne. Le défilement et le chargement par lots de 25 sont conservés. Recette approfondie toujours reportée.

## Colonnes prospects vides masquées

Les colonnes sans prospect ne s’affichent plus. Tous les statuts restent sélectionnables dans le filtre et disponibles dans la fiche. Les erreurs de chargement restent visibles pour permettre de réessayer ; une recherche sans résultat affiche un message unique. Recette approfondie toujours reportée à la demande de l’utilisateur.

## Prospects Setter Assurance : colonnes et fiche modale

Prospects présenté en cartes sans photos, groupées par les statuts configurés, avec recherche, filtre et pagination par colonne. Actions Modifier et Préparer l’appel à côté de chaque numéro. La modale prend automatiquement la fiche en charge, conserve la sauvegarde et la libération du verrou, et ouvre la réservation avec choix parmi les conseillers attribués, date/heure locale, durée et fuseau. Les heures inexistantes ou ambiguës du changement d’heure sont refusées ; les conflits d’agenda restent contrôlés par le serveur. Le mode appel ouvre la préparation existante et exige une confirmation avant envoi ; aucun appel n’est lancé automatiquement. La modale reste disponible pour saisir les informations pendant l’échange, sans prétendre détecter sonnerie ou décrochage.

Limites : cette reprise concerne Assurance ; Isolation conserve son parcours. Le compte setter.visite n’a aucun conseiller attribué et ne peut pas réserver tant que cette attribution n’est pas configurée. La publication Google/Microsoft nécessite les connexions et réglages de synchronisation existants. Aucun appel ni rendez-vous réel créé. Vérifications approfondies et recette de bout en bout reportées à la demande de l’utilisateur ; contrôle de compilation uniquement pour garder la page ouvrable.

## Accueil Setter : présentation et accès directs

Conversations retiré du menu et de l’en-tête Setter. Accueil dédié aux setters Assurance et Isolation : bienvenue, cartes pastel avec indicateurs réels et liens vers prospects/tâches, prochain créneau, actions principales et agenda. Les rappels et notifications Assurance restent disponibles dans un volet repliable. Les autres rôles conservent leur accueil. Vérifications : connexion et accès aux prospects dans le navigateur, ouverture des suivis, revue desktop/mobile, typage et build, tests des espaces. Aucun appel ni envoi de message déclenché. La prochaine page attend le retour de l’utilisateur.

## Couleur du bloc logo Setter

Fond du logo AMX aligné sur le bleu nuit de la barre latérale (#112330), texte blanc et sous-titre éclairci. Sur ordinateur, le bloc occupe exactement la largeur du menu (248 px) et toute la hauteur de l’en-tête. La version mobile conserve un bloc compact.

## Cadre de navigation Setter selon la référence utilisateur

Barre blanche sur toute la largeur avec marque AMX, accès à la liste des prospects, raccourci vers les tâches et profil. Menu bleu nuit, sélection bleue, statistiques séparées ; menu mobile et choix d’espace dans le profil uniquement pour les comptes ayant plusieurs accès. Appels, conversations et aide sans page dédiée restent désactivés et explicités par leurs libellés. Aucun compteur fictif ni appel déclenché. Les interfaces des autres rôles et le contenu des pages ne sont pas refondus par ce lot. Connexion Setter et rendu desktop contrôlés dans le navigateur local ; typage, build et tests des espaces contrôlés. La suite attend la validation de l’utilisateur, page par page.

## Administration : parcours des invitations

Formulaire ouvert à la demande, annulation avec effacement des champs, rôles traduits, badges d’état et actions avec icônes et libellés accessibles. Actualisation, états vide/erreur/chargement et pagination bloquée pendant les requêtes. Les messages distinguent l’enregistrement de la mise en file d’envoi ; aucune garantie de réception n’est affichée. Aucun e-mail de recette envoyé. Revue visuelle et test réel d’envoi restant à effectuer. Prochaine reprise : attribution des postes téléphoniques.

## Administration : organisation des utilisateurs et accès

Séparation en rubriques Utilisateurs, Invitations, Postes téléphoniques et Journal des accès. Une seule rubrique est montée à la fois ; les modules annexes ne sont plus chargés systématiquement sous la liste. Le sélecteur d’espace reste commun et limité aux espaces administrés. En-tête unique, barre de recherche, tableau et badges harmonisés. Création, association, modification des rôles et suspension conservent leurs contrôles existants. Les formulaires internes des invitations/postes et les autres paramètres restent à revoir ; la refonte globale de l’administration n’est pas déclarée terminée. Validation visuelle réelle restant à effectuer.

## Refonte de l’écran Opportunités Assurance

En-tête compact sans titres englobants en double, contexte Assurance et compteur global signalant les résultats partiels en cas d’erreur. Colonnes à défilement vertical indépendant dans un tableau à défilement horizontal accessible au clavier ; cartes compactes et ouverture de fiche protégée des clics simultanés. Recherche serveur et pagination par étape conservées. Aucun glisser-déposer ni appel ajouté. Revue visuelle réelle restant à effectuer, l’accès navigateur Work étant désactivé lors de cette livraison. À poursuivre : refonte de l’administration (utilisateurs, accès et paramètres), puis revue globale des écrans restants.

## Refonte de la liste Contacts Assurance

En-tête compact propre à Contacts, suppression des titres et cartes englobantes en double, onglet de liste, barre d’actions avec recherche et actualisation, compteur et tableau plus dense. Le filtre de statut passe dans un panneau latéral modal natif avec application explicite, annulation et retrait du filtre actif. Import et fiche contact restent accessibles avec leurs permissions existantes. Ce lot concerne Contacts Assurance, pas l’ensemble des écrans CRM. Validation visuelle dans le navigateur non réalisée : l’accès local au navigateur est désactivé dans les réglages Work.

## Vue Opportunités Assurance

Tableau en colonnes suivant les statuts commerciaux configurés, y compris les étapes archivées. Recherche serveur commune, compteurs par étape et pagination indépendante de 25 contacts avec « Afficher plus ». Les cartes ouvrent la fiche existante : les changements de statut conservent sa prise en charge, sa justification et ses contrôles de version. Les permissions restent celles des contacts (dont le périmètre conseiller). Aucun montant, glisser-déposer ou changement automatique de statut. Les colonnes se chargent avec trois requêtes simultanées maximum et présentent leurs erreurs individuellement. Validation : typage et build frontend ; revue visuelle navigateur non réalisée.

Une fonctionnalité est terminée après vérification, commit, push, PR et fusion dans main. Le cahier des charges métier est CRM_AMX_Cahier_des_charges.docx du 18 octobre 2026.

## Correctifs CallVerify livrés

- PR 4 : nombres Excel avec suffixe .0, première ligne sans en-tête, diagnostic des campagnes sans numéro exploitable, état de ligne principal, badges, exports et séparation du résultat Basic.

## Fonctionnalité 37 — parcours Qualification intégré à Isolation

Depuis l’espace Isolation du portail CRM, le rôle administrateur dispose désormais d’un unique parcours « Qualification » : création d’une liste, aperçu et mappage CSV/XLSX, confirmation de l’import, lancement explicite de Twilio Lookup, consultation des résultats techniques et demande d’un export Excel. Le lancement Lookup reste volontaire : l’import ne déclenche ni Lookup ni appel. Les setters restent limités à leur file de travail et ne peuvent ni créer une liste, ni importer, ni lancer Lookup, ni exporter.

Les nouvelles campagnes portent un marquage serveur Isolation et un propriétaire central audité. Les campagnes de l’ancienne interface CallVerify, même présentes dans la même base technique, ne sont jamais retournées par les routes CRM de qualification. Le compte technique nécessaire à la compatibilité de la clé étrangère historique est désactivé, sans mot de passe utilisable ; l’identité centrale qui lance chaque opération est conservée dans l’audit. Le lien de transition vers la racine CallVerify a été retiré du CRM.

Limites : la racine historique et ses routes restent présentes pour compatibilité des données existantes, mais ne font plus partie du parcours CRM. Lookup nécessite toujours ses identifiants et son activation serveur ; si ces paramètres manquent, aucune requête fournisseur n’est envoyée. L’export reprend les colonnes techniques existantes. Aucune campagne d’appel ni appel ne peut être lancé par ce module.

Vérifications : tests ciblés des droits administrateur/setter et de l’isolation des campagnes historiques, suite Isolation existante, vérification des migrations, TypeScript, tests frontend et build Vite. La suite complète Core a également été lancée : les tests métier atteignent leur exécution, mais 30 tests de sauvegarde échouent dans ce bac à sable Windows car le système refuse l’écriture/suppression des répertoires temporaires ; ils ne concernent pas le parcours Qualification.

## Ajustement d’interface — socle CRM compact

Le shell CRM connecté reprend une disposition plus proche des références fournies : liseré bleu supérieur, navigation sombre plus dense, état actif contrasté et zone de travail gris bleuté. Ce socle s’applique sans modifier les routes métier ni les droits, et servira aux prochaines listes, tableaux et vues Kanban.

## Ajustement d’interface — liste Contacts Isolation

La liste Contacts Isolation utilise une barre de filtres compacte : recherche, responsable, statut commercial, rappels à échéance et actualisation. Les données et contrôles existants restent identiques ; cette livraison améliore leur lisibilité sur grand comme petit écran, avec les états de ligne et actions déjà disponibles.

## Fonctionnalité 1 — portail et accès aux espaces

Livrable du présent lot : portail de développement /crm, connexion et déconnexion centrales, droits explicites par espace, entrée directe pour un seul espace et sélection pour les comptes multi-espaces. Les tickets sont signés, limités à deux minutes et propres à chaque audience. Les services Assurance et Isolation possèdent des bases séparées et vérifient leurs droits côté API. Assurance ne propose aucune route Twilio.

Les quelques routes de lecture Assurance servent à vérifier le périmètre conseiller ; elles excluent les identifiants internes du setter. Le socle initial était en lecture seule ; la fonctionnalité 3 ajoute l’import. L’édition reste bloquée jusqu’au verrouillage. L’administration des accès initiale était assurée par des commandes serveur ; voir la fonctionnalité 2 pour l’interface livrée ensuite.

Limites de ce lot : l'interface CallVerify historique conserve sa session propre ; la navigation commune vers ses parcours complets n'est pas encore migrée. Les rôles setter/client Isolation n'ont pas encore de routes métier. MFA, invitations et récupération de mot de passe centrales restent à intégrer avant production. Les tickets émis avant une révocation peuvent rester valides jusqu'à deux minutes.

## Fonctionnalité 2 — gestion des utilisateurs et accès

Le portail /crm propose aux administrateurs une liste paginée et une recherche limitée à leurs espaces administrés. Ils peuvent créer un compte avec mot de passe initial validé, associer un compte existant, modifier un rôle et suspendre ou réactiver un accès. Une suspension ne désactive ni le compte global ni ses autres espaces. Les modifications sont auditées sans mot de passe ; les modifications de son propre accès sont interdites. Un superutilisateur central sans rôle explicite ne bénéficie pas d’accès implicite.

Vérification : 15 tests du portail, contrôle TypeScript, build Vite et lecture de l’écran local. Les invitations par e-mail, la récupération, le MFA et l’intégration complète de la session Isolation restent à réaliser. Les tickets déjà délivrés expirent sous deux minutes.

## Fonctionnalité 3 — import brut et consultation des contacts Assurance

Depuis /crm → Assurance, l’administrateur importe un CSV (UTF-8 ou Windows-1252 ; séparateur détecté virgule, point-virgule ou tabulation) ou un XLSX (première feuille). L’aperçu et l’option en-tête précèdent une correspondance explicite téléphone/nom/e-mail. Aucun numéro n’est normalisé, dédoublonné ni envoyé à Twilio. Les textes sont conservés tels que lus, y compris un format de téléphone inhabituel ou un e-mail non validé ; la mise en forme Excel ne constitue pas une valeur et n’est pas reprise. Les formules sont conservées comme texte, jamais calculées.

Limites : 5 Mo, 10 000 lignes, 100 colonnes, 10 000 caractères par cellule. Le téléphone doit être présent ; nom/téléphone limités à 250 caractères et e-mail à 254. Les lignes entièrement vides sont ignorées, les autres rejets indiquent le numéro de ligne physique et le motif. Rapport et historique persistants, réservés aux administrateurs ; rejets téléchargeables en CSV. Colonnes sources et correspondance conservées en interne. Une confirmation rejouée avec le même identifiant et contenu n’insère pas de doublons ; un nouvel import volontaire conserve les doublons métier.

Liste commune paginée et recherche pour les setters, périmètre affecté pour les conseillers, fiche en lecture seule et aucune métadonnée du setter dans les réponses publiques. Les contacts importés ne sont pas affectés, initialement invisibles aux conseillers. Vérification : 18 tests Assurance (dont 5 000 lignes et rollback), TypeScript/build, parcours réel sur fichier fictif et téléchargement du rapport. Deux contacts de démonstration sont présents dans la base locale Assurance ; aucune donnée Isolation modifiée.

La fiche métier complète (champs configurables, notes, interactions, documents), la modification sous verrou et l’affectation des conseillers restent à réaliser.

## Fonctionnalité 4 — prise en charge et modification sous verrou Assurance

Les setters et administrateurs prennent une fiche en charge pendant trois minutes. La consultation par les autres setters reste possible. Chaque acquisition possède un jeton distinct ; renouvellement, sauvegarde et libération exigent le bon utilisateur, le bon jeton et un verrou encore valide. L’expiration permet une nouvelle acquisition. Une version attendue empêche une ancienne sauvegarde d’écraser un changement plus récent, même depuis deux requêtes du même compte. Acquisition et écritures utilisent une mise à jour conditionnelle transactionnelle ; aucune décision de concurrence ne repose sur le navigateur.

Le parcours fonctionnel permet de modifier nom, téléphone et e-mail sans normalisation. Sauvegarde automatique après 1,2 seconde sans saisie, commande d’enregistrement immédiat et libération à la fermeture. Le renouvellement s’effectue toutes les 30 secondes pendant l’activité visible ; après deux minutes sans interaction, il s’arrête et le verrou expire. La fermeture de l’application ou une perte réseau peuvent laisser le verrou jusqu’à son expiration ; un brouillon non sauvegardé reste local à la fiche ouverte. Le déverrouillage forcé est réservé à l’administrateur, avec motif obligatoire. Les prises en charge, libérations, modifications avant/après et interventions administrateur sont auditées ; le journal paginé est réservé aux administrateurs. Les conseillers ne reçoivent aucun identifiant de verrou ni auteur interne et n’ont aucun accès à ces actions.

Vérifications : 27 tests Assurance exécutés sur SQLite ; deux tests supplémentaires de concurrence (acquisitions et sauvegardes simultanées) s’exécutent dans la CI PostgreSQL dédiée. Contrôle TypeScript, build et migration locale. La revue visuelle est reportée à la fin à la demande de l’utilisateur. Statuts métier, champs configurables, notes/documents et affectation multi-conseillers restent dans les lots suivants.

## Fonctionnalité 5 — affectations multi-conseillers Assurance

L’administrateur associe plusieurs conseillers à un setter, consulte les associations avec recherche/pagination, suspend ou réactive une association et consulte son historique. Le couple setter/conseiller est unique. La suspension conserve l’association et ses événements ; une révision attendue interdit d’écraser une modification concurrente. Les setters consultent uniquement leurs propres associations actives. Les conseillers n’ont accès ni à la collection, ni aux détails, ni aux historiques des associations.

Le portail expose aux seuls administrateurs Assurance un annuaire filtré des setters/conseillers actifs. Avant une création ou une réactivation, il vérifie l’état du compte et le rôle Assurance, puis signe une attestation de deux minutes pour ce couple et cet administrateur. Assurance la vérifie avec une finalité distincte des tickets de connexion ; les identifiants transmis sans preuve, preuves altérées, périmées ou émises pour un autre acteur sont refusés. Les bases restent indépendantes et aucun secret de compte n’est transmis. Les suspensions ne requièrent pas de nouvelle attestation, afin de permettre le retrait d’une ancienne association même si un compte a été désactivé.

Les noms stockés sont des instantanés actualisés à la réactivation. Une association active ne constitue pas une preuve permanente qu’un compte central conserve son rôle ; la réservation devra revalider les accès avant d’accepter un conseiller. Une attestation émise juste avant une révocation peut rester valable deux minutes, comme les tickets métier existants. L’affectation ne donne pas à elle seule accès à un dossier prospect : les rendez-vous et leurs droits seront livrés séparément.

Vérifications : tests du portail (annuaire, rôles, révocation, CSRF et attestation), tests Assurance (périmètres, multiples conseillers, doublons, historique, réactivation et rollback), plus création et modification concurrentes sur PostgreSQL dans la CI. TypeScript/build et migration locale ; aucune retouche esthétique ni création de comptes de démonstration pour ce lot.

## Fonctionnalité 6 — rendez-vous Assurance internes

Réservation depuis une fiche prise en charge, avec une attribution active et une confirmation centrale récente des rôles. Un setter réserve pour ses propres attributions ; un administrateur peut réserver pour un setter attribué, en conservant séparément le responsable initial et l’auteur réel de l’opération. Un identifiant de requête rend les nouvelles tentatives de la même réservation idempotentes. Chaque rendez-vous conserve prospect, attribution, conseiller, setter responsable, auteur interne, créneau UTC, fuseau IANA, statut et révision.

Un verrou transactionnel par conseiller et un verrou sur la fiche prospect empêchent les chevauchements internes, y compris entre setters différents ou conseillers différents pour le même prospect. Deux créneaux adjacents sont acceptés. Les dates exigent un décalage explicite cohérent avec le fuseau IANA ; les heures locales inexistantes au changement d’heure sont refusées. Le report et l’annulation exigent un motif interne et une révision courante. Les créneaux précédents, états et auteurs restent dans le journal administrateur. Une attribution suspendue bloque réservation et report, mais autorise encore l’annulation d’un rendez-vous existant.

Liste paginée filtrée par prospect, période et statut : l’administrateur voit tous les rendez-vous, le setter uniquement les siens, le conseiller uniquement ceux qui le concernent. Le conseiller accède aux dossiers liés à ses rendez-vous sans recevoir attribution, identité de setter, auteur, motif libre ou historique interne. Un rendez-vous annulé reste dans son historique et maintient le lien au dossier ; la durée de conservation et la visibilité post-contrat restent à valider avec le client. Les anciennes affectations explicites des dossiers Assurance restent reconnues pendant la transition.

Limite explicite : calendrier interne seulement. Google/Microsoft/Calendly ne sont ni consultés ni synchronisés et aucune disponibilité externe n’est garantie. Les réponses portent calendar=internal. Les comptes rendus Oui/Non, incidents, tâches et notifications seront livrés ensuite ; un rendez-vous passé ne devient jamais automatiquement effectué ou non effectué. Les noms des participants sont conservés à la réservation et l’attestation centrale déjà émise peut rester valable deux minutes après révocation.

Vérifications : tests du portail et Assurance pour les permissions, fuseaux, confidentialité, reports, annulations, idempotence et rollback ; CI PostgreSQL pour les courses réservation/réservation, réservation/report, reprise d’une même requête et conflits sur un prospect entre conseillers. TypeScript/build et migrations. La revue des interfaces reste reportée à la fin ; les commandes du lot sont utilisables sans identifiants d’agenda externe.

## Fonctionnalité 7 — comptes rendus et tâches de suivi Assurance

Le conseiller du rendez-vous renseigne Oui/Non après sa fin et peut signaler un problème dans ce compte rendu. Non ou Problème impose un motif et crée exactement une tâche liée au rendez-vous et au setter initial, indépendamment de l’administrateur qui a réservé. Une répétition identique est idempotente ; une réponse différente ne remplace pas un compte rendu déjà enregistré. Le compte rendu ne peut être saisi pour un rendez-vous futur ou annulé. Une fois renseigné, le rendez-vous ne peut plus être annulé ni reporté pour effacer son résultat.

Les setters consultent uniquement leurs tâches, les administrateurs toutes les tâches, et les conseillers aucune tâche interne. Le tableau de bord compte les tâches ouvertes à chaque chargement : consulter une tâche ne supprime pas l’alerte. La clôture exige une justification et conserve date, auteur et audit. Les tâches comportent motif, priorité normale et échéance initiale à 24 heures, valeur provisoire à valider avec le client. Les listes ouvertes/clôturées sont paginées. L’absence de compte rendu reste un compte rendu à fournir, jamais un résultat Non automatique.

Limites : le signalement est actuellement inclus dans le compte rendu initial ; correction et signalement ultérieur distinct restent à livrer. Pas d’e-mail envoyé, de relance planifiée, de personnalisation de priorité/échéance ou d’escalade dans ce lot. Les notifications e-mail minimales seront intégrées séparément. La revue esthétique reste reportée à la fin. Tests de permissions, idempotence, rollback, alertes et clôture justifiée ; concurrence de soumission testée sur PostgreSQL dans la CI.

## Fonctionnalité 8 — priorité et échéance des tâches

L’administrateur peut replanifier une tâche ouverte : priorité basse/normale/haute/urgente, échéance future avec décalage ISO 8601 explicite et motif obligatoire. Une révision attendue protège les modifications simultanées ; une tâche clôturée ne peut plus être replanifiée. L’historique paginé, réservé à l’administration, conserve les valeurs avant/après, le motif et l’auteur. Les setters voient les nouvelles priorités/échéances de leurs tâches sans pouvoir les changer. Un indicateur signale les tâches en retard sans les clôturer ni retirer les alertes.

L’échéance initiale reste 24 heures et la priorité normale ; la règle automatique globale, les escalades et notifications e-mail restent à livrer. Six tests fonctionnels supplémentaires et un test PostgreSQL de modifications concurrentes, TypeScript/build et migration locale. Revue esthétique reportée à la fin.

## Fonctionnalité 9 — signalements ultérieurs et reprise du suivi

Après son compte rendu initial, le conseiller du rendez-vous peut ajouter des signalements horodatés distincts. Le compte rendu reste inchangé. Une même requête rejouée est idempotente ; un identifiant réutilisé avec un autre contenu est refusé. Les signalements sont paginés, limités au périmètre du rendez-vous et ne contiennent aucun auteur/setter interne dans leurs réponses publiques.

Chaque rendez-vous conserve au maximum une tâche de suivi. Un nouveau signalement crée cette tâche si nécessaire, conserve la tâche ouverte existante ou rouvre une tâche clôturée avec une nouvelle échéance à 24 heures. Ancienne clôture, résolution et révision sont conservées dans l’audit. Le setter voit le dernier signalement sur sa tâche ; l’administration dispose de l’historique complet. La clôture exige désormais la révision courante afin qu’un ancien formulaire ne puisse clôturer un nouveau signalement par inadvertance. Priorité et échéance existantes sont conservées quand la tâche était déjà ouverte ; priorité conservée à la réouverture.

Vérifications : tests de permissions, conservation du compte rendu, idempotence, réouverture, clôture périmée, audit/rollback et concurrence PostgreSQL. TypeScript/build et migration locale. Les notifications e-mail et règles automatiques d’escalade restent à livrer ; la revue visuelle reste reportée à la fin.

## Fonctionnalité 10 — règles de suivi configurables

L’administrateur Assurance configure le délai initial des nouvelles tâches, la priorité initiale et le délai de réouverture, avec motif obligatoire et contrôle de version. Délais bornés de 1 à 720 heures écoulées ; pas de calcul en jours ouvrés. Les valeurs initiales restent 24 heures et priorité normale tant qu’aucune règle n’est enregistrée. Les modifications sont auditées dans un historique paginé réservé à l’administration.

Les tâches ouvertes conservent leur planification et leur priorité, même après changement de règle. La réouverture utilise le délai configuré au moment du signalement tout en conservant la priorité de la tâche. Chaque tâche conserve en interne la révision de la règle appliquée. Tests des droits, bornes, anciennes versions, absence de modification rétroactive, création/réouverture et rollback ; concurrence PostgreSQL testée en CI, TypeScript/build et migration locale. Notifications e-mail et escalades restent à livrer ; aucun envoi n’est activé.

## Fonctionnalité 11 — notes horodatées des fiches Assurance

Ajout de notes conservées chronologiquement, paginées et liées au prospect. Le canal est choisi côté serveur : notes internes pour setters/administrateurs et notes conseiller pour ce rôle. L’administrateur consulte toutes les notes avec leurs auteurs internes ; les setters consultent les notes internes communes, chaque conseiller seulement ses propres notes sur ses dossiers autorisés. Aucun auteur de note interne ni contenu interne n’est transmis au conseiller.

Les notes internes nécessitent une prise en charge valide ; les notes du conseiller sont des ajouts indépendants qui ne modifient pas la fiche partagée. Les notes sont limitées à 5 000 caractères, conservées sans modification ou suppression par API ; un complément ou une correction s’ajoute sous forme de nouvelle note. Un identifiant de requête rend les reprises idempotentes. L’ajout est audité transactionnellement ; aucune donnée ne reste créée si l’audit échoue. La politique de partage avec les setters est volontairement restrictive pour les notes conseiller et pourra être précisée lors de la recette métier.

Vérifications : permissions, confidentialité entre canaux et conseillers, idempotence, limites, conservation et rollback ; test PostgreSQL de soumissions simultanées, TypeScript/build et migration locale. Champs configurables, documents, messagerie et revue finale des interfaces restent à réaliser.

## Fonctionnalité 12 — statistiques opérationnelles Assurance

Statistiques filtrées sur une période de 366 jours maximum, selon le début actuel du rendez-vous en UTC (bornes de dates incluses). Valeurs globales pour l’administrateur et ventilation paginée par setter responsable initial ; le setter ne voit que ses propres totaux, sans annuaire ni identités d’autres setters. Les conseillers n’ont pas accès à ce rapport interne.

Compteurs : rendez-vous, annulations, rendez-vous à venir, comptes rendus, Oui, Non, comptes rendus manquants après échéance, comptes rendus avec problème, signalements ultérieurs, tâches ouvertes/en retard/clôturées. Les agrégats distincts empêchent les signalements multiples de multiplier les rendez-vous ou tâches. Le taux effectué est Oui / comptes rendus renseignés ; il reste non calculable en l’absence de réponses, et n’est ni un taux de conversion contrat ni une déduction de présence. Une absence de compte rendu n’est jamais assimilée à Non.

Les tâches reflètent leur état actuel sur les rendez-vous de la période. Un report peut déplacer un rendez-vous vers une autre période ; il ne s’agit pas d’un journal historique figé. Les noms de setters sont le dernier instantané de réservation disponible. Appels Phonetico, contrats, ventes, exports statistiques et rapports Isolation ne sont pas comptabilisés dans ce lot. Six tests ciblés, suites SQLite/PostgreSQL en CI, TypeScript/build ; aucune migration nécessaire, revue esthétique différée.

## Fonctionnalité 13 — exports Excel et CSV des statistiques Assurance

Téléchargement depuis les statistiques avec les dates saisies et les mêmes autorisations serveur. Le classeur Excel propose une synthèse lisible et un onglet détaillé pour l’administration ; le setter ne reçoit que sa propre synthèse. CSV UTF-8 avec BOM, séparateur point-virgule et en-têtes français. Période UTC, date de calcul et définition du taux accompagnent les exports. Les valeurs non calculables restent explicitement indiquées, sans faux zéro.

L’export administrateur comprend tous les setters de la période, indépendamment de la page affichée, avec plafond explicite de 5 000 setters. Les noms dangereux sont neutralisés en CSV et stockés comme texte en Excel pour éviter les formules exécutables. Aucun prospect, coordonnée, note ou auteur d’interaction n’est exporté. Chaque export est audité, réponse non mise en cache. Les chiffres sont recalculés au moment du téléchargement et peuvent évoluer depuis l’affichage.

Douze tests ciblés statistiques/exports réussis, dont confidentialité, complétude au-delà de 25 lignes, lecture réelle du XLSX et neutralisation des formules ; suites complètes SQLite/PostgreSQL en CI, TypeScript/build. Aucune migration nécessaire. Revue esthétique reportée à la fin ; statistiques ventes/Phonetico/Isolation non incluses.

## Fonctionnalité 14 — champs personnalisables des fiches Assurance

L’administration définit jusqu’à 30 champs internes : texte (2 000 caractères), case à cocher, date ou liste de choix. Clé unique et stable, libellé, obligation et état actif configurables ; type et choix sont immuables une fois créés. L’archivage désactive la saisie tout en conservant les anciennes valeurs. Les mises à jour de configuration exigent une révision courante et un motif ; elles sont auditées.

Les setters et administrateurs renseignent les champs sur une fiche prise en charge, avec contrôle du jeton, de l’expiration, de la version de fiche et de configuration. Les champs obligatoires s’appliquent à l’enregistrement explicite de l’ensemble des champs métier actifs, sans bloquer les imports bruts ni la correction des coordonnées. Les dates, types, choix et clés sont validés côté serveur ; une case obligatoire exige une valeur booléenne renseignée et accepte Non. Les valeurs archivées sont conservées même lors d’une nouvelle saisie. Les modifications avant/après sont consultables dans le journal administrateur de la fiche.

Aucun schéma ni valeur personnalisée n’est exposé au conseiller ou aux exports existants. La saisie métier possède un enregistrement explicite distinct de la sauvegarde automatique des coordonnées ; une modification concurrente exige de recharger avant de reprendre. Import/mapping des champs personnalisés, partage sélectif conseiller et changements de type ne font pas partie de ce lot. Sept tests ciblés, concurrence PostgreSQL, TypeScript/build et migration locale. Revue visuelle reportée à la fin.

## Fonctionnalité 15 — documents privés des fiches Assurance

Dépôt, liste paginée et téléchargement de PDF, PNG et JPEG de 5 Mo maximum par fichier. Les documents internes sont accessibles aux setters et à l’administration ; les conseillers ne voient que leurs propres documents sur leurs dossiers autorisés. L’administration peut consulter les deux canaux. Le serveur impose ces permissions sur la liste comme sur chaque téléchargement, sans URL publique ni métadonnées internes exposées au conseiller.

Le dépôt interne exige une prise en charge valide. Un identifiant de requête et une empreinte SHA-256 rendent les nouvelles tentatives idempotentes et refusent la réutilisation avec un autre contenu. Documents append-only, téléchargements audités, réponses privées non mises en cache et téléchargement forcé avec protection nosniff. Les octets, métadonnées et audit sont enregistrés dans une même transaction de la base Assurance ; aucune pièce n’est placée dans Git ou servie comme fichier statique.

La vérification porte sur extension, signature et taille ; elle ne constitue pas une analyse antivirus ni une validation complète des fichiers. Le stockage binaire augmente le volume de la base et de ses sauvegardes ; quotas par dossier, antivirus, suppression/rétention réglementaire, partage sélectif et stockage objet restent à définir avant déploiement à grande échelle. Cinq tests couvrent permissions, téléchargements, idempotence, refus des fichiers et annulation transactionnelle si l’audit échoue ; suites complètes et CI PostgreSQL, typage et compilation. Migration 0013. Revue esthétique différée.

## Fonctionnalité 16 — pipeline commercial Assurance

Statuts configurables depuis « Statuts et champs métier » : clés stables, libellés, ordre et archivage, jusqu’à 30 étapes. Les onze étapes initiales reprennent le cahier des charges : à contacter, en cours, à rappeler, intéressé, RDV réservé, RDV effectué, incident, suivi, mandat, contrat, clôturé. Le statut initial to_contact reste actif pour les imports. Les clés existantes ne peuvent pas être supprimées ; l’archivage conserve les fiches concernées et les rend filtrables dans la liste. Le paramétrage exige un administrateur, une révision courante et un motif, avec audit avant/après.

Depuis une fiche prise en charge, setter ou administrateur choisit explicitement un statut actif et renseigne un motif. Jeton, expiration, version de fiche et version du pipeline sont vérifiés dans une transaction ; les changements concurrents ne peuvent pas s’écraser. Le journal administrateur conserve auteur, date, ancien/nouveau statut, libellé et justification. Le conseiller consulte seulement le statut/libellé de ses dossiers autorisés, sans auteur ni motif interne, et ne peut pas les modifier. La liste permet la recherche combinée au filtre de statut.

Les statuts sont commerciaux et manuels : aucune création automatique de compte rendu, tâche, mandat ou contrat, aucune déduction d’un résultat de rendez-vous. Les changements entre étapes actives sont libres sous verrou ; clôturer ne supprime pas une fiche et ne bloque pas sa reprise autorisée. Le cycle contractuel, règles de transition conditionnelles, automatisations et vue Kanban ne sont pas livrés dans ce lot. Six tests fonctionnels et un test de concurrence PostgreSQL, suite Assurance complète, typage/build et migration 0014. Revue esthétique différée.

## Fonctionnalité 17 — réouverture administrative des tâches Assurance

L’administrateur peut rouvrir une tâche clôturée depuis les listes « Clôturées » ou « Toutes ». Un motif, une priorité et une échéance future avec décalage ISO 8601 explicite sont obligatoires. La même tâche reste liée au rendez-vous et au setter responsable ; aucun doublon ni changement du compte rendu n’est créé. La réouverture efface les champs de clôture courants, incrémente la révision et rétablit la tâche dans la liste ouverte et le compteur d’alertes au prochain chargement.

Le journal administrateur conserve l’auteur et le motif de réouverture, l’ancienne date/auteur/justification de clôture et les valeurs avant/après. Les historiques antérieurs restent intacts, même après une nouvelle clôture. Une révision attendue et une écriture conditionnelle empêchent deux administrateurs de rouvrir simultanément la même version, ou un ancien formulaire de clôturer la tâche réouverte. Échec d’audit et modification sont annulés ensemble. Ni setter ni conseiller ne peuvent rouvrir une tâche ou lire cet historique interne.

Réouverture manuelle uniquement : la priorité et l’échéance explicites remplacent celles de la tâche, sans réappliquer automatiquement la politique globale. La réattribution à un autre setter, les e-mails et rappels planifiés restent à livrer. Six tests fonctionnels et un test PostgreSQL de réouvertures concurrentes, suite Assurance, TypeScript/build ; aucune migration nécessaire. La revue esthétique reste différée.

## Fonctionnalité 18 — réattribution des tâches Assurance

L’administrateur choisit un setter Assurance actif dans l’annuaire central paginé et justifie le transfert d’une tâche ouverte. Le portail vérifie le compte et son rôle, puis émet une attestation de deux minutes liée au setter cible, à l’administrateur et à la tâche. Assurance vérifie sa signature, sa finalité et sa durée sans consulter la base du portail. Comptes suspendus, autres rôles, preuves altérées/périmées ou liées à un autre acteur/dossier de tâche sont refusés. Une attestation déjà délivrée peut rester valide jusqu’à deux minutes après révocation.

Seule la responsabilité actuelle de la tâche change ; priorité, échéance, rendez-vous et setter d’origine sont conservés. La tâche sort du périmètre de l’ancien responsable et entre dans celui du nouveau, avec le compteur d’alertes recalculé au chargement. Le nouveau responsable peut la clôturer ; un ancien formulaire, même avec une révision devinée, ne peut plus écrire après transfert. Les réouvertures et nouveaux signalements conservent le responsable actuel. Transférer une tâche ne donne pas accès aux autres rendez-vous du setter d’origine.

La révision attendue et une écriture conditionnelle protègent transferts/clôtures concurrents. L’audit administrateur conserve avant/après, origine, nom cible attesté, acteur et motif, sans exposition aux conseillers. Les statistiques restent regroupées selon le setter d’origine du rendez-vous ; elles ne constituent pas une mesure de la charge actuelle des tâches, distinction indiquée dans la définition et les exports. Une tâche clôturée doit être rouverte avant transfert. Aucun e-mail ni transfert en masse dans ce lot.

Huit tests métier, quatre tests du portail et deux tests de concurrence PostgreSQL ajoutés ; suites Assurance/portail, typage et compilation. Aucune migration nécessaire, revue esthétique différée.

## Fonctionnalité 19 — affectations et file de prospects Isolation

Depuis le portail /crm, l’administrateur Isolation consulte les prospects existants de toutes les campagnes, recherche par nom/téléphone/référence et filtre par responsable ou absence d’affectation. Il attribue un prospect à un setter, le transfère ou retire son affectation avec motif obligatoire. L’annuaire central est paginé et limité aux setters Isolation actifs. Une attestation signée, liée à l’administrateur, au prospect et au setter cible, expire sous deux minutes. Les noms sont des instantanés de l’attestation ; la révocation centrale empêche les nouvelles attestations/tickets, mais ceux déjà émis peuvent rester valables deux minutes.

Le setter arrive directement dans sa file, paginée et recherchable, et ne consulte que ses prospects actuellement attribués, y compris par accès direct à l’API. Un transfert ou retrait coupe son accès au prochain chargement. La fiche de consultation expose une liste de champs explicite : coordonnées disponibles, campagne, validité de format, état technique déjà stocké et responsable. Aucun appel, Lookup ni normalisation supplémentaire n’est déclenché. Aucune identité locale d’administrateur n’est créée pour les setters : les identifiants centraux restent distincts des comptes historiques.

Les nouvelles routes de travail ont leur propre authentification par ticket Isolation et leurs contrôles serveur. Les anciens endpoints d’administration, imports, Lookup, appels et exports restent interdits aux setters. Le rôle client n’accède pas encore à cette file. Révision attendue et mise à jour conditionnelle empêchent deux affectations concurrentes de s’écraser ; audit et affectation sont atomiques. L’administration consulte l’historique avec acteur central, valeurs avant/après et motif. Aucune modification des imports, doublons techniques ou résultats Lookup existants.

Limites : affectations unitaires, consultation uniquement côté setter. Qualification commerciale, notes, rappels, appels Phonetico, visites, portail client et affectations en masse restent à livrer. L’interface historique conserve sa session distincte pour l’administration des imports/Twilio. Six tests métier et un test de concurrence PostgreSQL ajoutés, quatre tests du portail, suites Isolation/portail et CI Assurance, TypeScript/build. Migration Isolation 0007 appliquée localement ; CI PostgreSQL étendue à la concurrence Isolation. Revue esthétique différée.

## Fonctionnalité 20 — observations commerciales et rappels Isolation

Le setter sur ses prospects attribués, ou l’administrateur Isolation sur tout prospect, ajoute une note ou un résultat commercial : à contacter, en cours, à rappeler, intéressé, non intéressé, non joint. Chaque observation exige un texte et reste dans un historique paginé avec date, identifiant central et rôle de l’auteur. Les résultats commerciaux sont distincts de la validité de format, de l’état de ligne et des résultats Lookup/Voice : non joint ne signifie pas numéro invalide et aucune vérification ni appel réel n’est déclenché.

Le résultat À rappeler exige une date future avec décalage ISO 8601 explicite. Les rappels à échéance possèdent un compteur persistant recalculé au chargement et un filtre de file ordonné du plus ancien au plus récent. Leur consultation ne les efface pas. Une note laisse le rappel inchangé ; une qualification peut le reprogrammer ou le retirer en choisissant un autre résultat, avec ancienne date et état conservés dans l’historique. Le transfert d’un prospect transfère aussi son rappel courant au nouveau responsable.

Une version commune protège observations et affectations ; chaque sauvegarde revérifie le responsable dans l’écriture conditionnelle, même si le transfert intervient après la lecture initiale. L’identifiant de requête et une empreinte rendent les nouvelles tentatives identiques idempotentes et empêchent les doublons. Une tentative concurrente avec une version dépassée peut demander un rechargement ; les observations enregistrées ne sont jamais remplacées. En cas d’échec d’audit, qualification, rappel, note et version sont annulés ensemble. L’ancien setter perd aussi l’accès aux historiques après réattribution. Les administrateurs et les prochains clients autorisés Isolation pourront retracer les auteurs ; le portail client n’est pas livré dans ce lot.

Limites : un seul rappel courant par prospect, statuts initiaux fixes, pas de planification de plusieurs tâches, de notification e-mail, d’appel ni de visite. L’identité de l’auteur est conservée par identifiant central et rôle ; aucun compte administrateur local n’est créé pour représenter un setter. Huit tests fonctionnels et deux tests PostgreSQL ajoutés ; 82 tests Isolation locaux dont trois réservés à PostgreSQL, CI complète, typage et compilation. Migration 0008 appliquée localement. Revue esthétique différée.

## Fonctionnalité 21 — réservation et suivi des visites Isolation internes

Réservation depuis un prospect attribué à un setter, liste paginée globale ou par prospect, consultation, report et annulation justifiés. Le portail revalide le setter actif et exige exactement un client Isolation actif, conformément au lancement mono-client. L’attestation signée est propre à la réservation, liée au prospect et à l’acteur, valable deux minutes ; le setter ne peut en obtenir que pour lui-même. L’administrateur peut réserver pour le responsable du prospect, en conservant distinctement l’auteur réel et le setter d’origine.

Les visites conservent prospect, client et setter d’origine avec instantanés de noms, auteur de réservation, dates UTC, fuseau IANA, statut et révision. L’identifiant de requête rend les reprises de réservation idempotentes. Les dates exigent un décalage cohérent avec le fuseau, y compris aux changements d’heure. Le calendrier interne réserve une seule visite simultanée par client ; il empêche aussi les chevauchements pour un même prospect, tout en acceptant des créneaux adjacents. Un verrou transactionnel par client et une écriture sur le prospect protègent réservations et reports concurrents.

Le setter consulte et gère uniquement les visites des prospects actuellement attribués. Un transfert déplace ce périmètre sans réécrire le setter d’origine de la visite. Le report revalide les participants et conserve le client ; l’annulation reste possible par l’administration même après retrait de l’affectation. Toute modification incrémente la version commune du prospect. Les révisions de visite empêchent les reports/annulations périmés ; les visites commencées ne sont plus réécrites par ces commandes. L’historique administrateur conserve chaque créneau, motif, statut et acteur. Audit et mutations sont atomiques.

Calendrier strictement interne (calendar=internal) : ni disponibilités ni synchronisation Google/Microsoft/Calendly garanties, aucun e-mail envoyé. La réservation ne change pas automatiquement le résultat commercial ou le rappel du prospect. Le portail client et les résultats des visites restent à livrer ; une visite passée reste planifiée en l’absence de résultat, jamais déclarée effectuée par déduction. Les tickets/attestations déjà délivrés peuvent subsister deux minutes après révocation. Dix tests fonctionnels, trois tests PostgreSQL de concurrence et quatre tests portail ajoutés ; suites Isolation/portail, CI Assurance, typage/build. Migration 0009 appliquée localement. Revue esthétique différée.

## Fonctionnalité 22 — portail client Isolation et résultats des visites

Le compte client Isolation entre dans son espace depuis /crm avec sa session centrale. Il consulte uniquement les visites portant son identifiant client et les dossiers liés à ces visites, avec recherche/pagination et une liste explicite de coordonnées. Le nom et l’identifiant du setter d’origine restent visibles sur la visite, conformément à la confidentialité propre à Isolation. Les visites et dossiers d’un autre client restent inaccessibles, même par URL directe ; aucun accès aux imports, Lookup, exports administratifs, file setter ou journal interne n’est ouvert au client.

Le tableau de bord affiche les visites à venir, résultats enregistrés et résultats encore attendus après la fin d’une visite non annulée. Le filtre « résultats à renseigner » et le compteur persistent après consultation. Le client concerné renseigne Oui/Non, un résultat cohérent (effectuée, suivi nécessaire, intéressé, non intéressé, non effectuée) et un commentaire obligatoire. Une absence de réponse reste un résultat manquant, jamais un Non déduit automatiquement. L’administration et le setter actuellement responsable du prospect peuvent consulter le résultat, mais ne le remplissent pas à la place du client.

Le premier résultat est conservé avec identifiant client et date ; une répétition identique est idempotente, une réponse différente ne remplace pas l’historique. Une révision de visite et un verrou transactionnel empêchent les réponses concurrentes de s’écraser. Une visite future, annulée ou modifiée entre-temps ne peut pas recevoir un résultat ; une visite déjà renseignée ne peut plus être reportée/annulée pour effacer son issue. Audit, résultat et incrément de version sont atomiques. Un transfert du prospect change le périmètre setter sans réécrire le setter d’origine ni retirer au client son résultat.

Limites : calendrier externe, statistiques détaillées par setter, partage de notes commerciales/historique interne, compléments/corrections des résultats et suivi automatique restent à livrer. Les dossiers liés à des visites annulées restent consultables dans l’historique client ; les durées de conservation doivent être cadrées avant production. Aucun résultat de visite ne modifie les états techniques des numéros ou ne crée automatiquement un contrat. Dix tests fonctionnels et deux tests PostgreSQL ajoutés ; 107 tests Isolation locaux dont huit réservés à PostgreSQL, typage/build et CI complète. Migration 0010 appliquée localement. Revue esthétique différée.

## Fonctionnalité 23 — statistiques des visites Isolation

Statistiques consultables dans les espaces administrateur, setter et client Isolation, sur une période de 366 jours maximum selon le début actuel des visites en UTC. Compteurs : visites réservées, prospects distincts liés à ces visites, annulations, visites à venir, résultats renseignés, Oui, Non, résultats manquants, intéressés, non intéressés et suivi nécessaire. Le taux effectué est Oui / résultats renseignés ; le taux d’intérêt est intéressés / visites effectuées. Sans dénominateur les taux restent non calculables ; un résultat manquant ne devient pas Non.

L’administration dispose des totaux et d’une ventilation paginée par setter d’origine. Le client voit uniquement ses visites, totaux et ventilation ; les noms de setters sont tirés de ses seules visites autorisées. Le setter reçoit uniquement les totaux de ses réservations dont il conserve actuellement le prospect : un transfert retire les visites de son périmètre statistique, sans réécrire leur origine dans les statistiques administrateur/client. Cette limite protège les dossiers retirés ; ces chiffres ne sont pas un classement historique exhaustif du setter. Les noms sont les derniers instantanés de réservation du périmètre autorisé. Les prospects distincts par groupe ne s’additionnent pas nécessairement au total global.

Les filtres de permissions s’appliquent avant chaque agrégat et avant la recherche du nom ; aucun téléphone, note, résultat libre ou dossier individuel n’est exposé dans les statistiques. Réponses non mises en cache. Un report déplace une visite entre périodes et les résultats reflètent l’état actuel, pas une photographie historique. Appels Phonetico, ventes, contrats, contacts sans visite, exports et statistiques d’activité commerciale restent hors de ce lot. Sept tests ciblés, suite Isolation et CI PostgreSQL, typage et build ; aucune migration nécessaire. Revue esthétique différée.

## Fonctionnalité 24 — exports Excel et CSV des statistiques Isolation

Téléchargement des statistiques selon les dates saisies et les mêmes périmètres serveur que l’affichage. L’administration exporte les totaux et tous les setters ; le client uniquement les agrégats de ses visites et leurs setters d’origine ; le setter uniquement sa synthèse autorisée, sans liste d’autres setters. La pagination affichée ne limite pas les exports. Plafond explicite de 5 000 setters par export, à réduire en restreignant la période si nécessaire.

Le classeur Excel comprend une synthèse avec libellés français, période UTC, date de calcul et définition des indicateurs, puis un onglet filtrable par setter lorsqu’il existe des groupes autorisés. CSV UTF-8 avec BOM, séparateur point-virgule et en-têtes français. Les taux sans dénominateur restent « Non calculable ». Les noms pouvant devenir des formules sont neutralisés en CSV et forcés en texte en Excel. Aucun téléphone, dossier individuel ni note libre n’est exporté.

Les téléchargements sont audités avec acteur central, période, format et rôle ; réponses sans cache, en pièce jointe et nosniff. Les chiffres sont recalculés à chaque téléchargement : un report ou une réattribution peut changer le résultat depuis la dernière consultation. Les définitions et limites de la fonctionnalité 23 restent valables, notamment le périmètre du setter après transfert et les prospects distincts non additionnables entre groupes. Cinq tests dédiés avec lecture réelle des CSV/XLSX, confidentialité, complétude sur 27 setters, neutralisation des formules et refus d’accès ; suite Isolation/CI PostgreSQL et typage/build. Aucune migration nécessaire, revue esthétique différée.

## Fonctionnalité 25 — compléments aux résultats des visites Isolation

Le client concerné peut ajouter des précisions après le résultat initial d’une visite. Les compléments sont distincts, horodatés, paginés et conservés avec l’identifiant client ; aucun ne modifie ou ne supprime le résultat initial, son issue commerciale ou les statistiques. La lecture est autorisée au client de la visite, au setter actuellement responsable du prospect et à l’administration, avec les mêmes contrôles par URL que les visites. Un transfert retire la lecture à l’ancien setter sans effacer les contributions.

Chaque ajout exige un texte de 3 000 caractères maximum et un identifiant de requête unique. Une reprise identique retourne le complément existant ; la réutilisation avec un autre contenu ou une autre visite est refusée. Le verrou de visite sérialise les ajouts simultanés ; complément et audit sont transactionnels. Le journal administrateur conserve l’auteur central et la référence du complément. Aucun résultat absent ne peut recevoir de complément, ni setter ou administrateur écrire à la place du client.

Cinq tests fonctionnels et un test de concurrence PostgreSQL ajoutés : permissions, idempotence, historique/pagination, résultat conservé et annulation si l’audit échoue. Suite Isolation, typage/build et CI complète ; migration 0011 appliquée localement. Limites : précisions textuelles uniquement, aucune correction structurée du résultat, notification ou tâche automatique ; revue esthétique différée.

## Fonctionnalité 26 — changement du mot de passe central

Tous les utilisateurs connectés au portail /crm disposent d’une commande « Mon mot de passe », y compris sans espace attribué. L’opération exige le mot de passe actuel, un nouveau mot de passe distinct et sa confirmation. Les règles centrales sont vérifiées côté serveur (minimum 12 caractères et refus des mots de passe courants), avec entrées limitées à 256 caractères, sans suppression des espaces. Aucun identifiant cible ne peut être transmis pour modifier un autre compte. La route est authentifiée par session, protégée par CSRF et limitée à cinq tentatives par minute et par compte via le cache configuré.

Une écriture transactionnelle sérialise les changements sur le compte avant de vérifier le mot de passe actuel ; l’audit et le nouveau hachage sont enregistrés ensemble. Le journal indique seulement le compte et l’action, sans mot de passe ni hachage. La session utilisée est renouvelée et reste authentifiée ; les autres sessions portent l’ancien hachage et sont rejetées à leur prochaine requête. Les rôles et accès des deux espaces restent inchangés. Les tickets métier précédemment émis peuvent subsister jusqu’à deux minutes ; le compte historique Isolation demeure distinct.

Huit tests supplémentaires avec de vraies sessions/CSRF : ancien mot de passe, règles de validation, confirmation, cible interdite, limitation des tentatives, reprise de connexion, invalidation de l’autre session et rollback si l’audit échoue. Suite portail complète, typage/build et CI. Aucune migration nécessaire. Limites : récupération de mot de passe oublié, invitations, MFA et limitation distribuée avant production restent à livrer ; revue esthétique différée.

## Fonctionnalité 27 — récupération du mot de passe central

Commande « Mot de passe oublié » depuis la connexion AMX, demande par adresse e-mail et saisie d’un nouveau mot de passe confirmé. La réponse publique reste identique pour un compte connu ou inconnu, suspendu, sans mot de passe utilisable ou une adresse ambiguë associée à plusieurs comptes. Les erreurs SMTP ne dévoilent ni destinataire ni état du compte ; l’échec est enregistré dans l’audit sans détail technique sensible. Demandes limitées à cinq par heure par adresse IP, confirmations à dix ; CSRF requis sur les deux opérations.

Lien signé Django de 30 minutes, lié au compte et invalidé après changement du mot de passe ou de l’adresse e-mail. Le serveur utilise exclusivement PORTAL_PUBLIC_URL configuré, jamais l’hôte envoyé par le navigateur ; HTTPS requis pour le lien hors DEBUG. Le jeton est placé dans le fragment de l’URL, retiré de la barre d’adresse à l’ouverture et transmis uniquement dans le corps de confirmation. Il n’est renvoyé dans aucune réponse API ni conservé dans l’audit. Nouveau mot de passe validé côté serveur, écrit atomiquement avec son audit ; anciennes sessions rejetées à leur prochaine requête, sans connexion automatique du demandeur. Les tickets métier déjà émis expirent au maximum sous deux minutes.

Transport portail distinct : PORTAL_EMAIL_* et PORTAL_FROM_EMAIL. En développement, les e-mails vont par défaut dans private-media/portal-mail, hors Git ; les tests utilisent une boîte en mémoire. Docker configure un SMTP explicite, à renseigner et tester avant envoi réel. Le service traite l’envoi de façon synchrone avec délai réseau maximal de dix secondes : file persistante, reprise d’envoi, protection distribuée et réduction des écarts de temps de réponse restent à renforcer avant production. Les adresses des comptes doivent être renseignées et non ambiguës ; récupération sans adresse impossible. Sept tests dédiés, suite portail, TypeScript/build et CI ; aucune migration. Aucun e-mail réel envoyé pendant ce lot.

## Fonctionnalité 28 — invitations aux nouveaux comptes centraux

Depuis Utilisateurs et accès, l’administrateur invite un nouveau compte avec identifiant, e-mail et rôle compatible avec son seul espace. La liste paginée indique en attente, expirée, acceptée ou révoquée ; commandes de renvoi et révocation. Aucun compte ni accès métier avant acceptation. Les comptes déjà présents sont refusés : leur association reste une commande séparée qui conserve leur mot de passe.

Lien aléatoire de 24 heures dont seul le SHA-256 est stocké. Fragment retiré de la barre d’adresse à l’ouverture, jeton transmis dans le corps protégé par CSRF, jamais renvoyé dans une API ni inscrit dans l’audit. Le renvoi remplace le jeton ; expiration, révocation et usage unique sont vérifiés côté serveur. L’acceptation exige un mot de passe confirmé conforme aux règles centrales, revalide les droits de l’émetteur, crée atomiquement le compte, son seul accès et l’audit, sans connexion automatique. Les modifications de droits et acceptations sont sérialisées dans le même ordre ; contraintes insensibles à la casse pour l’identifiant et l’e-mail des invitations.

Transport synchrone partagé avec la récupération : fichiers privés en développement, boîte en mémoire dans les tests ; SMTP réel à configurer et valider. Échec d’envoi affiché avec possibilité de renvoi ; aucun e-mail réel envoyé dans ce lot. L’historique réserve l’identifiant et l’adresse, y compris après révocation : pas de recyclage automatique ni d’édition du destinataire/rôle d’une invitation ; l’administration peut créer un compte par le parcours existant si nécessaire. File persistante, relances automatiques et limitation distribuée restent à réaliser. Acceptation limitée par IP, administration limitée aux sessions autorisées sans quota d’envoi spécifique pour l’instant.

Sept tests fonctionnels et un test de double acceptation PostgreSQL ; suite portail de 62 tests (concurrence réservée à PostgreSQL), typage/build. La CI vérifie désormais aussi le portail sur PostgreSQL. Migrations 0003 et 0004 appliquées localement. Revue esthétique différée.

## Fonctionnalité 29 — file persistante des e-mails du portail

Invitations et récupérations ne dépendent plus d’un envoi SMTP dans la requête web. Le message est chiffré Fernet dans la base centrale, avec expiration, état, nombre d’essais et réservation de traitement ; création de la demande, mise en file et audit sont transactionnels. Le navigateur indique « mis en file », sans annoncer une livraison réussie. Un worker traite les messages via dispatch_portal_mail (lot, boucle ou état agrégé sans envoi) ; le service Docker portal-mail est fourni. Commandes et configuration dans docs/PORTAL_MAIL.md.

Réservation atomique de 60 secondes, reprise après arrêt du worker, cinq tentatives SMTP maximum et délais croissants. Contrôle avant envoi des liens expirés, remplacés, acceptés, révoqués ou invalidés par le compte/droits ; aucun envoi dans ces cas. Destinataire, corps et jetons ne sont ni en clair dans la table ni dans les audits. Contenu effacé après succès, expiration ou échec définitif ; traces d’état conservées. Clé PORTAL_MAIL_KEY obligatoire en production, à sauvegarder séparément et à partager entre serveur et worker. Transport fichier privé en développement, mémoire pendant les tests. Aucun e-mail réel envoyé.

Limites explicites : livraison SMTP au moins une fois (doublon possible après arrêt entre envoi et confirmation), réception/lecture/rebonds non prouvés, supervision avancée et conservation à définir. Une rotation de clé rend la file précédente illisible sans ancienne clé. Pas encore de notifications métier ou rappels automatiques ; ce lot fiabilise uniquement les e-mails de comptes existants. SMTP réel non configuré et worker à maintenir actif ; le serveur web seul n’envoie plus ces messages. Les limites d’administration/invitations du lot 28 restent valables.

Sept tests de file et un test de réservation concurrente PostgreSQL ajoutés ; suites de récupération/invitation adaptées à la livraison différée, 70 tests portail (deux réservés à PostgreSQL), typage/build et CI complète. Migration 0005 appliquée localement. Revue esthétique différée.

## Fonctionnalité 30 — affectations en lot des prospects Isolation

L’administrateur Isolation sélectionne jusqu’à 25 prospects de la page courante et confirme une affectation/réattribution vers un setter actif ou un retrait commun, avec motif obligatoire. Annuaire central recherché et paginé ; chaque affectation exige une attestation liée au prospect, au setter cible et à l’acteur. Le lot ne fait ni appel, ni Lookup, ni modification de qualification, rappel, historique de visite ou résultat technique. Setter/client et identités Assurance sont refusés côté API.

Toutes les révisions sont vérifiées dans une transaction : prospect manquant/modifié, cible déjà identique, attestation invalide ou erreur d’audit annulent le lot entier. Les écritures sont ordonnées par identifiant et utilisent la même version commune que les affectations unitaires et activités. Chaque prospect reçoit une entrée d’audit avant/après avec motif et référence de lot. Aucun transfert ne réécrit le setter d’origine des visites.

Un identifiant de requête conserve un résultat historique minimal (identifiants/révisions), sans coordonnées. Une reprise identique par le même administrateur ne recommence pas les écritures ; réutilisation par un autre acteur ou pour un contenu différent refusée. Une reprise peut retourner la révision historique du lot si le dossier a évolué depuis : recharger la liste pour l’état courant. Les attestations ne sont pas exigées à nouveau pour lire le résultat d’un lot déjà accepté. Après une coupure réseau, le formulaire conserve son identifiant tant que la sélection, la cible ou le motif ne changent pas ; un rechargement complet perd cette continuité côté navigateur mais les révisions empêchent de réappliquer le lot ancien.

Limites : sélection de la page courante seulement, effacée lors d’un changement de page/filtre ; pas de sélection implicite des milliers de résultats ni de répartition automatique équitable entre setters. Les fiches déjà affectées à la cible doivent être désélectionnées. Les attestations centrales restent valides deux minutes au maximum. Six tests fonctionnels et deux tests de concurrence PostgreSQL ajoutés ; suite core de 133 tests (onze réservés à PostgreSQL), typage/build, contrôle des migrations et CI. Migration 0012 appliquée localement. Revue esthétique différée.

## Fonctionnalité 31 — notifications internes des incidents Assurance

Boîte de notifications persistante dans l’espace Assurance des setters et administrateurs, avec nombre d’événements liés aux tâches ouvertes et nombre de non-lus. Un compte rendu Non/avec problème et chaque signalement ultérieur créent une notification distincte dans la transaction de l’événement ; les reprises idempotentes ne la dupliquent pas. Une notification de reprise est créée pour chaque tâche déjà ouverte sans notification lors de la migration. Un signalement ne crée toujours qu’une seule tâche par rendez-vous.

Liste paginée, filtres suivi ouvert/résolu/tous et non lues, date de lecture par utilisateur, priorité/échéance actuelles et référence de tâche. Lecture explicite et idempotente, avec audit ; lire ne modifie ni la révision, ni l’échéance, ni la clôture de la tâche. L’administrateur ne marque pas comme lu pour le setter. La boîte suit le responsable actuel de la tâche : l’ancien setter perd l’accès après transfert, le nouveau voit ses propres états de lecture. Le verrou de tâche revalide ce périmètre avant d’enregistrer une lecture. Clôture et réouverture changent l’état actif des notifications sans effacer les lectures ; une réouverture administrative ne crée pas de nouvel événement non lu dans ce lot.

Aucun accès conseiller ou identité Isolation, y compris par URL directe. Réponses par liste explicite de champs, sans nom de prospect, coordonnées, note d’incident ou identité de setter ; aucun cache. La boîte s’actualise toutes les 30 secondes lorsque la page est visible, manuellement et après les commandes de tâche du navigateur. Les événements ouverts restent affichables après déconnexion/lecture jusqu’à résolution de la tâche. Le nombre de notifications compte les événements, pas les tâches distinctes ; une tâche peut avoir plusieurs signalements. Le bouton ouvre les tâches de suivi, dont les identifiants sont désormais affichés.

Huit tests fonctionnels et un test de double lecture PostgreSQL ajoutés : autorisations, lecture indépendante, transfert, clôture/réouverture, idempotence, reprise des tâches ouvertes, filtres/pagination et rollback si notification ou audit échoue. Suite Assurance de 154 tests (19 réservés à PostgreSQL), TypeScript/build et contrôle des migrations ; migrations 0015/0016 appliquées localement. Limites : notifications internes uniquement, aucun e-mail métier, rappel programmé, notification de réattribution/réouverture dédiée, push ou escalade automatique ; ces parcours restent à livrer séparément. Aucun message externe envoyé. Revue esthétique différée.

## Fonctionnalité 32 — e-mails de notification des suivis Assurance

Les événements de compte rendu nécessitant un suivi et les nouveaux signalements alimentent désormais la file chiffrée du portail via un relais serveur. Assurance expose seulement les références d’événement, dates et identifiants centraux du setter actuel, sur des routes signées avec clé dédiée et durée de 60 secondes ; les tickets utilisateurs n’y donnent aucun accès. Le portail ne se connecte jamais à la base Assurance. Il résout lui-même les comptes, rôles et adresses, sans transmettre l’annuaire central à Assurance.

Relais persistant par pages de 100 événements, curseur reprenant après panne, nouvelle exploration après fin de parcours et registre unique événement/destinataire pour éviter les doubles mises en file, y compris entre relais concurrents. Compte actif, rôle setter Assurance actif, adresse valide et non ambiguë requis. Avant chaque tentative SMTP, les droits centraux, l’adresse, la tâche ouverte et le responsable sont revérifiés. Assurance indisponible entraîne une reprise ; une tâche clôturée ou réattribuée n’est pas envoyée à l’ancien responsable après contrôle. Le prochain parcours peut notifier le nouveau setter. Message neutre, sans coordonnées, note, nom ou identifiant de prospect, avec lien vers /crm exigeant la connexion normale. Aucune donnée de setter n’est envoyée au conseiller.

Deux commandes distinctes et services Docker : relay_assurance_mail met en file, dispatch_portal_mail envoie. Configuration, diagnostics sans données personnelles et limites documentés dans docs/PORTAL_MAIL.md. Seuls les événements des sept derniers jours et les tâches ouvertes sont concernés ; les notifications de reprise historique ne sont pas envoyées. Une lecture d’e-mail ne clôture rien. Les garanties sont celles de SMTP au moins une fois : doublon possible après arrêt entre envoi et confirmation, réception/lecture non prouvées.

Cinq tests Assurance et neuf tests portail ajoutés, plus une concurrence PostgreSQL de déduplication du relais ; suites de 159 tests Assurance et 80 tests portail (respectivement 19 et trois réservés à PostgreSQL), contrôles des migrations et CI. Migration portail 0006 appliquée localement. Tests SMTP en mémoire seulement, aucun message externe envoyé. Limites : exploitation des deux workers et SMTP réel à configurer/valider ; pas de rappels périodiques, escalades, renvoi automatique d’un même événement après échec définitif/changement d’adresse, ni notification dédiée de réouverture. Fenêtre de sept jours ; l’alerte interne reste la référence au-delà. Revue esthétique différée.

## Fonctionnalité 33 — rappels des tâches en retard et comptes rendus manquants

Politique globale Assurance administrable : activation par type, intervalle de tâche, délai après fin de rendez-vous et intervalle des comptes rendus. Par défaut actifs, intervalles de 24 heures et délai de compte rendu de 24 heures ; heures écoulées UTC, sans jours ouvrés. Motif, révision et audit atomique des changements. Ces règles n’altèrent ni les échéances des tâches ni les résultats des rendez-vous.

Le worker Assurance produit un événement pour la seule période courante par tâche dépassée/setter actuel ou rendez-vous sans compte rendu/conseiller concerné. Déduplication par objet, ancrage temporel, destinataire, règle et période, avec verrouillage transactionnel et contrainte unique ; pas de rafale rétroactive après arrêt du worker. Les événements constituent la trace automatique de génération, sans inventer un auteur humain. Aucun résultat Non ou incident déduit d’un compte rendu manquant.

Liste de rappels actifs paginée dans le CRM, compteurs, commandes vers les tâches et rendez-vous et réglage administrateur. Les conseillers ne voient que leurs rappels de compte rendu, sans aucune donnée de setter ; les setters voient seulement leurs rappels de tâches courantes. Clôture, réponse, annulation, report, nouvelle échéance, transfert, désactivation ou fin de période invalident immédiatement l’éligibilité serveur ; la liste visible se rafraîchit manuellement ou toutes les 60 secondes. Les lectures ne résolvent rien. L’historique est conservé en base, sans écran d’historique exhaustif dans ce lot.

Le relais e-mail accepte un flux de rappels distinct des incidents, avec curseur et registre événement/destinataire propres. Résolution centrale du rôle setter/conseiller et adresse, message neutre et contrôle de l’état métier avant SMTP ; les rappels devenus obsolètes ne sont pas envoyés après contrôle. Un changement de règle invalide les anciens événements et peut recréer un rappel courant au prochain passage. Services Docker, commandes et limites dans docs/PORTAL_MAIL.md. Aucun e-mail réel envoyé ; SMTP en mémoire pendant les tests.

Dix tests fonctionnels Assurance et une concurrence PostgreSQL ajoutés, plus quatre tests portail des flux et rôles ; suites de 170 tests Assurance (20 réservés à PostgreSQL) et 84 tests portail (trois réservés à PostgreSQL), typage/build et contrôles des migrations. Migrations Assurance 0017/0018 et portail 0007 appliquées localement. Limites : exploitation des trois workers et SMTP réel à valider, pas d’escalade administrateur, jours ouvrés, quota journalier par utilisateur ou réglage individuel. Le balayage est complet et en flux, sa capacité doit être mesurée à grande échelle. Revue esthétique différée.

## Fonctionnalité 34 — escalades administrateurs Assurance

Les règles de rappel proposent une escalade facultative, désactivée initialement, pour les tâches durablement en retard et les comptes rendus toujours manquants. Seuils initiaux : 72 heures après l’échéance de tâche, ou 72 heures supplémentaires après le délai normal de compte rendu ; répétition toutes les 24 heures. Seuils réglables de 1 à 2160 heures et répétition de 1 à 720 heures, avec révision et motif audités. Le type de rappel parent doit rester activé. Heures UTC écoulées, sans jours ouvrés.

Les administrateurs Assurance disposent d’un compteur et d’un filtre réservé aux escalades dans les rappels actifs. Aucune réaffectation, clôture ou réponse négative automatique. Un transfert de tâche conserve la supervision administrative sans recréer l’escalade de la même période. Résolution, compte rendu, report, nouvelle échéance, désactivation ou changement de règle invalident les événements concernés. Génération transactionnelle et idempotente, limitée à la période courante après une panne ; historique conservé en base, sans écran exhaustif ni acquittement dédié.

Un troisième flux du relais central adresse un message neutre à chaque administrateur disposant explicitement d’un accès Assurance actif, avec compte actif et adresse valide non ambiguë. Les administrateurs Isolation et les superutilisateurs sans cet accès sont exclus. Assurance ne reçoit aucun annuaire central : il expose une référence de diffusion administrative signée, sans donnée de prospect. Registre de déduplication par événement/destinataire et recontrôle du rôle et de la situation avant chaque tentative SMTP. Les workers existants suffisent ; configuration dans docs/PORTAL_MAIL.md.

Huit tests fonctionnels et une concurrence PostgreSQL ajoutés côté Assurance, quatre tests portail supplémentaires. Suites : 179 tests Assurance (21 réservés à PostgreSQL), 88 tests portail (trois réservés à PostgreSQL), contrôles des migrations et typage/build. Migration Assurance 0019 appliquée localement. Aucun e-mail réel envoyé : SMTP en mémoire pour les tests. Limites : diffusion à tous les administrateurs Assurance actifs, pas de choix individuel ou de quotas ; capacité de balayage et de diffusion à mesurer. SMTP réel et exploitation des workers restent à valider ; doublon possible après arrêt entre SMTP et confirmation, réception non prouvée. Revue esthétique différée.

## Fonctionnalité 35 — observations Isolation partagées au client

Depuis une visite Isolation, le setter actuellement responsable du prospect ou l’administrateur consulte les observations et publie ou retire explicitement une note/qualification pour le client de cette visite. Les observations existantes et futures restent internes par défaut. La publication concerne ce client sur toutes ses visites du même dossier, y compris l’historique annulé ; elle ne donne aucun droit à un autre client lié au même prospect. Le client ne peut ni publier, ni modifier l’observation, ni accéder à la file interne. Pagination, actualisation et confirmation avec motif sont disponibles dans le parcours Visites → Observations partagées.

Le portail client ne reçoit que les observations publiées : texte, qualification et anciennes/nouvelles dates de rappel éventuelles, date, rôle et identifiant central de l’auteur d’origine. Les noms d’auteurs ne sont pas résolus par ce lot ; l’identité est conservée par identifiant, même après transfert du dossier. Aucun motif interne de publication, audit, demande technique, empreinte ou résultat Lookup n’est exposé. Cette publication ne modifie pas l’observation source, la qualification courante, les résultats de visite ni l’état technique de ligne.

Publication et retrait utilisent la même révision transactionnelle de prospect que l’affectation et les observations. Un ancien responsable est refusé, une version périmée ou une visibilité déjà identique donne un conflit. Une contrainte unique activité/client conserve le choix courant ; l’audit contient auteur, destinataire, visite, états avant/après, motif et révision, sans recopier le texte. Une erreur d’audit annule visibilité et révision. Les lectures sont sans cache. Le retrait bloque les prochaines requêtes, sans effacer ce qui a déjà été lu ou copié ; l’utilisateur actualise l’écran pour voir le nouvel état. Après une réponse réseau perdue, recharger avant de recommencer : pas de jeton de reprise dédié dans ce lot.

Huit tests fonctionnels et deux tests de concurrence PostgreSQL ajoutés (double publication et publication face à un transfert). Suite core : 143 tests, dont 13 réservés à PostgreSQL ; tests ciblés revérifiés après ajustements, contrôle des migrations, typage et build. La CI PostgreSQL inclut le nouveau module. Migration core 0013 appliquée localement. Limites : partage observation par observation via une visite existante, sans notification e-mail, export dédié, sélection en lot ou règle d’expiration ; aucun partage automatique des anciennes notes. Les durées de visibilité/conservation restent à valider avec le client. Revue esthétique différée.

## Fonctionnalité 36 — répartition bornée des prospects Isolation

L’administrateur Isolation sélectionne jusqu’à 25 prospects sans responsable sur la page courante et jusqu’à 25 setters depuis l’annuaire central paginé. Une prévisualisation serveur, sans écriture ni réservation, répartit les prospects par identifiant croissant, à tour de rôle entre les identifiants de setters croissants. Les compteurs indiquent les parts avant confirmation ; l’écart dans ce lot est au plus un. Un setter sélectionné peut recevoir zéro prospect si les destinataires sont plus nombreux que les dossiers. La charge antérieure, les disponibilités et les lots précédents ne sont pas utilisés : ce lot ne promet pas un équilibrage global.

La confirmation exige un motif et une attestation centrale récente pour chaque couple prospect/setter effectivement utilisé. Les noms sont issus des attestations, jamais du navigateur. Seuls les administrateurs Isolation peuvent prévisualiser ou confirmer. Le serveur recalcule la répartition ; un prospect absent, déjà affecté ou dont la révision a changé annule tout le lot. Verrous dans l’ordre des identifiants et version commune avec les affectations, activités, visites et partages. Aucune réattribution automatique, aucun appel, Lookup ou changement de qualification. Les audits par prospect conservent le mode round_robin, le lot, les états avant/après et le motif.

Le registre de lots existant distingue la répartition d’une affectation manuelle. Une confirmation identique du même acteur retourne le résultat historique sans refaire les écritures, même si les preuves ont expiré ; une réutilisation du même identifiant avec un autre contenu/acteur est refusée. Le résultat contient les identifiants des cibles et révisions historiques, sans téléphone ni nom. L’interface conserve son identifiant tant que sélection, setters et motif ne changent pas ; après rechargement complet, cette continuité est perdue. Le parcours renouvelle les preuves avant confirmation et peut donc échouer côté annuaire si un destinataire a depuis perdu ses droits, même pour une reprise historique ; recharger les prospects pour vérifier l’état.

Six tests fonctionnels et deux tests de concurrence PostgreSQL ajoutés : aperçu sans écriture, équilibre déterministe, reprise et séparation des modes, permissions/preuves/bornes, rollback, 25 prospects, concurrence avec l’affectation manuelle et double confirmation. Suite core de 151 tests (15 réservés à PostgreSQL), tests ciblés, contrôle des migrations, typage/build ; aucune migration nécessaire. Limites : page courante uniquement, aucune sélection massive ou exécution planifiée, pas de pondération ou de quota par setter et pas de réservation des dossiers par l’aperçu. Les droits attestés peuvent rester valables deux minutes après révocation. Revue esthétique différée.

## Fonctionnalité 37 — journal d’administration des accès du portail

Depuis Utilisateurs et accès → Consulter le journal des accès, un administrateur consulte les événements historiques de ses seuls espaces explicitement administrés : accès accordé/modifié, invitation créée/renouvelée/révoquée/acceptée. Liste de 25 événements par page, tri du plus récent au plus ancien avec identifiant départageant les dates égales ; filtres par action, identifiant numérique d’auteur et dates UTC incluses. Aucun nouveau droit implicite pour un superutilisateur central. Une suspension ou perte du rôle administrateur bloque les requêtes suivantes immédiatement.

Réponses par liste explicite de champs : action/libellé, date, auteur central actuel (identifiant et nom de compte), identifiant du compte concerné, rôle/état avant et après, référence UUID d’invitation et type d’association lorsque ces informations existent. Aucune sérialisation brute des métadonnées : adresses, mots de passe, jetons, contenu chiffré et champs inconnus sont exclus. Une trace dont l’auteur a été supprimé reste affichée sans identité d’auteur ; les champs historiques absents ou mal formés sont omis. Aucun nom de compte cible ou adresse d’invité n’est résolu par cette route. Lecture seule, sans cache ni écriture récursive de consultation.

Sept tests fonctionnels ajoutés : périmètres, rôles/révocation, liste de champs et secrets imbriqués, dates et pagination, filtres invalides/écritures refusées, parcours réel de création/modification d’accès et suppression d’auteur. Suite portail de 95 tests (trois réservés à PostgreSQL), contrôle des migrations, typage/build et CI complète. Aucune migration nécessaire. Limites : journal des accès et invitations seulement, pas de connexions globales, d’événements mail ou d’audit métier centralisé ; pas d’export, de notification ou de scellement cryptographique. Les noms d’auteurs sont ceux des comptes actuels, sans instantané historique. Les commandes serveur qui n’ont pas écrit ces événements ne sont pas reconstituées. Conservation et archivage restent à définir. Revue esthétique différée.

## Fonctionnalité 38 — révocation des autres sessions centrales

Dans Mon compte et mes sessions, un utilisateur authentifié confirme son mot de passe actuel pour déconnecter ses autres sessions du portail AMX, sans changer son mot de passe ni ses accès. La session utilisée est renouvelée et conservée ; les onglets partageant le même cookie restent donc connectés. Le parcours reste accessible aux comptes sans espace. Protection CSRF, validation stricte des champs et quota de cinq tentatives par minute partagé avec le changement de mot de passe.

Un compteur de révocation par compte est contrôlé à chaque authentification par session du portail. Les anciennes sessions sont refusées au prochain accès protégé et ne peuvent plus obtenir de ticket métier ; les routes publiques permettent de retrouver un jeton CSRF et de se reconnecter normalement. Chaque nouvelle connexion adopte le compteur courant. Les sessions antérieures au déploiement restent compatibles jusqu’à une révocation. Incrément et audit sans donnée de session sont atomiques ; relecture verrouillée du compte et contrôle du compteur empêchent deux anciennes sessions concurrentes de se conserver toutes les deux. Une erreur d’audit annule la révocation.

Sept tests fonctionnels et une concurrence PostgreSQL ajoutés ; suite portail de 103 tests (quatre réservés à PostgreSQL), contrôle des migrations et typage/build. Migration portail 0008 appliquée localement. Vérifications avec véritables sessions et CSRF : autre compte préservé, rotation courante, ancienne session refusée, reconnexion au compteur courant, refus des mots de passe incorrects/champs supplémentaires, rollback et limitation des tentatives. Aucun jeton, identifiant de session ou mot de passe conservé dans l’audit.

Limites : révocation des sessions centrales seulement, sans liste d’appareils ni nombre de sessions actives. La session historique Isolation reste indépendante. Les tickets métier déjà émis peuvent rester valables deux minutes et une requête déjà authentifiée n’est pas interrompue. Les anciennes lignes de session expirent selon les mécanismes Django habituels ; cette action ne les efface pas toutes immédiatement. Une perte de réponse après révocation peut imposer une reconnexion sur l’appareil courant ; le compteur reste la référence. Pas de MFA ou de révocation immédiate des tickets métiers dans ce lot. Revue esthétique différée.

## Fonctionnalité 39 — connexion et disponibilité Google/Microsoft

Conseiller Assurance et client Isolation connectent leur propre agenda principal depuis Mon compte et mes sessions. Un fournisseur Google ou Microsoft par espace ; remplacement explicite par un nouveau consentement, déconnexion avec révision et consultation des seules périodes occupées sur une fenêtre maximale de 31 jours. Calendly exclu à la demande de l’utilisateur. Les boutons indiquent la configuration manquante côté serveur.

OAuth serveur avec PKCE, état aléatoire haché, tentative liée à la session/espace/fournisseur et consommée une fois sous dix minutes ; secrets et jetons chiffrés avec clé dédiée. Callback relayé par le frontend avec session/CSRF, code retiré de l’URL ; cookies Strict conservés et referrer supprimé. Access/refresh tokens jamais exposés au navigateur. Les renouvellements sont sérialisés et persistés, y compris rotation du refresh token Microsoft ; une déconnexion empêche un ancien callback de reconnecter. Rôles vérifiés à chaque usage, aucune action pour un autre propriétaire. Audits minimaux sans secret, erreurs fournisseur neutralisées.

Google utilise freeBusy ; Microsoft calendarView (occurrences développées, pages contrôlées). Aucun intitulé, participant ou organisateur privé retourné. Les erreurs, pages excessives ou réponses partielles ne donnent jamais un agenda libre. Treize tests fonctionnels/adaptateurs et deux concurrences PostgreSQL ajoutés ; suite portail de 118 tests (six réservés à PostgreSQL), tests ciblés, migrations et typage/build. Migration portail 0009 appliquée localement. Configuration et limites dans docs/CALENDARS.md.

Limites : première étape connexion/disponibilité seulement ; création, report, annulation et réconciliation des rendez-vous externes restent à livrer séparément, les rendez-vous CRM restant internes. Agenda principal uniquement, aucune réservation par une lecture ; contrôles de disponibilité ponctuels sans garantie transactionnelle fournisseur. Déconnexion locale sans révocation du consentement fournisseur ni suppression d’événements. Pas de connexion réelle validée sans applications OAuth et comptes de recette du client. Tests HTTP simulés, aucun appel réel aux fournisseurs. Exploitation, consentements Google/tenant Microsoft, purge des tentatives et conservation des clés à valider avant production. Revue esthétique différée.

## Fonctionnalité 40 — publication des rendez-vous Google/Microsoft

Activation explicite par conseiller Assurance/client Isolation depuis Mon compte et mes sessions. Publication unidirectionnelle des rendez-vous futurs : création, report, retrait après annulation CRM. Worker sync_calendars et service Docker portal-calendars, synchronisation manuelle, pause, liste paginée des derniers états et erreurs. Découverte par API métier avec ticket du propriétaire, sans accès croisé aux bases, bornée à 5000 rendez-vous futurs par connexion/passage ; les sources connues sont également relues pour traiter les annulations. Filtre upcoming ajouté aux visites Isolation avec contrôle de périmètre.

Événement privé à libellé neutre sans identité, setter, participant, invitation ou rappel. Marqueur de propriété, ETag/If-Match, contrôle préalable des disponibilités excluant le propre événement. Les participants ou changements d’horaires externes bloquent les mises à jour. Clé durable avant écriture et recherche de reprise : pas de nouvelle création aveugle après une réponse incertaine. Les droits révoqués arrêtent la connexion. Retrait explicite avant remplacement/déconnexion ; récupération par confirmation de nettoyage manuel avec mot de passe actuel, révision et audit atomique. Cette confirmation ne supprime rien à distance.

Quinze tests fonctionnels/adaptateurs et une concurrence PostgreSQL ajoutés au portail ; un test de filtre Isolation. Suite portail de 134 tests (sept réservés à PostgreSQL), tests client Isolation, contrôle des migrations, typage et build frontend. Migration portail 0010. Tests fournisseurs simulés ; applications OAuth et comptes de recette du client toujours nécessaires pour valider les consentements réels.

Limites : agenda principal uniquement, pas de synchronisation bidirectionnelle/webhooks ni d’invités. Confirmation CRM et publication externe ne sont pas atomiques ; un conflit externe laisse le rendez-vous interne intact et en erreur de publication. Modifications concurrentes chez le fournisseur possibles entre contrôles. Un état incertain impose une vérification manuelle ; retrait potentiellement partiel. Le registre expose le dernier état, les audits gardent les actions techniques. Clés, worker, ALLOWED_HOSTS internes et configuration OAuth à déployer ; aucune preuve de présence ou résultat métier déduite de l’agenda. Calendly reporté. Revue esthétique différée.

## Fonctionnalité 41 — chronologie des interactions des fiches Assurance

La fiche prospect rassemble désormais une chronologie des notes, documents, rendez-vous enregistrés, comptes rendus et signalements. Lecture seule, 25 lignes par page, tri stable par date décroissante puis type/identifiant, filtres par type et intervalle ISO 8601 avec décalage explicite (bornes incluses). L’interface permet de filtrer, actualiser et parcourir les pages sans prise en charge du dossier. Les ajouts récents apparaissent après actualisation ; pas de rafraîchissement automatique dans ce lot.

Chaque source est filtrée côté serveur avant union/pagination SQL : conseiller limité à ses propres notes/documents et rendez-vous ; setter aux notes/documents internes et à ses rendez-vous ; administrateur à l’ensemble du dossier. Le périmètre de la fiche est vérifié avant la lecture, y compris par URL directe. Liste explicite de champs sans auteur, identité setter, attribution, métadonnée d’import, hash ou contenu binaire. Réponses sans cache et aucune écriture lors de la consultation. Les corps de notes et comptes rendus déjà autorisés sont affichés comme texte, les documents sont représentés par leur nom ; leurs téléchargements restent dans le parcours documents existant.

Sept tests ajoutés : cinq sources, confidentialité inter-conseillers/setters/contacts/espaces, dates et types invalides, bornes incluses, pagination avec dates identiques, absence de modification/audit de lecture et conservation d’un rendez-vous annulé. Suite Assurance de 186 tests (21 réservés à PostgreSQL), typage/build frontend, vérification des migrations et CI PostgreSQL. Aucune migration ni nouvel appel fournisseur.

Limites : chronologie des enregistrements existants, pas un journal exhaustif des modifications. Un rendez-vous apparaît à sa date de création avec son état actuel ; reports, annulations détaillées, changements commerciaux et interventions administrateur restent dans leurs journaux dédiés. Aucune identité interne résolue. Appels Phonetico, cycles des mandats/contrats, champs métier définitifs et règles de visibilité complémentaires restent à livrer/valider. La présence de cette chronologie ne signifie pas que toutes les fiches métier sont terminées. Revue esthétique différée.

## Fonctionnalité 42 — partage sélectif des champs métier au conseiller Assurance

**Suivi de livraison : [PR #46](https://github.com/Gi554/callverify/pull/46).** Vérifications locales réussies ; validation CI et fusion consultables sur la PR. L’incident GitHub Actions du 19 octobre 2026 a retardé la validation. L’utilisateur a autorisé la préparation isolée du lot suivant pendant cette attente, sans inverser les fusions.

L’administration coche « Visible au conseiller » dans Statuts et champs métier pour publier le libellé, le type et la valeur actuelle d’un champ sur les dossiers autorisés du conseiller. Tous les champs existants et nouveaux restent internes par défaut ; aucune donnée existante n’est publiée par le déploiement. Option globale par champ et non par prospect/conseiller. Le setter voit la mention de partage au moment de sa saisie. Le conseiller consulte une section en lecture seule de sa fiche et peut l’actualiser ; aucun accès au schéma complet ou aux commandes de saisie internes n’est ajouté.

Route dédiée avec contrôle du rôle et du périmètre contact existant (affectation directe ou rendez-vous du conseiller). Seuls les champs actifs dont l’option est le booléen vrai sont retournés, via une liste de propriétés explicite. Champs inconnus, internes, archivés, configuration des obligations/choix et métadonnées d’auteur/setter restent exclus. Une valeur fausse reste Non et une valeur absente reste Non renseigné. Le retrait du partage ou l’archivage s’applique aux requêtes suivantes sans effacer les valeurs conservées. La modification de visibilité réutilise la révision de schéma, le motif obligatoire, le verrou et l’audit atomique de configuration ; la saisie interne reste protégée par prise en charge et révisions.

Sept tests ajoutés pour défaut privé historique, valeurs non booléennes de configuration, liste de champs, rôles/périmètres/espaces, lecture seule, retrait/archivage, révisions, rollback d’audit et mises à jour internes. Suite Assurance de 193 tests (21 réservés à PostgreSQL), contrôle des migrations, typage/build frontend et CI PostgreSQL. Aucune migration : option stockée dans le schéma JSON existant avec défaut de refus au niveau de la lecture.

Limites : partage global de champs actifs uniquement ; pas d’exception par dossier, de publication figée, de notifications ni de synchronisation automatique des écrans déjà ouverts. Les valeurs déjà consultées ne sont pas effacées du navigateur par une révocation ultérieure. Notes/documents internes, appels et journaux administrateurs ne sont pas partagés par cette option. Les champs métier obligatoires définitifs et le cycle mandats/contrats restent à préciser. Revue esthétique différée.

## Fonctionnalité 43 — partage explicite des documents internes Assurance

**Livraison : PR #47 vers staging, puis [PR #48 vers main](https://github.com/Gi554/callverify/pull/48).** L’utilisateur a autorisé la poursuite pendant l’incident Actions. Le lot 42 a ensuite été fusionné dans main via la PR #46 ; les documents sont passés par la PR #47 vers staging puis la [PR #48 vers main](https://github.com/Gi554/callverify/pull/48).

L’administration peut publier un document interne existant vers tous les conseillers ayant accès au dossier. Nom de fichier public distinct obligatoire, extension conservée, motif et confirmation de vérification du contenu/métadonnées exigés. Aucun document existant ou nouvel envoi n’est partagé par défaut. Le fichier original reste immuable, attribué à son auteur et accessible dans le parcours interne ; publication/retrait modifient seulement une autorisation et un nom public avec révision attendue et audit atomique avant/après. Les documents personnels des conseillers ne peuvent pas être publiés par cette commande.

Liste, téléchargement et chronologie utilisent la même autorisation : le conseiller voit ses propres documents et les documents internes publiés de ses seuls dossiers. Sur un partage, le nom interne et l’identité de l’auteur ne sont jamais renvoyés automatiquement ; l’en-tête de téléchargement et la chronologie utilisent le nom public. Le retrait coupe les prochaines requêtes sans supprimer le fichier interne. L’administration contrôle la publication depuis la liste des documents de la fiche, sans nécessiter de verrou de saisie puisque le contenu du document n’est pas modifié.

Huit tests fonctionnels et une concurrence PostgreSQL ajoutés : privé par défaut, publication/listes/chronologie/téléchargement, nom public et confidentialité des métadonnées applicatives, retrait, rôles/périmètres, séparation des fichiers personnels, révision, validation de la revue, audit et rollback. Migration Assurance 0020 ajoutant les trois attributs de partage avec valeurs privées par défaut. Tests fournisseurs inexistants : aucun service externe sollicité. Typage/build et suite Assurance de 202 tests (22 réservés à PostgreSQL) vérifiés avant publication de la PR, y compris le lot 42 présent dans staging.

Limites : partage du fichier intégral à tous les conseillers autorisés du dossier, sans destinataire individuel ni expiration. La confirmation de revue est humaine : pas de suppression automatique des métadonnées embarquées, de caviardage ou d’analyse du contenu binaire. Pour un fichier contenant des informations internes, ne pas le publier ; préparer et déposer une version expurgée avant de l’autoriser. Révocation effective aux prochaines requêtes, sans récupération des copies déjà téléchargées ni rafraîchissement automatique des écrans. Notes internes non partagées par ce lot. Revue esthétique différée.

## Fonctionnalité 44 — version publique des notes internes Assurance

**Suivi de livraison : [PR #49 vers staging](https://github.com/Gi554/callverify/pull/49), puis PR distincte de staging vers main.** Préparation isolée autorisée pendant l’attente de la CI. Les champs et les documents ont été livrés avant les notes ; chaque lot conserve ses vérifications et ses PR propres.

L’administration rédige explicitement une version destinée aux conseillers autorisés du dossier, avec confirmation de revue et motif. La zone de rédaction ne reprend pas automatiquement la note interne. Original et auteur restent inchangés ; seule la copie publique est retournée au conseiller dans la liste et la chronologie. Aucun partage par défaut. Les notes personnelles des conseillers restent réservées à leur auteur et à l’administration et ne peuvent pas être publiées par cette commande.

Publication et retrait exigent une révision attendue et écrivent un audit atomique avant/après, contenant la version publique précédente. Le retrait efface la copie publique courante sans effacer l’original ni son historique administratif ; une nouvelle publication exige une nouvelle version et revue. Liste sans cache, contrôle du périmètre contact à chaque requête et absence d’auteur, métadonnée de revue ou texte interne dans les réponses conseiller. Aucun champ de partage n’est accepté par l’ajout de note ordinaire. L’administrateur utilise les commandes de publication dans la liste des notes de la fiche ; pas de verrou de saisie requis pour gérer la copie d’une note immuable.

Huit tests fonctionnels et une concurrence PostgreSQL ajoutés : défaut privé, copie seule dans liste/chronologie, retrait, original conservé, rôles/espaces/périmètres, notes personnelles, validation de revue et texte, révisions, audit et rollback. Migration Assurance 0021 : trois attributs avec partage désactivé et copie vide pour l’historique. Suite Assurance de 211 tests (23 réservés à PostgreSQL), typage/build et contrôle des migrations avant publication ; aucun fournisseur externe sollicité.

Limites : publication à tous les conseillers autorisés du dossier, pas par destinataire ni avec expiration. Revue humaine du texte, sans analyse automatique des identités saisies. L’auteur et le texte internes ne sont jamais copiés automatiquement, mais l’administration reste responsable du contenu qu’elle rédige. La date présentée est celle de la note originale, pas celle de publication ; les dates de publication/retrait sont dans les audits. Pas de notification, export dédié ou actualisation automatique des écrans, et aucune récupération des informations déjà consultées. Revue esthétique différée.

## Fonctionnalité 45 — import des champs personnalisés Assurance

L’administrateur associe les colonnes CSV/XLSX aux champs métier actifs depuis l’aperçu existant. Mapping métier facultatif : aucune association conserve l’import brut sans obligations métier ; au moins une association applique la validation de tous les champs actifs, y compris les obligations. Booléens oui/non, true/false ou 1/0 (casse ignorée), dates AAAA-MM-JJ ou cellule Excel date à minuit, choix exacts et textes de 2000 caractères maximum. Les coordonnées restent brutes, sans normalisation, dédoublonnage ni fournisseur externe. Une erreur métier rejette la ligne entière avec numéro physique et motif dans le rapport téléchargeable.

Révision de schéma prise à l’aperçu, vérifiée avant validation puis sous verrou transactionnel à l’insertion. Mapping limité aux clés actives et colonnes distinctes, y compris entre coordonnées et champs métier. Historique d’import conservant mapping et révision, valeurs typées sur les nouveaux contacts. Identifiant de requête et empreinte incluent mapping métier/révision ; reprise exacte reconnue avant revalidation du schéma, changement de contenu refusé. Aucun changement des contacts existants ou permissions de partage : un champ déjà rendu visible au conseiller suit le réglage existant, indiqué au mapping.

Huit tests ajoutés : CSV/XLSX, types et rapport, obligations et import brut, mapping/revision/champs archivés, reprise après changement de schéma, changement pendant validation, permissions et rollback. Suite Assurance, typage/build et contrôle des migrations ; aucune migration. Limites : première feuille et bornes du lecteur existant, aucun mapping des colonnes inconnues en nouveaux champs, formule conservée comme texte et jamais calculée, pas de mise à jour/dédoublonnage de contacts, pas de dates locales ambiguës ni de nombres Excel sériels convertis arbitrairement. Revue esthétique différée.

## Fonctionnalité 46 — association manuelle des postes Phonetico

Administration centrale → Utilisateurs et accès → Postes Phonetico, par espace administré. Association locale d’un poste numérique à un compte setter actif, modification et retrait avec révision attendue et motif. Un poste unique par compte et un compte unique par poste dans le déploiement (hypothèse un seul PBX). Un compte présent dans les deux espaces partage le même poste ; l’administration de ses deux espaces setter actifs est exigée pour modifier cette association globale. Suspensions/changements de rôle empêchent une nouvelle attribution mais laissent retirer l’ancienne association. Les révisions sont conservées après retrait pour refuser les formulaires anciens. Liste paginée de 25 comptes et réponses sans cache, réservées aux administrateurs explicites ; aucun poste exposé au conseiller ni aux API métier.

Audits centraux avant/après avec motif, sans secret fournisseur ; configuration et audit transactionnels. Sept tests fonctionnels ajoutés : unicité, révisions, retrait, périmètres et rôles, droits multi-espaces, suspension, CSRF, validation stricte et rollback. Un test interdit tout accès réseau pendant les parcours d’association. Migration portail 0011 créant le registre privé des associations.

Limites : saisie manuelle non vérifiée auprès du PBX, un seul PBX, pas de détection de nouveaux postes ni création automatique de comptes. Aucune connexion fournisseur, aucun identifiant NEWT stocké, aucune requête 244/343/245 ou autre et strictement aucun appel lancé. Pas de commande d’appel ni lecture des états/journaux livrée ; les tickets métier ne contiennent pas le poste. Vérification du poste dans le PBX à la charge de l’administrateur. Revue esthétique différée.

## Fonctionnalité 47 — annuaire NEWT en lecture seule

Consultation explicite des postes depuis l’administration centrale, réservée aux administrateurs des deux espaces car l’annuaire fournisseur est global. Connecteur étroit à hôte HTTPS fixe, fonction 343 seule, CSV, corrélation hexadécimale de dix caractères ; aucune fonction générique ou commande d’appel. Désactivé par défaut, secrets exclusivement serveur et non renseignés par la livraison. Aucun appel réseau automatique, aucune création ou association de compte à partir du résultat. Affichage de 25 postes par page avec date ; adresse PBX exclue, noms indicatifs.

Validation stricte et bornes de réponse/taille/nombre de postes, refus des réponses vides, partielles, doublons et erreurs. TLS, redirections interdites, délais et neutralisation des erreurs. Accès session/CSRF, quota, sérialisation via verrou singleton de base centrale, audit du seul nombre de postes consultés ; pas de conservation de l’annuaire et pas de cache navigateur. Migration portail 0012. Huit tests fonctionnels/adaptateurs et une concurrence PostgreSQL ajoutés, simulation HTTP uniquement. Documentation de configuration et limites dans docs/PHONETICO.md.

Limites : un seul PBX, aucune connexion réelle validée, aucune synchronisation périodique ni preuve du titulaire du poste. Lecture 244/511, interprétation des états, rapprochement avec les dossiers, création automatique des comptes et fonctions d’appel non livrés. Strictement aucun appel lancé et aucune requête NEWT réelle effectuée. Revue esthétique différée.

## Fonctionnalité 48 — consultation manuelle de l’état observé NEWT 244

Depuis une association existante de setter actif, l’administration des deux espaces peut consulter l’état du poste enregistré. Activation serveur indépendante désactivée par défaut. Lecture uniquement, hôte HTTPS et fonction 244 fixes, aucun paramètre navigateur pour la fonction/poste/destination. Pas de polling ni d’action sur un appel existant. Même sérialisation et quota que l’annuaire ; association relue sous verrou utilisateur pour ne pas interroger un ancien poste après réattribution.

CSV strict de huit colonnes, neuvième vide finale tolérée, poste exact et corrélation vérifiée. Codes R/C/H affichés bruts et dédupliqués, nombre d’observations et date seulement ; destinations, noms, identifiants d’appels/enregistrements exclus et non persistés. Conclusion toujours Indéterminé : aucun code n’est traduit arbitrairement en disponibilité du poste ou validité d’un numéro. Réponse vide ou absence d’observation ne signifie pas Libre. Réponse mal formée/partielle, code inconnu ou corrélation non confirmée : erreur neutralisée sans résultat positif. Audit minimal de consultation et réponse sans cache.

Sept tests ajoutés : confidentialité, poste côté serveur, fonctions arbitraires refusées, désactivation, configuration, rôles/espaces/périmètre, suspension, CSRF, format/corrélation/limites et transport 244 uniquement. Tests fournisseur simulés, aucune requête NEWT réelle ni appel lancé. Pas de migration, configuration et limites dans docs/PHONETICO.md. Interprétation fournisseur réelle, journaux 511, historique et rapprochement CRM non livrés. Fonctions de composition/raccrochage/DTMF absentes. Revue esthétique différée.

## Fonctionnalité 49 — diagnostic du format des journaux NEWT 511

Première étape technique du futur historique Phonetico : consultation manuelle des en-têtes du rapport 511, empreinte de schéma et nombre de lignes, sur une période explicite de sept dates maximum non futures. Le PDF ne spécifie pas les noms de colonnes ni le sens des résultats, donc aucune correspondance ou interprétation n’est inventée. Aucun appel détaillé renvoyé ou persisté, aucune attribution à un setter ou une fiche. L’interface indique explicitement que l’historique métier n’est pas encore livré.

Hôte HTTPS et fonction 511 fixes, dates validées et formatées côté serveur, direction B, corrélation hexadécimale. Activation indépendante désactivée par défaut. Droits administrateurs des deux espaces, session/CSRF, quota partagé, verrou singleton commun aux lectures NEWT. Réponse bornée et CSV strict, refus des lignes partielles, en-têtes vides/dupliqués ou formats inconnus. Audit de période, nombre de lignes et empreinte seulement. Tests fournisseur simulés, aucune requête NEWT réelle et strictement aucun appel lancé.

Huit tests fonctionnels/adaptateurs ajoutés : listes de champs, absence des données d’appels, dates et fenêtres invalides, rôles et CSRF, configuration, paramètres arbitraires interdits, erreurs, limites et transport 511 seul. Suite portail, typage/build et contrôle des migrations ; aucune migration. Limites : schéma réel, fuseau PBX et sémantique des bornes/statuts restent à confirmer avant ingestion et rapprochement. Zéro ligne ne prouve pas l’absence d’activité. Aucun export brut ni historique CRM livré par cette base technique. Revue esthétique différée.

## Fonctionnalité 50 — registre administratif des mandats et contrats Assurance

Depuis la fiche Assurance, l’administrateur crée un suivi de type Mandat ou Contrat avec référence obligatoire, dates de début/fin facultatives et état interne Brouillon, En suivi ou Archivé. Le type reste immuable ; référence, dates et état sont modifiables avec motif. Pas de suppression, archivage réversible. Unicité exacte de la référence par dossier/type, sans normalisation automatique de casse. Le registre, ses commandes et ses historiques sont interdits aux setters/conseillers et à Isolation, y compris par URL directe. Aucun changement des règles de visibilité post-contrat existantes.

Création/modification protégées par prise en charge, jeton et révision du contact, plus révision de l’enregistrement lors d’une modification. Historique administratif paginé avec acteur, date, motif et valeurs avant/après. Incrément de révision contact et audit atomiques, rollback complet en cas d’échec ; une sauvegarde sans changement n’ajoute pas d’événement. Identifiant de création rejouable avec contenu/acteur identiques sans doublon ; la reprise retourne l’état courant, sans refaire une création, même si le verrou initial a expiré. Réutilisation avec un autre contenu/acteur refusée. Liste et historique sans cache, 25 lignes par page.

Neuf tests fonctionnels et deux concurrences PostgreSQL ajoutés : création/modification de données/archivage/réouverture, séparation du statut commercial et des accès, périmètres, lease/révisions, dates, identifiant de reprise, références, liste/historique, refus de suppression et rollback création/modification. Migration Assurance 0022. Suite Assurance, typage/build et contrôle des migrations avant livraison. Aucun appel ou service externe sollicité.

Limites : registre de suivi administratif seulement, aucun état de signature/validité juridique, automatisation de pipeline, modèle de contrat, montant, versement, document lié ou signature électronique. États de suivi libres entre les trois valeurs ; ils ne démontrent pas un engagement contractuel. Dates sans fuseau et fin possible sans début, car ces données sont facultatives ; l’ordre est contrôlé quand les deux sont présentes. Cycle métier définitif, documents associés, montants/versements et visibilité conseiller restent des lots séparés à cadrer. Revue esthétique différée.

## Fonctionnalité 51 — pièces liées aux mandats et contrats Assurance

**Périmètre confirmé par l’utilisateur : aucune fonction financière sur Assurance ou Isolation.** Les anciennes mentions de montants/versements parmi les pistes futures sont abandonnées ; elles ne représentent aucun développement réalisé ni prévu.

Depuis un suivi administratif, l’administrateur associe un document interne existant de la même fiche ou retire ce lien avec un motif. Le fichier n’est ni copié ni supprimé ; son contenu, auteur et règle de partage conseiller restent inchangés. Les documents personnels des conseillers ne sont pas associables. Une même pièce peut être liée à plusieurs suivis de son dossier ; maximum 50 liens actifs par suivi, listes des pièces liées et disponibles paginées par 25. Téléchargement depuis le registre via la route documentaire privée existante.

Création/retrait des liens soumis à prise en charge, jeton, révision de fiche et révision de suivi. Liens désactivés puis réactivables sans doublon, historique avant/après incluant les identifiants des documents, motif, acteur et date via le journal administratif du suivi. Incrément des deux révisions et audit atomiques ; une action sans changement ne produit aucun événement et une ancienne version est refusée. Liste sans cache ; mêmes droits administrateur Assurance et refus d’Isolation/setters/conseillers que le registre. Aucun accès supplémentaire aux fichiers ni changement de visibilité lié au mandat/contrat.

Huit tests fonctionnels et une concurrence PostgreSQL ajoutés : association/retrait/réassociation, données et partage préservés, documents personnels et autre fiche refusés, périmètres, lease/révisions, audit/rollback, pagination et limite de 50. Migration Assurance 0023. Suite Assurance, typage/build et contrôle des migrations avant livraison ; aucun appel ni service externe sollicité.

Limites : liaison des pièces internes déjà présentes, sans téléversement spécifique, génération de contrat, signature ou cycle juridique automatique. L’historique contient les références des pièces, pas de copie binaire du fichier ; les originaux restent protégés contre suppression par les liens. Le retrait du lien n’annule pas un partage conseiller déjà accordé séparément. Suivis archivés modifiables selon la règle existante, aucun gel juridique déduit. Revue esthétique différée.

## Fonctionnalité 52 — liste centrale des mandats et contrats Assurance

Module Mandats et contrats accessible à l’administrateur depuis la navigation Assurance. Liste de 25 suivis par page, ordre des dernières modifications puis identifiant décroissant pour départager les dates identiques. Recherche par référence ou nom du prospect, combinable avec type Mandat/Contrat, état Brouillon/En suivi/Archivé et bornes inclusives sur dates de début et de fin. Les filtres de date excluent les valeurs non renseignées et les bornes inversées sont refusées. Pas de tri, taille de page ou champ de recherche arbitraire côté navigateur ; filtres inconnus/répétés et dates invalides refusés.

Colonnes de référence, prospect minimal (id/nom), type, état, dates et nombre de pièces actives, sans métadonnées de setter, contenu documentaire, coordonnées ou champs privés. La commande Ouvrir la fiche charge le parcours existant, avec ses protections de prise en charge/révisions et son registre administratif. Retour à la liste avec actualisation après fermeture/modification. Aucun nouveau droit conseiller/setter et aucun périmètre Isolation ; route serveur de lecture seule, réponse sans cache et aucune écriture/audit déclenchée par une consultation.

Sept tests fonctionnels ajoutés : listes explicites et compteur de pièces, recherche/filtres combinés, dates inclusives et valeurs absentes, filtres invalides/répétés, rôles/espaces, pagination avec dates égales et ouverture de fiche autorisée. Suite Assurance, contrôle des migrations, typage/build et CI ; aucune migration. Aucun appel ni service externe sollicité.

Limites : registre administratif réservé à l’administrateur, aucun export, action en masse, alerte d’échéance ou changement de statut depuis la liste. Revue esthétique globale inspirée de GoHighLevel reportée à la revue finale ; module ajouté dans la navigation fonctionnelle existante, fiche de détail existante réutilisée. Toutes fonctions financières exclues sur les deux plateformes.

## Fonctionnalité 53 — alertes d’échéance des mandats et contrats

Encart administratif Assurance présentant les suivis En suivi dont la date de fin est dépassée, ceux arrivant à échéance dans les 30 prochains jours (aujourd’hui et borne finale inclus), et ceux sans date de fin. Brouillons et archivés exclus des compteurs. Calcul au jour UTC affiché explicitement ; date passée strictement avant aujourd’hui, aucun changement de statut ou déduction de validité juridique. Consultation persistante tant que les données justifient l’alerte, sans acquittement implicite ni écriture de lecture. Actualisation manuelle, toutes les 60 secondes si la page est visible, et après modification depuis la liste centrale.

Les commandes ouvrent la liste centrale avec le filtre approprié. La liste propose les horizons 7/30/90 jours et badges textuels colorés pour échéance proche, date dépassée, date manquante ou hors suivi. Nombre de jours calculé côté serveur. Filtres combinables avec référence/prospect/type/état/dates ; compteurs de liste calculés selon les filtres courants hors filtre alerte, à la différence de l’encart global. Les vues d’alerte trient par date de fin puis identifiant ; la pagination de 25 reste inchangée. Aucune donnée personnelle dans les compteurs globaux. Rôles/périmètres administrateur Assurance inchangés et réponses sans cache.

Sept tests ajoutés : bornes et horizons, absences de date/archivage/brouillons, persistance sans modification ni audit, filtres combinés, jours/badges, compteurs non multipliés par les pièces, droits et paramètres invalides, recalcul après modification et changement de date UTC. Suite Assurance, typage/build et contrôle des migrations ; aucune migration ni tâche serveur nécessaire. Aucun fournisseur externe ou appel sollicité.

Limites : alertes internes dérivées des dates renseignées et de l’état En suivi, sans e-mail, notification système, tâche de traitement ou horodatage d’acquittement. Horizon choisi dans la vue, non paramétrage global persistant. Pas de prise en compte d’un fuseau client ou d’heures dans les dates administratives. Une page laissée ouverte mais non visible n’est actualisée qu’au prochain passage visible de la minuterie ou manuellement. Aucune fonction financière sur les deux plateformes. Revue esthétique globale différée.

## Fonctionnalité 54 — export Excel du registre administratif Assurance

L’administrateur télécharge un fichier .xlsx depuis Mandats et contrats. Tous les filtres saisis (recherche référence/prospect, type, état, bornes de dates, alerte et horizon 7/30/90 jours) sont repris, ainsi que le tri du registre, indépendamment de la pagination. Validation et construction de la requête partagées avec la liste pour éviter deux définitions des résultats. Limite de 10 000 suivis : dépassement refusé explicitement, sans fichier tronqué. Les paramètres inconnus, répétés et la pagination sont refusés à l’export.

Feuille principale : référence, nom et identifiant de fiche, type et état en français, dates Excel au format jour/mois/année, libellé d’échéance, jours calendaires avant fin et nombre de pièces actives. En-têtes figés, filtres Excel et largeurs lisibles. Feuille Périmètre : date de référence UTC, nombre de résultats et filtres utilisés, limites administratives. Aucun fichier joint, téléphone, note privée, champ personnalisé ou auteur inclus. Chaînes explicitement enregistrées comme texte, jamais comme formules ; caractères de contrôle XML incompatibles remplacés par le caractère de remplacement. Réponse privée sans cache, téléchargement via ticket métier existant. Aucune mutation, aucun appel ni fournisseur externe.

Sept tests d’export : toutes les pages et confidentialité, cohérence des filtres/tri et dates, échéances/horizon, formules littérales, limite exacte et dépassement, droits/paramètres stricts et caractères XML. Suite Assurance, contrôle des migrations, typage/build et CI avant fusion ; aucune migration.

Limites : export ponctuel des données au moment de la requête, pas un journal immuable ou une sauvegarde documentaire. Les filtres saisis peuvent différer de la dernière recherche affichée ; ce comportement est annoncé près du bouton. Pas d’export financier, de coordonnées ou de pièces binaires. Revue esthétique globale toujours différée.

## Fonctionnalité 55 — statistiques administratives des mandats et contrats

La liste centrale affiche une synthèse des résultats de la dernière recherche appliquée : nombre total, répartition Mandat/Contrat, répartition Brouillon/En suivi/Archivé et répartition des échéances (dépassée, proche, manquante, ultérieure, hors suivi). Les filtres du registre, y compris alerte et horizon 7/30/90 jours, s’appliquent intégralement ; toutes les pages sont comptées. Chaque répartition est exhaustive et exclusive, aucune multiplication des suivis par leurs documents. Brouillons et archivés sont Hors suivi ; les autres catégories concernent uniquement En suivi. Date de référence UTC affichée et bornes identiques aux alertes existantes.

Calcul serveur en agrégats, mêmes droits administrateur Assurance et refus des autres rôles/espaces, aucune identité ou coordonnée dans les statistiques. Réponse du registre existante enrichie, sans nouvelle route ni migration. La synthèse est effacée pendant le chargement et en cas d’erreur, et actualisée par les commandes existantes de recherche/rafraîchissement et après modification de fiche. Les compteurs d’alerte préexistants restent explicitement calculés hors filtre d’alerte ; la nouvelle synthèse inclut ce filtre.

Cinq tests ajoutés : totaux réconciliés et bornes UTC, filtres combinés/horizon, résultats vides/confidentialité, indépendance de la pagination et des jointures documentaires, droits/paramètres invalides. Suite Assurance, contrôle des migrations, typage/build et CI avant fusion. Aucune écriture, aucun appel ni accès fournisseur.

Limites : photographie des états administratifs courants, sans historique temporel, conversion commerciale, valeur financière ou validation juridique. Les requêtes de lecture ne constituent pas un instantané transactionnel immuable en présence de modifications simultanées. Synthèse affichée uniquement dans le registre ; l’export Excel existant conserve ses lignes et sa feuille Périmètre sans nouvelle feuille statistique. Revue esthétique finale différée.

## Lot 56 — recette automatisée transversale du registre Assurance

Deux scénarios de non-régression traversent les API réelles d’import CSV/XLSX, aperçu/confirmation/rejeu, recherche et correction sous verrou, création/rejeu du contrat, téléversement/rejeu et liaison d’une pièce interne, téléchargement, liste filtrée, statistiques, contenu Excel, archivage, historique, conflit de version et libération. Contrôle du maintien des documents privés et refus du registre/export au conseiller affecté. Données synthétiques en mémoire, base de test jetable, aucune purge de la base locale et aucune requête fournisseur autorisée par les scénarios.

Aucun défaut reproduit sur ces deux parcours : ce lot ajoute une couverture transversale et ne prétend pas livrer une nouvelle fonction métier. Guide de recette reproductible dans docs/RECETTE_ASSURANCE_CONTRATS.md, avec commande et checklist navigateur. Suite Assurance et CI avant fusion. Aucune migration ni modification de comportement applicatif.

Limites : API et contenu XLSX vérifiés automatiquement ; session centrale, clics, téléchargement natif et rendu visuel ne sont pas couverts par ces tests. La checklist navigateur reste à exécuter et la revue esthétique finale demeure différée. Aucune recette réelle Phonetico, OAuth ou SMTP réalisée dans ce lot.

## Lot 57 — recette navigateur administrateur et conseiller Assurance

Recette réelle du parcours central de connexion, import CSV, correction sous prise en charge, contrat, ajout/liaison/téléchargement d’une pièce interne, liste/statistiques filtrées, téléchargement Excel et archivage/historique. Fichier effectivement téléchargé contrôlé localement : référence, jours avant fin et compteur documentaire cohérents, coordonnées privées exclues. Après archivage, disparition des échéances proches et classement Hors suivi vérifiés dans l’interface. Connexion conseiller avec une fiche synthétique préaffectée : module administratif absent et pièce interne non visible, aucun partage implicite. Rapport détaillé et limites dans docs/RECETTE_ASSURANCE_CONTRATS.md.

Instance temporaire avec bases et comptes séparés, données synthétiques, aucun fournisseur activé ; déconnexion puis arrêt des services de recette. Captures, fichiers et secrets hors Git. Aucun défaut applicatif reproduit : lot documentaire, sans modification de comportement ou migration. Contrôles CI avant fusion.

Limites : entrée XLSX et refus des routes directes restent couverts par les tests API, pas par ce parcours navigateur ; affectation conseiller préparée dans la base de recette, pas validée par clics ; lecture graphique Excel/LibreOffice, recette des fournisseurs et revue esthétique finale non effectuées. Ce lot ne déclare pas le projet complet.

## Fonctionnalité 58 — sauvegarde locale chiffrée et restauration SQLite isolée

Outil opérateur scripts/crm_backup.py : génération d’une clé dans un fichier neuf sans affichage, sauvegarde explicite des trois bases locales et d’un dossier média privé, vérification et restauration vers un dossier neuf exclusivement. Snapshots SQLite en mémoire via l’API backup, WAL validé compris ; documents binaires Assurance dans leur base et fichiers privés Isolation dans l’archive. ZIP et manifeste entièrement chiffrés/authentifiés Fernet, pas de fichier intermédiaire en clair. Inventaire, tailles, empreintes, intégrité SQLite, références et nombres de lignes par table vérifiés avant toute restauration. Déchiffrement/restauration ne lance aucun service ou fournisseur.

Sources distinctes et existantes, clé/archive hors média, liens/jonctions/noms non portables refusés. Attestation explicite de services/écritures arrêtés pour cohérence entre bases et fichiers séquentiels. Refus d’écraser archive, clé ou dossier cible existant. Nettoyage du seul nouveau dossier cible en cas d’erreur d’écriture. Limites locales : 256 Mio de contenu, 10 000 fichiers, manifeste de 1 Mio ; travail en mémoire et aucune gestion automatique de gros volumes. Répertoire .backups ignoré par Git. Commandes, conservation indépendante des clés et précautions de reprise dans docs/BACKUP_LOCAL.md.

Dix tests ajoutés couvrant aller-retour, documents binaires/médias, WAL, écrasement/source préservée, clé/altération/empreintes/comptages, paramètres/limites, chemins/liens, erreur disque et CLI. Le test de lien est ignoré sur le Windows sans privilège de création ; exécuté en CI Linux. Recette réelle des commandes sur trois bases Django migrées jetables : adhésion centrale, contrat/pièce liée et octets Assurance, import et média Isolation restaurés puis contrôlés. Suite core et CI avant fusion. Aucune base active modifiée ni service externe sollicité.

Limites : outil local SQLite, pas PostgreSQL/S3/Redis, pas de copie hors site, rotation ou planification ; aucun module de production complet déclaré. Attestation d’arrêt non vérifiable automatiquement ; droits Windows hérités du dossier privé (pas de configuration ACL par cet outil). Clés applicatives à conserver séparément ; tâches et sessions restaurées inchangées, ordonnanceurs/fournisseurs à laisser arrêtés jusqu’à décision explicite de reprise. Promotion des fichiers vers les chemins actifs non automatisée ; recette métier isolée encore nécessaire après restauration. Prochaine tranche : sauvegarde/restauration PostgreSQL et stockage externe de production.

## Fonctionnalité 59 — dump PostgreSQL chiffré et restauration de contrôle

Outil opérateur unitaire scripts/crm_pg_backup.py : source/service explicites, connexion libpq privée, dump custom sans fichier intermédiaire en clair, chiffrement Fernet avec manifeste, empreinte et comptages par table. Vérification de l’archive et restauration sur base neuve préfixée crm_restore_, jamais une source existante. CREATE DATABASE exclusif, retrait de CONNECT/TEMPORARY à PUBLIC, restauration transactionnelle sans propriétaires/droits d’origine, rapprochement des compteurs. Aucune commande DROP dans l’outil ; cible conservée pour diagnostic en cas d’échec. Aucun démarrage de service ni appel fournisseur.

Cinq tests simulés et une recette réelle PostgreSQL 17 dans la CI : base aléatoire, relations, BYTEA et séquences, sauvegarde chiffrée, restauration dans une autre base aléatoire, source préservée et cible existante refusée. Les clients officiels 17 sont installés dans ce job. Validation réelle locale indisponible (Docker arrêté, clients PostgreSQL absents) ; résultat de la recette CI requis avant fusion. Documentation BACKUP_POSTGRES et OPERATIONS avec commandes et limites. Note de recette Phonetico actualisée : appel manuel demandé confirmé par l’utilisateur, détail 511 toujours HTTP 500 ; aucune fonctionnalité d’appel automatique ou historique métier déclarée livrée.

Limites : une base à la fois (répéter pour chaque service), attestation de maintenance, dump plafonné à 256 Mio et délai de 120 secondes. Les comptages ne remplacent pas la recette métier et verify ne remplace pas une restauration. Hors périmètre : médias/S3, copie externe, rotation/planification, sauvegarde des rôles globaux, PITR et recette de l’infrastructure client. La prochaine tranche reste la copie externe et les médias privés. Aucun changement esthétique.

## Lot 60 — audit des API face au cahier des charges

Relecture du cahier CRM AMX v1.0 du 18 octobre, comparaison des routes centrales/Assurance/Isolation, règles et tests existants. Matrice dans docs/AUDIT_API_CAHIER_DES_CHARGES.md distinguant développé/testé, partiel, manquant, recette fournisseur et report explicite. Plan initial marqué historique pour éviter de confondre ses premières tranches avec l’état actuel. Audit statique et preuves historiques CI/navigateur, sans nouveau test fournisseur ou déclaration de nouvelle recette exhaustive.

Écarts confirmés : click-to-call Phonetico métier absent malgré le test manuel réussi ; CDR 511 bloqué HTTP500 ; contrôle d’agenda externe non intégré à la confirmation de réservation ; MFA centrale absente et limitation distribuée à terminer ; statistiques internes partielles et cycle contractuel administratif seulement. Google/Microsoft et SMTP différenciés des fonctions absentes : connecteurs présents, recette réelle encore requise. Finances exclues, Calendly et stockage externe reportés. Brouillons de copie externe conservés dans private-media/deferred-remote-backup hors Git, non livrés et retirés des modules de tests actifs.

Aucune nouvelle API ni interface livrée par ce lot documentaire. Ordre proposé : click-to-call Assurance puis Isolation, réservation avec contrôle externe, sécurité centrale, statistiques métier et règles contractuelles à cadrer. La refonte esthétique reste distincte. Chaque fonctionnalité suivra tests, commit, push, PR et fusion avant la suivante.

## Fonctionnalité 61 — click-to-call Assurance côté serveur

Autorisation d’appel depuis une fiche sous prise en charge par le setter actif connecté, preuve signée 60 secondes liée au dossier/version/numéro/jeton/UUID, puis endpoint central utilisant uniquement le poste associé à ce compte. Destination arbitraire, extension, fonction fournisseur, administrateur agissant pour un setter et conseiller refusés. Relecture métier serveur-à-serveur avant émission ; coordonnées Assurance originales inchangées et aucune validation Lookup introduite. Registre durable avant réseau, idempotence par UUID/contenu, sérialisation par compte et espacement 60 secondes entre commandes distinctes. Consultation privée d’une commande existante sans réémission. Flag NEWT_CALLS_ENABLED=false par défaut.

Adaptateur 245 unitaire sans auto-answer/retry/redirection, réponse CSV corrélée bornée. Accepté signifie uniquement commande reçue ; rejeté, bloqué, indéterminé et réservation en cours distingués. Interruption/résultat ambigu jamais relancés automatiquement. Audit minimal Assurance et central, extension conservée côté serveur seulement, pas de secrets/preuves/numéros dans les audits. Migration portail 0013 ; aucune migration Assurance. Contrat API et commandes dans docs/ASSURANCE_CLICK_TO_CALL.md.

Cinq tests Assurance et douze tests portail/adaptateur, plus une concurrence PostgreSQL (double soumission, une seule émission simulée). Suites locales : 272 tests Assurance dont 26 réservés PostgreSQL, 178 portail dont 9 réservés PostgreSQL. CI et migrations à contrôler avant fusion. Aucun appel réel ou flag activé pendant cette livraison.

Limites : API backend, aucun nouveau bouton frontend ; Isolation non couverte, pas de raccrochage ou historique CDR, ni audio WebRTC. Vérification distribuée instantanée, sans atomicité entre bases après le dernier contrôle ; délai entre demandes ne garantit pas la disponibilité du poste. Réservation interrompue conservée pour examen manuel, pas de résolution fournisseur automatique. Retention à préciser ; timeline et audit central non fusionnés en historique d’appels du dossier. Recette réelle des nouveaux endpoints encore à effectuer sur autorisation explicite. Prochaine fonctionnalité : équivalent Isolation sur les prospects attribués.

## Fonctionnalité 62 — client Isolation unique permanent

Correction explicite du périmètre utilisateur : Isolation comporte un seul client de façon permanente, pas uniquement au lancement. Contrainte unique conditionnelle en base centrale sur le rôle client Isolation, indépendante de l’activation du compte ou de l’accès. Désactiver le compte ou suspendre l’adhésion ne libère donc pas de place pour un second client. Administration API et commande grant_workspace refusent le changement de rôle du client existant ; suspension/réactivation du même accès possibles. Création, promotion d’un setter, invitation, renvoi et acceptation contrôlés ; une ancienne invitation incompatible ne crée aucun compte orphelin et peut être révoquée. Assurance reste indépendante avec plusieurs conseillers autorisés.

Migration portail 0014 : vérification préalable des adhésions client existantes (y compris suspendues), puis contrainte. Si plusieurs lignes existent, migration refusée avec explication et sans suppression ou choix automatique du client. Une correction explicite des données historiques est nécessaire dans ce cas. Sept tests ajoutés : contrainte, compte orphelin, promotion, suspension/réactivation, conseillers multiples, invitations et commande, ainsi que précontrôle de migration (certains regroupés en scénarios). La visibilité existante original_setter et les auteurs des activités partagées Isolation sont conservés. Tests client/visites/activité/statistiques Isolation réexécutés, CI avant fusion.

Limites : un compte central de rôle client Isolation, réservé même suspendu, aucun mécanisme d’organisation multi-client ni de transfert/remplacement livré. Une suppression ou modification SQL directe de l’adhésion par un opérateur privilégié n’est pas un parcours autorisé par l’API et peut invalider cette règle ; les API n’exposent pas de suppression de compte. Les fichiers/activités restent soumis à leurs règles de partage existantes : connaître les auteurs ne publie pas toutes les notes privées. Aucun changement d’interface, appel ou fournisseur. Le click-to-call Isolation reste la tranche suivante.

## Fonctionnalité 63 — click-to-call Isolation côté serveur

Autorisation unitaire réservée au setter affecté : preuve signée 60 secondes liée au prospect, révision, compte, numéro et UUID. Conformité administrative allowed, téléphone normalisé nord-américain, validité non invalide et exclusions contrôlés, puis relus avant émission. Aucune destination ou extension arbitraire. Validité inconnue non transformée en ligne active ; aucun Lookup ni modification des résultats techniques. Client unique permanent et auteurs existants préservés.

Registre central partagé avec Assurance mais cloisonné par espace et propriétaire, idempotence et délai commun 60 secondes par compte. Migration 0015 attribuant les anciens enregistrements à Assurance. Double activation nécessaire : NEWT_CALLS_ENABLED et NEWT_ISOLATION_CALLS_ENABLED, tous deux false par défaut. Adaptateur 245 existant sans auto-answer/retry réutilisé. Documentation et commandes dans docs/ISOLATION_CLICK_TO_CALL.md.

Six tests core et cinq portail ajoutés. Suites locales : 174 core (17 réservés PostgreSQL), 190 portail (9 réservés PostgreSQL), cinq tests métier Assurance de régression réussis ; migrations cohérentes. CI PostgreSQL avant fusion. Aucun appel réel, secret ajouté ou flag activé.

Limites : API backend sans nouveau bouton, audio navigateur, CDR, raccrochage ou historique client des appels. Accepté signifie commande reçue uniquement ; inconnue/en cours jamais relancée automatiquement. Contrôle distribué sans transaction atomique entre services ; examen manuel après interruption. Conservation et recette réelle à finaliser. Prochaine fonctionnalité : contrôle des disponibilités externes Google/Microsoft lors de la réservation.

## Fonctionnalité 64 — contrôle externe à la confirmation Assurance

Création et déplacement de rendez-vous consultent côté serveur l'agenda principal Google/Microsoft du conseiller avant confirmation, sans paramètre de contournement navigateur. Conflit externe 409, échec/connexion perdue 503 et rollback ; absence de connexion antérieure explicitement internal_only. Rejeu confirmé sans nouveau réseau ; annulation indépendante du fournisseur. Déplacement excluant uniquement son événement AMX marqué et synchronisé, ambiguïté refusée. Registre et audits ne publient aucun détail d'événement au setter. Configuration PORTAL_INTERNAL_URL, protocole signé et commandes dans docs/BOOKING_EXTERNAL_CALENDARS.md ; aucune migration.

Quatre tests métier et cinq centraux ajoutés, ainsi qu'une concurrence PostgreSQL de renouvellement unique. Suites locales Assurance 276 tests (26 réservés PostgreSQL), portail 196 (10 réservés PostgreSQL) ; migrations cohérentes, CI requise avant fusion. Aucun fournisseur réel, appel ou interface nouvelle.

Limites : photographie libre/occupée, pas de verrou externe ni garantie contre un changement après contrôle ; publication externe facultative distincte. Transactions ouvertes pendant lecture réseau ; limitation actuelle du portail locale et agrégée par IP, production à dimensionner et recette OAuth réelle à faire. Isolation non couverte par cette tranche, fonctionnalité suivante.

## Fonctionnalité 65 — contrôle externe à la confirmation Isolation

Création et déplacement de visites contrôlent l'agenda principal Google/Microsoft du client unique, via preuve de service Isolation distincte d'Assurance. Attribution, versions et chevauchements internes restent contrôlés ; setter d'origine et auteur conservés. Refus externe ou échec : aucune visite ni révision de prospect modifiée. Rejeu confirmé et annulation sans réseau fournisseur ; déplacement excluant seulement son événement AMX vérifié. Contrôle interne explicitement indiqué si aucun compte externe n'a jamais été connecté. Transport partagé avec Assurance, clés/audiences, propriétaire et registres toujours séparés par espace.

Quatre tests métier Isolation et trois centraux ajoutés, ainsi qu'une concurrence PostgreSQL dédiée au renouvellement de jeton. Suites locales : 178 core (17 réservés PostgreSQL), 200 portail (11 réservés PostgreSQL), 276 Assurance (26 réservés PostgreSQL). Migrations cohérentes et CI avant fusion. Aucun fournisseur réel, appel, changement esthétique ou nouvelle migration. Configuration et commandes : docs/ISOLATION_EXTERNAL_CALENDAR.md.

Limites communes au lot 64 : photographie sans verrou fournisseur, agenda principal, transactions ouvertes pendant réseau, quota local partagé par IP et dimensionnement à valider en production. Connexion autrefois établie mais perdue bloque, sans repli silencieux. Publication et recette réelle OAuth distinctes ; aucun module de synchronisation bidirectionnelle déclaré complet. Prochaine fonctionnalité : authentification multifacteur centrale, avant la limitation distribuée et les autres écarts de l'audit.

## Fonctionnalité 66 — parcours d'appel depuis les fiches des deux espaces

Bouton Appeler réservé aux setters dans la fiche Assurance sous prise en charge et les prospects Isolation attribués. Précontrôle central en lecture seule : activation et association de poste, sans numéro de poste ni secret exposé. Confirmation explicite du numéro et explication du rappel sur le poste Phonetico. Assurance enregistre la fiche avant confirmation ; changement ultérieur du numéro bloque l'envoi. Les API métier conservent tous leurs contrôles.

UUID conservé dans la session de l'onglet avant émission, aucune preuve stockée. Après réponse ambiguë/interruption : consultation GET seule, aucun renvoi automatique ou nouveau bouton d'émission tant que l'état reste indéterminé/en cours. Statuts distincts et acceptation jamais présentée comme décrochage. Déconnexion normale nettoyant les références locales. Les flags restent désactivés et aucun appel réel n'est exécuté.

Vérifications : test central des capacités et régression des appels (19 tests dont une concurrence PostgreSQL réservée CI), tests du composant avec transport simulé, TypeScript et build. Pas de recette réelle Phonetico ou de validation utilisateur du rendu final. Limites : références locales par onglet et fiche, pas de liste globale d'historique ni de rapprochement CDR ; une commande inconnue/absente doit être examinée côté opérateur, aucun déblocage automatique. Prochaine tranche : structure du front et navigation cohérente pour la présentation. MFA centrale, limitation distribuée, statistiques finales, recette des fournisseurs et production restent explicitement ouverts.

## Fonctionnalité 67 — structure du front et vue d'ensemble communes

Nouveau cadre CRM avec barre latérale par rôle, sélecteur des espaces autorisés, fil d'Ariane, compte et administration accessibles sans empiler les modules dans la page. Assurance : contacts, rendez-vous, tâches, statistiques, conseillers et administration selon les droits ; Isolation : dossiers, visites et statistiques, client unique conservé. Vue d'ensemble utilisant les compteurs métier existants, actions de navigation et trois prochains rendez-vous/visites lus depuis les API ; absence et échec distingués. Aucun graphique ou chiffre de démonstration dans le produit. Rappels/notifications déplacés sur le dashboard ; fonctions existantes accessibles depuis leurs pages.

Fond clair, cartes blanches, accents olive et icônes cohérentes ; menu replié sur petit écran, tableaux défilants et retour en haut lors des changements de page. Réponses de chargement d'espace périmées ignorées pour éviter d'afficher une synthèse d'un autre espace après navigation rapide. Aucun changement de droits ou de données serveur. Imports Lookup Isolation historiques toujours séparés et signalés, pas présentés comme migrés.

Vérifications : TypeScript/build et tests du parcours d'appel ; recette Chrome desktop et largeur 390 px sur serveur local séparé avec réponses synthétiques et mutations refusées. Navigation dashboard/contacts, changement Assurance vers Isolation et ouverture/fermeture du menu mobile observés. Captures de recette privées hors Git. Cette recette vérifie le rendu et le câblage, pas une nouvelle recette des API réelles ou de tous les rôles. CI avant fusion.

Limites : première tranche visuelle, pas une refonte terminée de tous les formulaires métier. Fiches détaillées, listes et agendas à harmoniser ensuite ; filtres/route active non persistés dans l'URL, données client de présentation à préparer séparément. MFA centrale, protection distribuée, compléments statistiques et cycle contractuel, CDR, recette des fournisseurs et production restent ouverts. Priorité suivante pour vendredi : listes de contacts et fiche dossier cohérentes avec cette structure.

## Correction 68 — accès direct à l'espace unique

Un compte avec un seul accès actif entre directement dans cet espace, y compris si la valeur landing reçue est absente. La barre latérale affiche uniquement le nom de cet espace, sans liste de choix ou proposition de l'autre métier. Le sélecteur n'est rendu que pour plusieurs espaces réellement autorisés par la session. Aucun rôle ni accès ajouté en base. Trois tests de rendu couvrent Assurance seule, Isolation seule et double accès. TypeScript et CI avant fusion. La refonte visuelle GoHighLevel demandée est la tranche suivante, pas déclarée livrée par cette correction.

## Fonctionnalité 69 — palette CRM et fiche Assurance en panneaux

Reprise de la disposition à partir de la documentation publique HighLevel (fiche contact, panneaux informations/activité/actions), sans copier ses captures dans le produit. Palette connectée bleu ardoise et accents doux, suppression du grand bandeau décoratif du dashboard. Fiche Assurance : informations et qualification à gauche, interactions au centre, notes/documents/rendez-vous/contrats en onglets à droite selon le rôle. Les panneaux utilisent les composants et contrôles métier existants ; aucun message ou canal de conversation fictif ajouté. Liste masquée pendant la consultation du dossier et retour explicite. Onglets montés conservés pour ne pas perdre un brouillon lors du changement.

TypeScript, six tests frontend et build réussis. Recette visuelle navigateur tentée sur instance synthétique : indisponible, contrôle local désactivé dans les réglages Work. Ne constitue donc pas une validation graphique finale. Isolation et formulaires imbriqués restent à harmoniser, aucune refonte exhaustive déclarée. Connexion CallVerify d'origine à restaurer séparément avec choix de profil selon la dernière clarification utilisateur. Aucun appel ni donnée active modifiée.

## Fonctionnalité 70 — connexion CallVerify et profils métier

Décor SVG, fond crème, marque et formulaire de la connexion CallVerify d'origine repris pour le portail central. Choix Assurance/Isolation présenté en profils visuels avant les identifiants ; formulaire du profil sélectionné, retour aux profils et récupération centrale préservés. Ce choix public n'est pas une attribution : la connexion centrale contrôle l'adhésion active au profil demandé avant de créer la session (paramètre facultatif pour compatibilité). Après connexion, sélection de ce seul espace ; changement dans le CRM réservé aux comptes multi-accès. Aucun accès créé automatiquement. Les mots de passe sont effacés après soumission ou changement de profil, jamais persistés.

Huit tests frontend couvrant notamment sélection/soumission/changement de profil et espace unique ; deux tests API de refus sans session et de connexion autorisée ajoutés. TypeScript/build et suite portail avant fusion. Contrôle graphique navigateur indisponible car désactivé dans Work : validation visuelle finale à faire, pas annoncée terminée. Aucune MFA fictive ajoutée au formulaire central ; la MFA centrale demeure à livrer. La connexion historique CallVerify reste inchangée à la racine. Suite : harmonisation de la liste et du suivi Isolation, puis revue utilisateur de la disposition et des couleurs.

## Fonctionnalité 71 — harmonisation transversale des écrans métier

Thème commun limité au CRM connecté : palette bleu ardoise, surfaces blanches, accents doux, typographie, formulaires, états de focus, boutons, tableaux, alertes, cartes, paramètres et documents cohérents. La connexion CallVerify crème/profils reste indépendante. Navigation mobile, champs et groupes de formulaires adaptatifs, défilement des tableaux conservés. Les modules existants réutilisent ces styles sans changer leurs appels serveur ou droits.

Prospects Isolation présentés dans une table : identité, état technique avec libellé/badge, qualification commerciale distincte, setter, rappel et actions groupées à icônes accessibles. Aucun résultat technique recalculé ; indéterminé conservé. Client Isolation : dossiers également tabulaires, accès aux visites/résultats maintenu. Contacts Assurance avec repère visuel et ouverture de fiche au nom ; suivi prospect encadré. Libellés d'agenda actualisés pour refléter les contrôles Google/Microsoft déjà livrés, sans promettre une publication externe automatique.

Vérifications : TypeScript, huit tests frontend et build réussis ; diff vérifié et CI avant fusion. Aucun appel réel, nouvelle donnée de présentation ou changement backend. Contrôle visuel navigateur encore indisponible (désactivé dans Work) : harmonisation du code livrée, validation esthétique et parcours réel de tous les rôles non déclarés terminés. Les agendas restent des listes fonctionnelles, pas une grille calendaire livrée. Prochaine étape : recette visuelle utilisateur et corrections ciblées avant la présentation, puis écarts métier/production déjà recensés.

## Fonctionnalité 72 — MFA centrale contrôlée par réglage de plateforme

La MFA est activée par défaut pour les administrateurs centraux et les superadministrateurs CallVerify. `MFA_ENABLED=false` désactive les demandes de code, les écrans d’enrôlement et les API MFA dans les deux modules ; les parcours de connexion par mot de passe restent disponibles. Les promotions CallVerify ne demandent alors plus de MFA. Les secrets/challenges et codes de secours existants ne sont ni supprimés ni modifiés, pour une réactivation ultérieure. `MFA_ENABLED=true` restaure les contrôles ; les administrateurs sans facteur actif devront alors s’enrôler avant d’accéder au CRM.

Interface centrale d’enrôlement QR/code manuel, confirmation puis affichage et téléchargement ponctuel des codes de secours. Connexion avec saisie TOTP ou code de secours lorsque l’option est activée. Clé MFA déjà présente dans la configuration du conteneur de production ; aucun secret ou code de recette ajouté à Git.

Vérifications locales : six tests ciblés (activation, chiffrement, blocage avant MFA en production, rejeu TOTP, codes de secours à usage unique, accès non administrateur et validation des champs), `makemigrations --check`, `manage.py check`, TypeScript/Vue et build Vite réussis. Compilation : 1 859 modules ; avertissement Vite existant de taille du bundle principal supérieur à 500 kB. Déploiement production via le pipeline après fusion, puis contrôle de santé et migration.

Limites : MFA TOTP seulement ; pas de clés WebAuthn, SSO, récupération administrative dédiée ou MFA pour les autres rôles. Une perte de téléphone et de tous les codes de secours requiert une intervention opérateur. La clé Fernet ne doit pas être changée sans migration/réchiffrement des secrets. Prochaine fonctionnalité : copies chiffrées hors site des bases et fichiers privés.

## Fonctionnalité 73 — transfert vérifié des sauvegardes chiffrées vers S3

Le cron quotidien existant peut transférer chaque archive après restauration dans un conteneur isolé sans réseau. Un fichier de configuration distinct de l’environnement Compose empêche l’exposition des clés S3 aux applications. Seuls manifeste, bases, médias et configuration déjà chiffrés sont envoyés ; le client ne transfère jamais sa clé Fernet. Chaque fichier est relu depuis le stockage et son empreinte SHA-256 comparée ; le marqueur distant `complete` n’est écrit qu’après vérification de tous les objets. Une erreur de transfert ou de contrôle d’intégrité ne valide pas la copie. Le bucket/média runtime n’est pas réutilisé, aucun objet distant n’est supprimé par le code. Commandes, ACL minimales, rotation, conservation du bucket et sauvegarde séparée de la clé décrites dans `docs/DAILY_BACKUP.md`.

Vérifications : sept tests de transfert/configuration et cinq tests du processus quotidien ciblés ; preuve de restauration isolée obligatoire, chiffrement, contenu inattendu, téléchargement corrompu, ordre de marqueur final, fichier de credentials trop ouvert et chemin d’import cron. La suite locale `core` (365 tests, 20 réservés/ignorés), Ruff et vérification Django sont passés ; ces tests sont simulés et ne remplacent pas la recette réelle sur le VPS/fournisseur.

État de production observé avant cette livraison : cron local présent, bucket distant non configuré, aucun dossier d’archive quotidienne existant. Le transfert distant et la reprise hors site ne sont **pas actifs**. Le déploiement n’a créé ni compte/bucket ni credentials et n’a pas exporté la clé. La première exécution manuelle de capture/restauration sur le VPS a renvoyé l’erreur générique du script ; sa cause n’a pas pu être confirmée car l’inspection distante suivante a été refusée. Un correctif rend explicite le chemin d’import du projet lors de l’exécution par cron/script absolu. La suite locale simulée a réussi après ce durcissement ; une nouvelle recette réelle VPS et un upload distant restent nécessaires.

## Correction — clé MFA transmise au portail de production

Le contrôle de la production a trouvé une clé `MFA_ENCRYPTION_KEY` présente dans `.env`, mais non transmise au conteneur du portail par l’allowlist Compose. Le déploiement ajoute désormais cette variable uniquement au profil de production et échoue au rendu Compose si elle est absente. Le modèle d’environnement documente la clé sans valeur réelle. CI doit valider le correctif avant déploiement ; l’état MFA et la connexion des administrateurs seront ensuite vérifiés avant la création des comptes.

## Fonctionnalités suivantes non livrées

1. Migration complète des comptes, MFA et navigation unifiée avec Isolation (gestion des accès, invitations, récupération et consultation du journal d’administration et révocation des autres sessions livrées).
2. Statistiques et suivi métier Isolation complémentaires, répartition selon charge/disponibilités et sélection massive (répartition à tour de rôle bornée, portail client, résultats, file setter, qualification, notes, partage explicite, rappels et visites internes livrés).
3. Compléments des fiches Assurance : champs métier définitifs à valider, cycle métier complet des mandats/contrats (registre administratif réservé aux administrateurs livré au lot 50 ; documents liés livrés au lot 51 ; visibilité et cycle à préciser, finances exclues) (partages champs/documents/notes suivis séparément dans les lots 42 à 44) (coordonnées sous verrou, champs configurables avec partage conseiller explicite, notes, documents et chronologie des interactions livrés).
4. Phonetico dans chaque CRM, après validation des opérations réelles du fournisseur.
5. Connecteur Calendly et synchronisation Google/Microsoft avancée (publication unidirectionnelle sur agenda principal livrée, recette réelle OAuth à effectuer) ; règles avancées de relance (notifications e-mail, rappels périodiques et escalades administrateurs Assurance livrés ; SMTP réel à valider).
6. Cycle administratif final des contrats (sans finances), statistiques métier, activation/rétention des sauvegardes hors site et test de restauration depuis l’objet distant.

Les prochains éléments seront découpés en fonctionnalités plus petites, chacune avec sa PR fusionnée avant la suivante. Aucun de ces modules n'est déclaré terminé par la présence de son emplacement dans le dépôt.
## Fonctionnalité 73 — Gestion des listes Isolation

Le module Isolation permet de créer une liste, d’y importer un fichier CSV/XLSX avec aperçu et mappage téléphone/nom/référence, de demander un export Excel et de télécharger le résultat. Les administrateurs disposent d’actions visibles « Créer une liste », « Importer des contacts », « Vider » et « Supprimer ». Vider conserve la liste mais retire ses prospects et fichiers d’import/export ; supprimer définitivement retire aussi la liste. Les colonnes supplémentaires du fichier restent conservées dans l’historique de l’import. Le lancement Twilio Lookup reste séparé et peut être activé ultérieurement.

Vérifications : tests ciblés `core.test_isolation_qualification` (8 tests réussis), contrôle Prettier du composant Isolation. Le contrôle TypeScript complet n’a pas pu être terminé localement car l’environnement pnpm a tenté de réinstaller des dépendances sans accès réseau ; la CI devra confirmer le build frontend.

## Fonctionnalité 74 — listes intégrées aux Prospects et parité Assurance

La gestion « Listes et imports » Isolation est maintenant accessible directement depuis la page « Prospects » de l’administrateur, avec retour immédiat au tableau de prospection ; elle n’est plus un écran de navigation séparé. Dans Assurance, l’écran Contacts conserve l’aperçu et le mappage CSV/XLSX de toutes les lignes, propose l’export CSV/Excel/PDF et permet à l’administrateur de supprimer définitivement un import et les contacts qu’il a créés. Une liste liée à un rendez-vous protégé est refusée avec un message explicite, sans suppression partielle.

Vérifications : neuf tests ciblés d’import Assurance (dont suppression définitive), TypeScript/Vue (`vue-tsc --noEmit`) et formatage Prettier réussis. Aucun secret, fournisseur téléphonique ou donnée de production n’est ajouté ; la suppression est réservée à l’administrateur et auditée.

## Fonctionnalité 75 — listes Assurance dans Prospects

Assurance dispose désormais du même parcours de listes que Isolation dans « Prospects » : création d’une liste nommée, sélection de la liste cible avant import CSV/XLSX, aperçu et mappage de toutes les colonnes, export, vidage et suppression définitive. Les contacts importés sont rattachés à leur liste ; les contrôles Twilio restent propres à Isolation et ne sont pas ajoutés à Assurance.

Vérifications : 10 tests métier Assurance ciblés, dont création, remplissage et vidage d’une liste ; TypeScript/Vue et Prettier réussis. Les listes liées à un rendez-vous sont protégées contre une suppression partielle et chaque action d’administration est auditée.

## Correction — exports interdits aux setters

Les exports de prospects Isolation et Assurance sont désormais refusés côté serveur pour le rôle Setter, quel que soit le format demandé (CSV, XLSX ou PDF) ou l’URL appelée. Le bouton d’export est également masqué dans leurs interfaces. Les clients, conseillers et administrateurs conservent leurs exports autorisés selon leur périmètre ; les exports de statistiques des setters sont également bloqués sans retirer leur consultation.

Vérifications : tests ciblés Isolation et Assurance export réussis, TypeScript/Vue et formatage réussis. Le contrôle est appliqué par permission backend et ne dépend donc pas du navigateur.

## Fonctionnalité 76 — dédoublonnage des imports et retours de traitement

Les imports Assurance dédoublonnent désormais les contacts sur le numéro de téléphone normalisé avant la création des fiches : une ligne déjà présente dans le CRM ou répétée dans le même fichier est rejetée et inscrite dans le rapport d’import. Les numéros sont comparés après retrait des séparateurs et de l’indicatif nord-américain `1` lorsqu’il est présent. Les valeurs qui ne contiennent pas de numéro exploitable restent importables, mais ne peuvent pas être dédoublonnées automatiquement. Le champ normalisé est indexé et rétro-rempli par migration pour les fiches existantes.

Les parcours d’import Assurance et Isolation affichent maintenant un état « Traitement en cours… » pendant l’aperçu, la confirmation ou l’export concerné ; les boutons sont désactivés pendant l’action afin d’éviter les doubles soumissions et de rendre l’attente visible.

Vérifications locales : tests ciblés d’import, suite CRM Assurance, `makemigrations --check`, Ruff, TypeScript/Vue et Prettier. La validation de production doit confirmer le message de rapport et le comportement sur un fichier réel avant ouverture large.

# Fiche prospect Assurance en trois rubriques

La fiche s’ouvre sur « Appel et rappel ». La sélection de « Rendez-vous pris » ouvre directement « Coordonnées, qualification et rendez-vous », qui contient aussi les notes utiles au conseiller. L’historique constitue la troisième rubrique. Le type d’assurance détenue a été retiré du formulaire et des données de qualification exposées, y compris pour les anciens rendez-vous.

## Accueil administrateur

Un administrateur ayant plusieurs espaces retrouve le sélecteur CallVerify à deux encarts à l’ouverture du CRM. La gestion des utilisateurs reste accessible après le choix de l’espace. Les liens directs vers les rendez-vous et visites restent prioritaires.

## Enchaînement des appels Assurance et Isolation

« Pas intéressé », « A demandé à être rappelé » et « Autre résultat » utilisent le passage au prospect suivant après enregistrement, avec le minuteur de la session. Un rappel exige toujours une date et une heure.

## Qualification avant une visite Isolation

Le grenier accessible et l’année de construction sont facultatifs. La réservation enregistre les données préremplies de la qualification et affiche les messages de validation détaillés.

## Appels Isolation

Un prospect Isolation attribué dont le statut est « À vérifier » peut être appelé depuis sa fiche ou le composeur. Les interdictions explicites, exclusions et contrôles de numéro restent appliqués.

## Super administration

Le superadministrateur dispose d’une vue centrale aux couleurs du portail. Elle présente les accès actifs par rôle et les tentatives d’appel Assurance et Isolation sur 30 jours. Les raccourcis ouvrent les écrans existants uniquement dans les espaces où le compte est administrateur.

## Contrôles centraux du superadministrateur

La Super administration permet d’attribuer ou de suspendre l’accès administrateur d’un compte existant par espace, de suspendre ou réactiver le compte global et de révoquer ses sessions du portail. Chaque action exige un motif et crée une entrée d’audit. Les comptes système sont protégés. La vue affiche aussi les incidents d’appel et de courrier enregistrés durant les dernières 24 heures. Elle ne collecte pas encore les exceptions navigateur ou serveur.

## Signalements techniques du CRM

Le panneau d’incidents regroupe aussi les réponses HTTP 5xx, erreurs réseau et erreurs Vue signalées par le CRM authentifié. Seuls l’espace, la catégorie, le code HTTP éventuel et l’heure sont conservés. Le volume est limité par le navigateur et par l’API. Les pannes qui empêchent le portail de recevoir les signalements et les erreurs hors session nécessitent toujours les journaux serveur.

## Lisibilité de la Super administration

La gestion des comptes distingue l’état global, les accès par espace et les comptes protégés. Les incidents des dernières 24 heures sont classés par volume et affichent leur espace et leur dernière observation lorsque disponible. Le journal sépare les dates, les actions et les motifs. Les trois blocs s’adaptent aux écrans étroits et s’appuient sur les données et les permissions existantes.

## Détail des incidents de la Super administration

Chaque carte ouvre un journal paginé des événements du groupe sur 24 heures. Il affiche les dates au Québec, les références d’appel et le poste, ou le nombre de tentatives pour le courrier. Le lien vers une fiche d’appel exige un accès administrateur dans l’espace concerné. Le journal utilise les événements déjà collectés par Orvia et ne donne pas accès aux journaux bruts du serveur.

## Appels Isolation en production

La vérification interne avant composition transmet le protocole HTTPS attendu par Isolation. Elle évite ainsi la redirection qui transformait une commande valide en « Appel bloqué par les contrôles ». Les appels déjà bloqués restent dans l’historique et une nouvelle commande est nécessaire.

## Reprise après un refus d’appel et historique Isolation

Après un refus explicite avant envoi, la fiche affiche le motif et permet de préparer une nouvelle commande sans rester bloquée sur une référence absente du journal. Un résultat incertain conserve sa référence pour vérification. La consultation de l’historique Isolation transmet le protocole HTTPS attendu sur le lien interne.

## Reprise d’un appel retrouvé dans le journal

« Vérifier la commande » indique quand le rapprochement avec le journal Phonetico a retrouvé un appel au résultat indéterminé. L’agent peut alors préparer une commande manuellement. Les références absentes ou dont le résultat reste incertain nécessitent encore une procédure de reprise dédiée.

## Recherche par numéro entrant dans Assurance et Isolation

Prospects et le composeur reconnaissent un numéro nord-américain avec ou sans indicatif 1, y compris lorsqu’il est copié avec des espaces insécables ou des tirets typographiques. Une recherche par numéro complet affiche aussi les fiches traitées. Le composeur réutilise la fiche correspondante selon les droits de l’agent.

## Fiche rendez-vous Assurance sans compte rendu

La fiche d’un rendez-vous sans compte rendu s’ouvre avec son état normal. L’API renvoie un statut 204 en l’absence de compte rendu, ce qui évite l’erreur de lecture JSON.

## Notification au conseiller à chaque nouveau rendez-vous Assurance

Chaque nouvelle réservation planifiée alimente le relais Assurance. Le conseiller affecté reçoit un e-mail avec un lien vers sa fiche dans Orvia. Un SMS est aussi envoyé si le mobile est renseigné et l’envoi automatique activé. Le relais vérifie que le rendez-vous est encore planifié pour ce conseiller et déduplique chaque envoi. Les anciennes réservations ne sont pas reprises.

### Alertes Assurance par SMS uniquement

La production désactive les e-mails d’alerte Assurance avec `ASSURANCE_ALERT_EMAIL_ENABLED=false`. Le relais conserve les SMS des réservations, rappels, incidents et escalades pour les mobiles renseignés. Les courriels d’alerte encore en attente expirent au contrôle précédant leur envoi. Les invitations et la récupération de compte gardent leur circuit existant.

## Performance des setters Assurance et Isolation

La performance compte les rendez-vous pris selon la date de création, y compris pour une date prévue hors de la période affichée. Elle distingue les rendez-vous à présenter, en cours, présentés, non tenus, annulés et sans résultat. Les résultats d’appel déclarés sont affichés séparément par résultat et par date de saisie, sous les droits du setter ou de l’administrateur.

## Session d’assistance du superadmin

Depuis la gestion d’un compte actif, le superadmin peut ouvrir une session d’assistance pour un espace après avoir saisi un motif. Pendant 15 minutes, le CRM applique les droits métier de ce compte. Le bandeau permet de revenir au compte superadmin. Les réglages de sécurité du compte sont réservés à sa propre session. Le début, la fin et les tentatives d’action sont journalisés avec l’identité du superadmin. Les jetons métier délivrés en assistance expirent au plus tard 30 secondes après émission.

## Nouvelle tentative après une commande d’appel incertaine

Une commande distincte vers le même numéro n’est plus bloquée pendant 15 minutes lorsqu’une tentative précédente est `unknown` ou `dispatching`. Après le délai partagé normal de 5 secondes, le setter peut explicitement préparer et lancer une nouvelle tentative ; l’interface avertit qu’un doublon est possible. Aucun renvoi automatique n’est activé. Le rejeu du même UUID reste idempotent et ne renvoie jamais une nouvelle commande. Les contrôles d’accès, de poste associé, d’affectation et d’éligibilité de la fiche, d’horaires autorisés, de liste d’exclusion et de cooldown de 5 secondes restent actifs sur Assurance et Isolation.

## Journal des sessions d’assistance

La Super administration affiche le compte opérateur, le compte utilisé, l’espace, le motif et les dates de session. Le détail regroupe les tentatives de modification du portail et de l’espace métier avec leur code de réponse HTTP, lorsqu’il a été enregistré. Les nouvelles sessions disposent de ce détail. Les sessions antérieures gardent leur entrée d’ouverture.

## Accès à la fiche depuis une tâche Assurance

Le setter peut ouvrir la fiche prospect liée depuis le détail de sa tâche, avant ou après son échéance. La fiche applique les droits habituels du setter. L’ouverture laisse le rappel dans son état actuel et permet d’appeler depuis la fiche.

## Traitement des tâches Assurance et Isolation

Le panneau de tâche indique le motif, la date de création et l’échéance à l’heure de Montréal. Il donne accès aux coordonnées, à la qualification, à l’historique et à la commande d’appel habituelle. Enregistrer un résultat simple clôture la tâche et ouvre la suivante dans la vue courante, en priorité parmi les tâches en retard. Un nouveau rappel clôture le suivi d’origine et crée une nouvelle tâche sur la même fiche. Le nouveau rappel futur n’est pas sélectionné immédiatement.

« Rendez-vous pris » ouvre la qualification et le formulaire de réservation existant. La transmission Assurance au conseiller ou l’enregistrement de la visite Isolation clôture la tâche d’origine dans la même transaction. Les droits, les notifications et la publication Google continuent de suivre le parcours de réservation de chaque espace.

Le panneau de fiche Assurance utilise un seul défilement, sous les onglets, sans commandes de navigation en double. La flèche dans son en-tête ramène au détail du rappel. Dans Isolation, le retour depuis la réservation ou la modification du rappel utilise la même flèche.

## Rapport quotidien détaillé des setters

La page Performance administrateur affiche désormais un tableau consolidé par setter pour la période sélectionnée, dans le fuseau du Québec : commandes d’appel enregistrées, poste accepté, appels dont la durée NEWT dépasse une minute, durée totale et moyenne, rendez-vous pris, rendez-vous présentés et ventes conclues. Les durées restent en attente jusqu’au rapprochement automatique du journal NEWT et ne prétendent pas mesurer le décrochage du prospect.
Le rapport équipe utilise un agrégat administrateur séparé : l’absence ou la suspension d’un ancien compte ne masque pas les autres setters ni leurs appels historiques.

## Correctif — normalisation du journal NEWT 511

Le rapprochement Phonetico accepte désormais les espaces parasites autour du poste et du numéro, et interprète les durées NEWT exprimées en secondes ou sous forme `MM:SS`/`HH:MM:SS`. Une durée mal formée reste inconnue : aucun statut prospect n’est inventé. Les résultats « Répondeur », « Pas intéressé », « Autre résultat », etc. restent les résultats saisis dans Orvia par le setter ; ils ne sont pas présentés comme des réponses CDR de NEWT. Les données NEWT ne sont comptées qu’après correspondance sûre de la ligne 511 avec le poste, le numéro haché et la fenêtre temporelle.

Vérifications : formatage Ruff et tests ciblés du parseur/rapprochement ajoutés. Limite : la documentation fournisseur décrit les colonnes 511 mais ne confirme pas encore une unité pour les valeurs numériques brutes ; les entiers conservent donc l’interprétation historique en secondes, tandis que les formats horloge sont convertis sans ambiguïté. Une réponse 511 réelle reste nécessaire pour valider la recette fournisseur.

## Reprise durable des sessions d’appels

La progression des sessions Assurance et Isolation est persistée côté serveur par compte de portail et par espace. Elle comprend les fiches terminées et la fiche éventuellement interrompue, sans expiration à minuit ni dépendance au navigateur ou à l’appareil. Une reprise rouvre la fiche interrompue sans relancer l’appel automatiquement ; l’agent vérifie l’historique puis ferme la fiche pour l’enregistrer comme terminée. Une seule fiche peut être en cours par compte afin d’éviter deux appels simultanés depuis plusieurs onglets. Les nouveaux appels restent soumis aux files admissibles, aux affectations et aux règles de blocage existantes. Les opérations de progression sont authentifiées et idempotentes pour la clôture d’une fiche.

Vérifications : tests API Assurance et Isolation pour la persistance après relecture, l’isolation par compte, les conflits de fiches en cours et la clôture; tests frontend de reprise sans rappel automatique; compilation frontend; validations CI sur `main`; migrations et contrôles de santé de production réussis le 13 novembre 2026 (commit `11a7c0fd`).

**Correctif de routage Isolation :** Caddy retire le préfixe public `/api/isolation/` avant de transmettre les requêtes au service Isolation. La route de reprise de session est donc exposée en interne sous `/api/call-session/`; le contrôle de santé du déploiement vérifie désormais aussi son URL publique `/api/isolation/call-session/`.

## Défilement des fiches ouvertes en panneau latéral

À l’ouverture d’un panneau de fiche ou de qualification, le défilement de la page principale est verrouillé. Le contenu du panneau conserve son propre défilement jusqu’à la fin du formulaire, y compris sur les écrans tactiles. Les panneaux imbriqués partagent un verrou compté : fermer un panneau ne réactive pas la page tant qu’un autre panneau reste ouvert. La position initiale de la page est restaurée à la fermeture du dernier panneau.

## Reprise d’une session d’appels Isolation lorsque la file contient une fiche devenue inadmissible

Au démarrage de chaque appel, l’API contrôle à nouveau l’affectation, l’admissibilité et le numéro. Si une fiche de la file active a changé entre son chargement et cette validation, une réponse 400 ne bloque plus toute la session : elle est écartée de la session en cours, sans être marquée comme appelée ni modifier la fiche, puis l’agent passe au prochain contact admissible. Le nombre de fiches écartées est indiqué lorsque la file est épuisée. Les conflits de progression (409) et les autres erreurs conservent leur traitement existant.

## Lecture des enregistrements d’appel par l’administrateur

Dans l’historique des appels, le bouton « Écouter » télécharge l’enregistrement NEWT autorisé pour l’administrateur et l’affiche dans un lecteur associé uniquement à la ligne sélectionnée. La lecture démarre après chargement lorsque le navigateur l’autorise ; sinon le lecteur reste visible avec les commandes natives et une indication pour démarrer manuellement. Les erreurs ou réponses vides s’affichent sous l’appel concerné. L’accès reste réservé aux administrateurs de l’espace et à son enregistrement NEWT.

Un refus de lecture F=246 expose désormais une cause limitée et non sensible (HTTP fournisseur, UID, format, taille ou réseau) dans le message admin et la journalisation serveur ; aucun UID, numéro de prospect ni identifiant API n’est ajouté aux journaux.

Si NEWT répond avec un contenu non audio, le diagnostic indique aussi le type MIME, la taille et une signature classifiée (JSON, HTML/XML, texte, binaire ou vide). Le corps reçu n’est ni conservé ni transmis au navigateur, afin de ne pas exposer un message fournisseur ou des données d’appel.

## Prise en main et changement de compte par le superadmin

La liste de supervision inclut les comptes métier de tous les rôles, pas uniquement les administrateurs. Pendant une session d’assistance, le bandeau permet de chercher et choisir directement un autre compte et un de ses espaces actifs, avec motif obligatoire ; le superadmin n’a pas besoin du mot de passe de l’utilisateur ni de quitter l’assistance pour revenir à la liste. Chaque fin et chaque nouveau démarrage sont journalisés séparément. Les comptes système, suspendus ou sans appartenance active ne peuvent pas être pris en main ; l’assistance reste limitée à un espace à la fois et expire après 15 minutes.


## Diagnostic manuel des ressources VPS

Le workflow « VPS read-only diagnostics » est déclenchable manuellement depuis GitHub Actions et utilise l’environnement de production ainsi que la clé SSH déjà réservée au déploiement. Il affiche l’horodatage, la charge et l’échantillonnage vmstat, la mémoire, l’espace disque, les compteurs Docker, l’état des services Compose et l’occupation Docker. Il n’exécute aucune commande de modification et ne lit ni les variables .env, ni les journaux d’appels, ni les données CRM.

## Assurance — temps de passage entre deux fiches (recette staging)

Après confirmation serveur de la progression, le minuteur de cinq secondes et la lecture du prochain contact du lot démarrent ensemble. La session interroge la file active du setter ou de l’administrateur. Elle recharge le tableau à la pause ou en fin de session. Le résultat enregistré avec passage au suivant évite deux lectures d’historique. À l’ouverture de Prospects, la restauration de session et le chargement des colonnes démarrent en parallèle.

Pour mesurer un envoi de rendez-vous en recette, enregistrer le parcours dans les outils de performance du navigateur. Les mesures « Orvia Assurance » distinguent la préparation de la fiche, la vérification du conseiller, la transmission et le total. Elles restent dans le navigateur. La latence réelle du parcours des agents doit encore être chronométrée en situation.

## Décompte entre deux appels en Isolation

En recette sur staging, le minuteur Isolation passe à cinq secondes, comme en Assurance. Un test avec horloge simulée vérifie que la seconde fiche est ouverte en mode appel automatique à cinq secondes, après quatre secondes sans nouveau départ.

## Assistance superadmin depuis la liste des comptes

Chaque compte métier actif disposant d’un espace actif présente une action directe « Se connecter en tant que ». Le choix de l’espace, le motif et la confirmation s’affichent sous le compte choisi. Le serveur conserve les contrôles d’accès et la journalisation de l’assistance.

## Noms réels dans la performance Isolation

Le roster de performance ignore désormais les instantanés de nom vides ou composés uniquement d’espaces. Un ancien enregistrement incomplet ne peut plus écraser le dernier nom connu et l’interface ne fabrique plus de libellés techniques du type « Setter #18 » ou « Setter #25 ». Les identifiants sans aucun nom exploitable ne sont pas proposés dans le sélecteur administrateur ; les données historiques restent inchangées.

Vérification : test API couvrant un nom réel suivi d’une visite sans nom.

Les modèles Isolation appliquent aussi un garde-fou en base sur les noms obligatoires des visites, qualifications non abouties et tarifs setter. Les prospects restent compatibles avec l’affectation en deux étapes (ID puis nom) utilisée par le flux transactionnel. La purge Isolation du 24 novembre 2026 a conservé les comptes et accès, supprimé les données métier et rétabli les noms `kamal` (18) et `marc` (25).

## Navigation des setters vers Prospects
Depuis Appels, la fiche demandée se charge avant le tableau en Assurance et en Isolation. Au retour sur Prospects, le dernier tableau sans filtre du setter peut être réaffiché pendant sa relecture, pendant trente secondes au maximum. Cet aperçu en mémoire est invalidé sur écriture métier et changement de contexte. La composition et les commandes de session continuent de passer par le serveur. Les lectures de colonnes simultanées du même contexte partagent uniquement la demande de droit d’accès en cours.

## Mesures de latence des setters (staging)
La vue d’ensemble du superadmin présente les volumes reçus, les erreurs, la médiane et le 95e percentile par opération et par campagne. Le navigateur mesure la relecture complète du tableau, les lectures de colonnes et de fiches, les écritures de qualification et la transmission des rendez-vous. Une mesure distincte couvre le parcours complet d’envoi. Les requêtes métier instrumentées renvoient également la durée serveur et la durée cumulée des exécutions SQL. Aucune requête SQL, URL de prospect ou donnée de fiche n’est conservée dans ces mesures.

La collecte authentifiée est limitée aux setters actifs de l’espace, hors assistance. Les mesures sont envoyées en arrière-plan par petits lots. La synthèse porte sur les 5 000 dernières mesures des dernières 24 h. Les onglets fermés avant l’envoi, les lots rejetés et les postes hors ligne peuvent manquer. Il reste à vérifier la distribution réelle des temps avec des utilisateurs en recette.

## Isolation — suppression du double déclenchement d’appel en session
La fiche ouverte depuis une session Isolation désactive son bouton d’appel interne lorsque le panneau de file fournit déjà le contrôle d’appel. Le panneau de file reste l’unique responsable de la préparation et de l’envoi automatique. Cela évite qu’une seconde commande distincte arrive dans le délai serveur de cinq secondes, soit refusée en 409 et bloque la progression. Les commandes déjà envoyées conservent leur protection d’idempotence ; aucun résultat d’appel ni historique n’est réécrit.

Vérification locale : `git diff --check`. Tests et déploiement restent à effectuer avant mise en production.

## Diagnostic des commandes NEWT incertaines
Le connecteur NEWT journalise la catégorie des réponses indéterminées (HTTP non 200, délai réseau, taille ou format CSV inattendu, champs de réponse non concordants) avec le statut HTTP, le type de contenu et la taille reçue. Les numéros composés, identifiants de corrélation, identifiants de commande, identifiants de compte et identifiants NEWT ne sont pas écrits dans ces logs. Ces diagnostics permettent d’identifier la cause d’un `unknown` ; ils ne transforment pas une réponse incertaine en succès et ne relancent jamais la commande.

Vérifications : CI réussie sur les PR #432 et #433 ; déploiement production réussi le 26 novembre 2026. Limite : il faudra examiner le motif expurgé d’une prochaine commande indéterminée pour identifier le correctif NEWT ou de configuration nécessaire.

## Tolérance aux lignes vides dans la réponse NEWT 245 (en cours)
Le parseur ignore uniquement les lignes CSV entièrement vides ou composées d’espaces avant de valider le résultat unique. Plusieurs enregistrements non vides restent indéterminés. Les logs d’une réponse ambiguë ajoutent le nombre de lignes CSV et la largeur des cinq premières lignes, sans valeur de cellule.


## Lot préparé des sessions d’appels Isolation

Le lancement enregistre la liste ordonnée des fiches admissibles du setter. Les affectations ultérieures entrent dans une prochaine session. Pendant le décompte de cinq secondes, le navigateur prépare le détail du prospect suivant. Le serveur vérifie encore son affectation et son admissibilité avant l’appel. La reprise conserve les fiches terminées et ouvre une fiche interrompue sans recomposer automatiquement. Une session antérieure à la migration prépare son lot lors de sa prochaine reprise.

Les tests de la file Isolation couvrent la stabilité du lot, la réattribution et la progression. Le test du tableau vérifie qu’un seul chargement du lot suffit pour deux fiches. Le délai réel jusqu’à la sonnerie dépend également de la sauvegarde, du réseau et de NEWT. Il reste à le mesurer en usage réel.

## Ouverture de la première fiche Isolation

Le setter peut lancer sa session pendant le chargement des colonnes du tableau. En reprise, la fiche interrompue s’ouvre avant la lecture du reste du lot et conserve le contrôle manuel du rappel. L’interface indique si elle prépare le lot, vérifie la fiche ou charge son détail. Les états de session reçus avant un nouveau lancement sont ignorés lorsqu’ils arrivent en retard.

Vérifications locales : tests du tableau Isolation avec colonnes bloquées et reprise sans recomposition. La durée réelle de la préparation initiale du lot et du premier appel reste à mesurer chez les setters.

## Compteurs administrateur des lots Isolation

Prospects → Lot de la semaine affiche pour chaque setter les fiches attribuées, les fiches admissibles pour une nouvelle session et, pour une session active, les prochaines fiches de son plan encore admissibles. La fiche ouverte et les fiches déjà visitées sont exclues du restant. Le calcul partage les règles du démarrage de session. La lecture est horodatée et le bouton Actualiser les compteurs permet de renouveler les chiffres. Les compteurs décrivent le dernier chargement.

Le test de régression compare le compteur à la liste réellement retournée au setter et couvre les rappels, les numéros invalides, la fiche en cours, les fiches visitées et le lot entièrement exclu.
