#!/usr/bin/env python3
"""Synchronise le head et la navigation des pages à partir de l’accueil."""

import argparse
from pathlib import Path
import re
from urllib.parse import urljoin


ROOT = Path(__file__).resolve().parents[1]
HOME = ROOT / 'index.html'
METADATA = (
    r'<title>[^\n]+</title>',
    r'<meta name="description" content="[^"]*">',
    r'<meta property="og:title" content="[^"]*">',
    r'<meta property="og:description" content="[^"]*">',
)


def block(html, tag):
    match = re.search(rf'<{tag}(?:\s[^>]*)?>.*?</{tag}>', html, re.DOTALL)
    if not match:
        raise ValueError(f'Balise {tag} introuvable')
    return match.group()


def rebase_links(html, prefix):
    return re.sub(r'(href|src)="\./', lambda match: f'{match[1]}="{prefix}', html)


def sync_page(html, home, route):
    prefix = '../' * len(route.parts)
    original_head = block(html, 'head')
    head = block(home, 'head')
    head = re.sub(r'    <script type="application/ld\+json">.*?</script>\n', '', head, flags=re.DOTALL)
    head = re.sub(r'    <meta name="portfolio-home"[^>]+>\n', '', head)
    for pattern in METADATA:
        content = re.search(pattern, original_head)
        if not content:
            raise ValueError(f'Métadonnée introuvable dans {route}')
        head = re.sub(pattern, lambda _: content.group(), head)

    canonical = re.search(r'<link rel="canonical" href="([^"]+)">', head)[1]
    head = head.replace(f'"{canonical}"', f'"{urljoin(canonical, route.as_posix() + "/")}"')

    header = block(home, 'header').replace('aria-current="page" class="nav-link nav-active"', 'class="nav-link"')
    current = 'page' if len(route.parts) == 1 else 'location'
    link = f'class="nav-link" href="./{route.parts[0]}/"'
    header = header.replace(link, f'aria-current="{current}" class="nav-link nav-active" href="./{route.parts[0]}/"')

    for tag, content in (('head', head), ('header', header), ('footer', block(home, 'footer'))):
        html = html.replace(block(html, tag), rebase_links(content, prefix), 1)
    return html


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Signale les pages à resynchroniser.')
    args = parser.parse_args()
    home = HOME.read_text(encoding='utf-8')
    stale = []
    for path in sorted(ROOT.rglob('index.html')):
        relative = path.relative_to(ROOT)
        if path == HOME or any(part.startswith('.') for part in relative.parts):
            continue
        html = path.read_text(encoding='utf-8')
        updated = sync_page(html, home, relative.parent)
        if updated == html:
            continue
        if args.check:
            stale.append(str(relative))
        else:
            path.write_text(updated, encoding='utf-8')
    if stale:
        parser.exit(1, 'À resynchroniser\n' + '\n'.join(stale) + '\n')


if __name__ == '__main__':
    main()
