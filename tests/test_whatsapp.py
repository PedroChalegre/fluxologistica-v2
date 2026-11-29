"""Verifica os links de mensagens do WhatsApp sem dependências externas."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
import unittest

ROOT = Path(__file__).resolve().parents[1]


class LinkParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            self.links.append(dict(attrs))


class WhatsAppLinksTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        parser = LinkParser()
        parser.feed((ROOT / "index.html").read_text(encoding="utf-8"))
        cls.links = parser.links

    def test_mensagens_especificas_para_cada_servico(self):
        services = {
            "servico-transporte-de-cargas": "transporte de cargas",
            "servico-entregas-expressas": "entregas expressas",
            "servico-logística-integrada": "logística integrada",
            "servico-distribuição-urbana": "distribuição urbana",
            "servico-armazenagem": "armazenagem",
            "servico-cargas-especiais": "cargas especiais",
        }
        messages = set()
        for track, name in services.items():
            with self.subTest(service=name):
                matches = [link for link in self.links if link.get("data-track") == track]
                self.assertEqual(len(matches), 1)
                link = matches[0]
                url = urlsplit(link["href"])
                self.assertEqual((url.scheme, url.netloc, url.path),
                                 ("https", "wa.me", "/5581983483187"))
                text = parse_qs(url.query, encoding="utf-8", errors="strict")["text"][0]
                self.assertIn(name, text.lower())
                self.assertIn("👋", text)
                self.assertIn("\n\n", text)
                self.assertIn("%F0%9F%91%8B", link["href"])
                self.assertEqual(link.get("target"), "_blank")
                self.assertIn("noopener", link.get("rel", "").split())
                messages.add(text)
        self.assertEqual(len(messages), len(services))

    def test_todos_os_links_diretos_tem_texto_utf8(self):
        links = [link for link in self.links if urlsplit(link.get("href", "")).netloc == "wa.me"]
        self.assertGreaterEqual(len(links), 11)
        for link in links:
            with self.subTest(link=link["href"]):
                parsed = urlsplit(link["href"])
                self.assertEqual(parsed.scheme, "https")
                self.assertEqual(parsed.path, "/5581983483187")
                text = parse_qs(parsed.query, encoding="utf-8", errors="strict").get("text", [])
                self.assertEqual(len(text), 1)
                self.assertIn("👋", text[0])
                self.assertNotIn("�", text[0])


if __name__ == "__main__":
    unittest.main()
