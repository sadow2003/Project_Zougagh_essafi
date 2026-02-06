#  Règles du Système (Rules & Logic)

Ce document décrit les règles logiques et algorithmiques régissant la simulation 

## 1. Mécaniques de Jeu

###  Santé et Dégâts
* **Leader (Joueur) :** Commence avec 200 PV.
* **Collision Ennemi :** Inflige **20 dégâts**.
* **Invulnérabilité :** Après un dégât, le Leader devient intouchable pendant **3 secondes** (feedback visuel : clignotement).
* **Mort :** Si PV <= 0, l'écran affiche **GAME OVER**.

###  Recrutement (Wanderer -> Follower)
* Les **Wanderers** (Bleus) sont neutres.
* **Règle de proximité :** Si la distance entre le Leader et un Wanderer est inférieure à **40 pixels**, le Wanderer change de classe pour devenir un **Follower**.
* Il adopte alors la couleur violette et obéit aux ordres de formation.

###  Progression (Level Up)
Un système d'expérience (XP) régule la difficulté :
* Tuer un ennemi = **+20 XP**.
* Barre d'XP pleine = **Niveau Supérieur**.
* **Bonus de Niveau :**
    * Santé du Leader et des Followers restaurée à 100%.
    * Santé Max augmentée de **+50**.
    * Portée des balles augmentée de **+5 pixels**.
* **Malus de Niveau (Difficulté) :**
    * Les nouveaux ennemis ont plus de PV (+10 par niveau).
    * Le nombre maximum d'ennemis simultanés augmente.

## 2. Règles Techniques (Code)

###  Formations
Le comportement des Followers change selon la variable `mode` :
1.  **Mode Snake (Serpent) :**
    * Chaque Follower suit (`Arrive`) le véhicule qui le précède dans le tableau `followers[]`.
    * Faible force de séparation.
2.  **Mode Cluster (Essaim) :**
    * Tous les Followers suivent (`Arrive`) la position du Leader.
    * Forte force de séparation (`Separate`) active pour créer un nuage autour du chef.

###  Débogage (Debug Mode)
Lorsque la variable `debug` est `true` (Touche 'M') :
* **Wanderers :** Affiche le cercle de projection et le point cible (le "nez" du véhicule).
* **Followers :** Affiche un cercle Cyan (zone de séparation) et une ligne Magenta (vecteur de force de séparation).
* **Ennemis :** Affiche un grand cercle Rouge (zone de détection du joueur).
* **UI :** Affiche des sliders pour modifier la vitesse et la force en temps réel.
