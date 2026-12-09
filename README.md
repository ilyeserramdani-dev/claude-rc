# Adminia — logiciel de gestion administrative

Adminia est édité par Neoproject (Ilyes Erramdani). Ce dépôt héberge l'application, ses mises à jour et la version en ligne installable.

- Version en ligne (téléphone, tablette, ordinateur ; s'installe sur l'écran d'accueil et marche hors ligne) : https://ilyeserramdani-dev.github.io/claude-rc/
- Téléchargement du fichier pour ordinateur : https://github.com/ilyeserramdani-dev/claude-rc/releases/latest/download/Adminia.html

## Comment les mises à jour arrivent chez les clients

- **Version en ligne** : chaque publication sur la branche `main` est en ligne en quelques minutes. Le client voit « Nouvelle version prête » et redémarre.
- **Fichier téléchargé** : l'application lit `maj/latest.json` (sur le site, sinon sur raw.githubusercontent.com). Si le numéro `b` est plus grand que le sien, elle télécharge `maj/versions/Adminia-<b>.html`. Elle vérifie ensuite la signature ECDSA de l'éditeur, puis garde la nouvelle version dans le navigateur. Au lancement suivant, le petit programme de démarrage du fichier exécute cette version. Le client n'a jamais besoin de retélécharger quoi que ce soit.
- **Sécurité** : une version non signée par la clé secrète de l'éditeur est refusée. Une version qui plante au démarrage est abandonnée automatiquement au lancement suivant. En cas de souci, ouvrir le fichier avec `#sans-maj` à la fin de l'adresse ignore la mise à jour.

## Publier une nouvelle version

1. Modifier `source/Adminia.src.html`. Garder les emplacements `__PUBKEY__`, `__BUILD__` et `__VERSION__`. Ne jamais changer le format des données (clé `adminia_v1` du navigateur) sans prévoir la conversion des anciennes données.
2. Construire et signer : `node outils/publier.mjs 1.2.0 "Ce qui change" /chemin/vers/Adminia-cle-secrete-editeur.txt`
3. Tester `dist/Adminia.html`, puis : `git add -A && git commit -m "Adminia 1.2.0" && git push`
4. Mettre à jour le fichier téléchargeable : `gh release create v1.2.0 dist/Adminia.html --title "Adminia 1.2.0" --notes "Ce qui change"`

**La clé secrète de l'éditeur ne doit jamais être ajoutée à ce dépôt public.** Seule `cle-publique.txt` y figure.

## Contenu

| Chemin | Rôle |
|---|---|
| `index.html` | application (version en ligne, identique au fichier téléchargeable) |
| `manifest.webmanifest`, `sw.js`, `icones/` | installation sur l'écran d'accueil et fonctionnement hors ligne |
| `maj/latest.json`, `maj/versions/` | canal de mise à jour signé du fichier téléchargé |
| `source/` | sources (application et service worker) |
| `outils/publier.mjs` | construction et signature d'une version |
