# Portfolio Nathan Herbert

Portfolio d’un étudiant en BTS SIO option SISR. Les pages sont écrites en HTML et partagent une feuille CSS et un fichier JavaScript.

[Voir le portfolio](https://nathanherbert.github.io/portfolio/)

## Aperçu local

Depuis la racine du dépôt, lance `python3 -m http.server 8000 --bind 127.0.0.1`, puis ouvre `http://127.0.0.1:8000/`. Le site ne nécessite aucune compilation.

## Publication

GitHub Pages publie le site depuis la branche `main`. Après un push, le résultat du déploiement est visible dans [GitHub Actions](https://github.com/nathanherbert/portfolio/actions).

Lors de l’ajout d’une page, renseigne son URL publique dans ses métadonnées et ajoute-la au [sitemap](sitemap.xml). Quand tu modifies une page, mets à jour sa date `<lastmod>` dans le sitemap.

## Mise à jour du site

Les éléments communs se modifient dans `index.html`. Lance `python3 scripts/sync_layout.py` pour répercuter la navigation, le pied de page et les métadonnées communes. Les titres, descriptions et contenus propres à chaque page sont conservés.

## Vérifications

Avant un push, lance `python3 scripts/sync_layout.py --check` puis `python3 scripts/check_links.py`. Le premier signale les pages à resynchroniser, le second les liens internes cassés et les pages absentes du sitemap. Le workflow [Vérifier le site](.github/workflows/verifier.yml) exécute les deux à chaque push sur `main`.
