#!/usr/bin/env python3
"""Verify both English Retail starter printings against the official card API.

The API is the public data source used by cyberpunktcg.com/cards. Never infer a
Retail collector number/image from Beta, and never persist expiring signed URLs.
Run explicitly from the repository root; network access is required.
"""
import concurrent.futures
import datetime
import hashlib
import html
import json
import re
import tempfile
import time
import urllib.request
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
API = 'https://api.netdeck.gg/api/cards/cyberpunk/'
DECKS = {'heist': 'The Heist', 'power': 'Embracing Power'}
SET_CODES = {'heist': 'theheist', 'power': 'embracingpower'}


def fetch(url):
    for attempt in range(3):
        try:
            request = urllib.request.Request(url, headers={'User-Agent': 'Cyberpunk-starter-data-audit/1.0'})
            with urllib.request.urlopen(request, timeout=45) as response:
                return response.read(), response.headers.get_content_type()
        except Exception:
            if attempt == 2:
                raise
            time.sleep(attempt + 1)


def source_cards():
    source = (ROOT / 'v3/index.html').read_text()
    gallery = (ROOT / 'v3/beta-gallery.js').read_text()
    urls = json.loads(re.search(r'const starterPrintingUrls=(\{.*?\});', gallery).group(1))
    cards = []
    for collection in re.findall(r'<details class="deck-collection">.*?</details>', source, re.S):
        deck = 'heist' if '<strong>The Heist</strong>' in collection else 'power'
        for anchor in re.findall(r'<a class="deck-tile".*?</a>', collection, re.S):
            name = html.unescape(re.search(r'data-card-name="([^"]+)"', anchor).group(1))
            number = int(re.search(r'<span>(?:LEGEND|MAIN) · B(\d+)</span>', anchor).group(1))
            cards.append(dict(name=name, deck=deck, qty=int(re.search(r'<b>×(\d+)</b>', anchor).group(1)),
                              isLegend='LEGEND ·' in anchor, betaUrl=urls[deck][number - 1],
                              betaStarterId=f'β{number:03}'))
    assert len(cards) == 40
    return cards


def verify(card):
    slug = urlsplit(card['betaUrl']).path.rsplit('/', 1)[1]
    raw, _ = fetch(API + slug)
    family = json.loads(raw)
    assert family['display_name'] == card['name'], (slug, family['display_name'])
    printings = family['printings']
    prefix = SET_CODES[card['deck']]
    def one(code):
        matches = [p for p in printings if p['set']['code'] == code and p.get('language', 'en') == 'en']
        assert len(matches) == 1, (slug, code, len(matches))
        return matches[0]
    retail = one(prefix + 'retailstarterdeck')
    beta = one(prefix + 'betastarterdeck')
    assert beta['collector_number'] == card['betaStarterId']
    assert card['betaUrl'].endswith('printing=' + beta['id'])
    if family['selected_printing_id'] != retail['id']:
        raw, _ = fetch(API + slug + '?printing=' + retail['id'])
        family = json.loads(raw)
    assert family['selected_printing_id'] == retail['id']
    assert family['set']['code'] == prefix + 'retailstarterdeck'
    assert family['print_number'] == retail['collector_number']
    image_url = retail['source_image_url']
    assert urlsplit(image_url).hostname == 'dstcynss47vun.cloudfront.net'
    assert not urlsplit(image_url).query, 'Do not save signed URLs'
    # The raw CloudFront origin requires a signature. The official stable image
    # endpoint handles that redirect without persisting expiring credentials.
    stable_image_url = API + slug + '/image?printing=' + retail['id']
    image, mime = fetch(stable_image_url)
    assert mime.startswith('image/') and image[:4] == b'RIFF' and image[8:12] == b'WEBP'
    number = retail['collector_number'].zfill(3)
    local = f"v3/retail-art/starter-{card['deck']}-{number}.webp"
    canonical = next((c for c in json.loads((ROOT / 'beta-cards.json').read_text())['cards']
                      if c['name'] == card['name']), None)
    assert card["isLegend"] == (family["card_type"] == "Legend")
    record = dict(id=number, officialCollectorNumber=retail['collector_number'], set='retail-starter', deck=card['deck'],
                qty=card['qty'], isLegend=card['isLegend'], name=card['name'],
                betaId=canonical['id'] if canonical else None, betaStarterId=card['betaStarterId'],
                retailPrintingId=retail['id'], betaPrintingId=beta['id'],
                officialUrl=f"https://cyberpunktcg.com/cards/{slug}?printing={retail['id']}",
                betaOfficialUrl=card['betaUrl'], officialApiUrl=API + slug + '?printing=' + retail['id'],
                retailRarity=retail['rarity'], betaStarterRarity=beta['rarity'],
                rarityDiffersFromBeta=retail['rarity'] != beta['rarity'],
                retailPrintedRulesEnglish=retail['printed_rules_text'],
                betaPrintedRulesEnglish=beta['printed_rules_text'],
                printedRulesDifferFromBeta=retail['printed_rules_text'] != beta['printed_rules_text'],
                officialRulesEnglish=retail['official_rules_text'] or family['official_rules_text_en'],
                type=family['card_type'], color=family['color'], tags=family['classifications'],
                retailCost=family['cost'], retailPower=family['power'], retailRam=family['ram'],
                retailImageUrl=local, retailRemoteImageUrl=stable_image_url, retailSourceImageUrl=image_url,
                imageStatus='self-hosted-retail', imageSource='Official Cyberpunk TCG / NetDeck',
                imageSha256=hashlib.sha256(image).hexdigest(),
                mappingStatus='official-starter-printing-verified',
                comparisonScope='Official per-printing English rules text and rarity; not a visual/OCR comparison of every printed face.')
    return record, image


def main():
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(verify, source_cards()))
    cards = [record for record, _ in results]
    cards.sort(key=lambda c: (c['deck'], c['id']))
    for deck in DECKS:
        subset = [c for c in cards if c['deck'] == deck]
        assert [c['id'] for c in subset] == [f'{i:03}' for i in range(1, 21)], (deck, [c['id'] for c in subset])
        assert sum(c['qty'] for c in subset if c['isLegend']) == 3
        assert sum(c['qty'] for c in subset if not c['isLegend']) == 40
    output = dict(schemaVersion=1, set='Welcome to Night City — Retail Starter Decks',
                  checkedAt=datetime.datetime.now(datetime.timezone.utc).isoformat(),
                  decklistSource='https://cyberpunktcg.com/blog/wnc-starter-decks',
                  decks={k: dict(name=v) for k, v in DECKS.items()}, cards=cards)
    with tempfile.TemporaryDirectory(prefix=".retail-starters-", dir=ROOT / "v3") as temp:
        stage = Path(temp)
        for record, image in results:
            (stage / Path(record["retailImageUrl"]).name).write_bytes(image)
        manifest = stage / "retail-starters.json"
        manifest.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n")
        for record in cards:
            (stage / Path(record["retailImageUrl"]).name).replace(ROOT / record["retailImageUrl"])
        manifest.replace(ROOT / "v3/retail-starters.json")
    print(json.dumps(dict(cards=len(cards), rarityDifferences=[c['deck'] + ':' + c['id'] for c in cards if c['rarityDiffersFromBeta']],
                         printedTextDifferences=[c['deck'] + ':' + c['id'] for c in cards if c['printedRulesDifferFromBeta']]), indent=2))


if __name__ == '__main__':
    main()
