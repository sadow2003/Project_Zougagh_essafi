#  Projet Simulation : Steering Behaviors & Jeu de Survie

**Auteurs :**
 **Zougagh Mounsif**
 **Essafi Omar**

---

##  Description du Projet

Ce projet est une simulation interactive développée en JavaScript avec la bibliothèque **p5.js**. Il s'appuie sur les travaux de Craig Reynolds concernant les **Comportements de Direction (Steering Behaviors)** pour simuler des mouvements autonomes et naturels.

Au-delà de la simple simulation technique, nous avons transformé ces concepts en un véritable **mini-jeu de survie et de stratégie**. Le joueur contrôle un "Leader" qui doit constituer une armée, gérer des formations tactiques et survivre à des vagues d'ennemis de plus en plus puissantes.

---

##  Mise en Situation (Gameplay)

### Le Scénario
Vous êtes le pilote du vaisseau **Leader** (Triangle Blanc), perdu dans un secteur spatial hostile rempli d'obstacles planétaires.

1.  **Objectif :** Survivre et atteindre le **Niveau 10** (et au-delà).
2.  **Recrutement :** Des vaisseaux errants (**Wanderers** - carrés bleus) naviguent au hasard. Approchez-vous d'eux pour les recruter. Ils deviennent alors des **Followers** (cercles violets) fidèles.
3.  **Menace :** Des **Ennemis** (cercles rouges) patrouillent la zone. S'ils vous repèrent, ils lancent une attaque coordonnée.
4.  **Tactique :**
    * Utilisez vos Followers comme puissance de feu.
    * Changez de formation selon le danger (File indienne pour se faufiler, Essaim pour protéger).

### Commandes
* **Souris :** Diriger le Leader.
* **Clic Gauche :** Tirer (Le Leader et tous les Followers tirent simultanément).
* **Touche 'L' :** Changer la formation (Mode **Snake** 🐍 vs Mode **Cluster** ☁️).
* **Touche 'M' :** Activer/Désactiver le **Mode Debug** (Visualisation des vecteurs de force et zones de détection).
* **Touche 'R' :** Recommencer la partie (Game Over).

---

##  Explications Techniques

L'architecture du code repose sur la Programmation Orientée Objet (POO) et le polymorphisme via la classe mère `Vehicle`.

### 1. Physique et Vecteurs
Chaque entité applique la seconde loi de Newton (`Force = Masse * Accélération`). Nous calculons plusieurs forces à chaque image :
* **Seek :** Force d'attraction vers une cible.
* **Arrive :** Comme Seek, mais avec un freinage à l'approche de la cible pour éviter le dépassement.
* **Separate :** Force de répulsion entre véhicules proches pour éviter la superposition (crucial en mode Essaim).
* **Wander :** Déplacement aléatoire basé sur un cercle projeté devant le véhicule pour un mouvement fluide.
* **Avoid Obstacles :** Détection et évitement des planètes.

### 2. Machine à États (IA Ennemi)
Les ennemis possèdent une IA simple basculant entre deux états :
* **Patrouille :** Utilise le comportement `Wander` pour explorer la carte.
* **Chasse :** Si `distance(Ennemi, Leader) < 300px`, l'ennemi passe en mode `Seek` et fonce sur le joueur.

---

##  Méthodologie & Utilisation de l'IA

Dans le cadre de ce projet, nous avons utilisé l'assistant **Gemini** pour accélérer le prototypage et comprendre l'intégration de comportements complexes.

### Le Prompt Utilisé
Pour structurer la base du jeu et les comportements avancés, nous avons fourni le prompt suivant à l'IA, basé sur les consignes de l'exercice :

> *"Implement the behavior of the previous slide (leader following with separation and evasion if ahead of the leader, with a circle in front of the leader. If the vehicle enters the circle, it flees from the center of the circle). Sliders to adjust the parameters. Test with a leader that follows the mouse (arrives). All vehicles must avoid obstacles.*
>
> *By pressing a key or clicking with the mouse, the behavior of the followers changes: We previously implemented a behavior where vehicles followed the leader in single file (with an "arrives" signal for the preceding vehicles); also implement this leader following mode in the project. You will try to switch from the behavior of the previous slide to the single-file behavior, for example, when the "l" key is pressed.*
>
> *Add vehicles with the behaviors: wander, avoid obstacles, and be repelled by the edges of the screen (boundaries behavior, in vehicle.js of example 8). You can add more with the "w" key.*
>
> *Optional: For strong players: if you click the mouse, an enemy appears at the mouse position, all vehicles stop and fire at the enemy. Once the enemy is killed, they continue as before.*
>
> *Optional: Try making a video game prototype..."*

### Pourquoi et Comment l'avons-nous utilisé ?
1.  **Architecture Modulaire :** L'IA nous a aidé à comprendre comment fusionner plusieurs scripts (`sketch.js`, `vehicle.js`, `enemy.js`) en une structure cohérente pour éviter les conflits de déclaration de variables.
2.  **Débogage des Formations :** Le passage du mode "Snake" au mode "Cluster" posait des problèmes de collision. L'IA a suggéré d'ajuster dynamiquement les poids des forces de séparation.
3.  **Extension "Jeu Vidéo" :** Pour répondre à la partie optionnelle ("Video game prototype"), l'IA a aidé à implémenter la classe `Bullet` (les balles) comme une extension de `Vehicle`, permettant aux projectiles d'hériter de la physique du jeu.



## Difficultés Rencontrées

1.  **Conflits de Fichiers :** Au début, nous avions trop de fichiers JS séparés (`Leader.js`, `Follower.js`, etc.) mal liés dans le HTML, créant des erreurs de redéclaration. La solution a été de consolider la logique.
2.  **Équilibrage (Game Design) :** Rendre le jeu amusant était dur. Au début, les ennemis tuaient le joueur instantanément. Nous avons dû implémenter un système d'**invulnérabilité temporaire** (clignotement) après un choc.
3.  **Collisions Obstacles :** Empêcher les agents de traverser les images de planètes tout en gardant une fluidité de mouvement (rebond vs glissement).



##  Nos Fiertés

* **Le Système de Level Up :** Voir le jeu devenir plus difficile organiquement (plus d'ennemis, plus de PV) rend la simulation addictive.
* **Le Mode Debug Visuel :** C'est techniquement satisfaisant de pouvoir appuyer sur 'M' et voir "le cerveau" de l'IA (les lignes de force et zones de détection) en temps réel.
* **L'Esthétique :** L'intégration réussie des images (sprites) qui s'orientent correctement selon la vélocité du véhicule.
