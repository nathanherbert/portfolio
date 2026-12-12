#!/usr/bin/env python3
"""Vérifie les liens internes des pages et la présence de chaque page dans le sitemap."""

from html.parser import HTMLParser
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://nathanherbert.github.io/portfolio/'
EXTERNAL = re.compile(r'^(?:[a-z][a-z0-9+.-]*:|//|#)', re.IGNORECASE)


class LinkCollector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name in ('href', 'src') and value:
                self.links.append(value)


def pages():
    for path in sorted(ROOT.rglob('*.html')):
        if not any(part.startswith('.') for part in path.relative_to(ROOT).parts):
            yield path


def target(page, link):
    path = urlsplit(link).path
    if path.startswith('/portfolio/'):
        resolved = ROOT / path.removeprefix('/portfolio/')
    else:
        resolved = (page.parent / path).resolve()
    return resolved / 'index.html' if resolved.is_dir() else resolved


def main():
    errors = []
    for page in pages():
        collector = LinkCollector()
        collector.feed(page.read_text(encoding='utf-8'))
        for link in collector.links:
            if not EXTERNAL.match(link) and not target(page, link).is_file():
                errors.append(f'{page.relative_to(ROOT)} : lien cassé « {link} »')

    sitemap = (ROOT / 'sitemap.xml').read_text(encoding='utf-8')
    for page in pages():
        relative = page.relative_to(ROOT)
        if page.name != 'index.html':
            continue
        url = SITE + (relative.parent.as_posix() + '/' if relative.parent != Path('.') else '')
        if f'<loc>{url}</loc>' not in sitemap:
            errors.append(f'{relative} : absente du sitemap ({url})')

    if errors:
        sys.exit('\n'.join(errors))
    print('Liens internes et sitemap : OK')


if __name__ == '__main__':
    main()
