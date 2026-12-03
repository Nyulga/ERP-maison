# Choix — ERP maison

## Architecture
Choix : monolithe modulaire léger — une application, une base, un déploiement.
        Six modules par domaine (équipe, clients-chantiers, catalogue-stock,
        ouvrages, devis, paiement) : chacun lit les autres, n'écrit que ses données,
        frontières vérifiées par un outil.
        Une couche commune : session, cloisonnement par entreprise, trace des actions.
        Trois portes minces (écrans, MCP, notification de paiement) qui appellent
        les mêmes fonctions métier.
        E-mail et paiement derrière une prise remplaçable, pour les tester sans vrai envoi.
        Stack non choisie : décidée à /ztp-architect.
Raison : une seule entreprise, 3 à 4 utilisateurs, une instance hébergée en France ;
         chaque story va de l'écran aux données ; une zone de travail nette
         pour chaque agent ; une règle métier écrite une seule fois.
Options écartées :
  - front + API séparés (deux déploiements, deux endroits à modifier par story,
    gain réservé à l'appli mobile, hors périmètre)
  - microservices (droits et cloisonnement à refaire partout, pour 4 utilisateurs)
  - hexagonal partout, file de tâches (surdimensionnés à cette taille)
  - service clé en main type Backend-as-a-Service (jetons non coupés tout de suite :
    contraire à s01 AC5, s12 AC9, s16 AC8)
Risques à cadrer : fuite entre entreprises, MCP qui recalcule un devis à sa façon,
                  module devis qui avale tout.
