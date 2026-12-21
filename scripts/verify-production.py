"""Read-only smoke checks for the deployed portfolio, using Python's standard library."""

import argparse
import json
import re
import sys
from html.parser import HTMLParser
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree


ORIGIN = "https://mubashirsikander.com"
PERSON = ORIGIN + "/#person"
PROJECTS = {
    "/projects/meteredo/": ("SoftwareApplication", "Meteredo", "creator"),
    "/projects/hairalize/": ("CreativeWork", "Hairalize", "contributor"),
    "/projects/ufs/": ("WebApplication", "UFS", "creator"),
}
UNLISTED = "/projects/shards-of-light/"
SITEMAP_NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
BOT = "OAI-SearchBot"
BOT_UA = (
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/131.0.0.0 Safari/537.36; compatible; OAI-SearchBot/1.4; "
    "+https://openai.com/searchbot"
)


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.canonicals = []
        self.robots = []
        self.graphs = []
        self.schema = None
        self.in_head = False
        self.feed(source)
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "head":
            self.in_head = True
        if tag == "link" and "canonical" in (attrs.get("rel") or "").lower().split():
            self.canonicals.append(attrs.get("href") if self.in_head else None)
        if tag == "meta" and (attrs.get("name") or "").lower() in {"robots", "googlebot", "bingbot"}:
            self.robots.append(attrs.get("content", ""))
        if tag == "script" and attrs.get("type") == "application/ld+json":
            self.schema = []

    def handle_data(self, data):
        if self.schema is not None:
            self.schema.append(data)

    def handle_endtag(self, tag):
        if tag == "head":
            self.in_head = False
        if tag == "script" and self.schema is not None:
            self.graphs.append(json.loads("".join(self.schema)))
            self.schema = None


def check(condition, message):
    if not condition:
        raise ValueError(message)


def fetch(url, agent="PortfolioProductionCheck/1.0"):
    request = Request(url, headers={"User-Agent": agent, "Cache-Control": "no-cache"})
    opener = build_opener(NoRedirect())
    try:
        response = opener.open(request, timeout=12)
    except HTTPError as error:
        response = error
    with response:
        return response.code, response.headers, response.read()


def body(url, mime, agent="PortfolioProductionCheck/1.0"):
    code, headers, content = fetch(url, agent)
    check(code == 200, f"{url} returned HTTP {code}, expected 200")
    check(headers.get_content_type() in mime, f"{url} sent unexpected Content-Type")
    return headers, content


def read_page(base, path, agent="PortfolioProductionCheck/1.0"):
    headers, content = body(base + path, {"text/html"}, agent)
    page = Page(content.decode("utf-8"))
    page.robots.extend(headers.get_all("X-Robots-Tag", []))
    return page


def is_noindex(page):
    return any(re.search(r"\b(?:noindex|none)\b", directive, re.I) for directive in page.robots)


def graph(page):
    check(len(page.graphs) == 1, "Expected exactly one JSON-LD block")
    schema = page.graphs[0]
    check(schema.get("@context") == "https://schema.org", "Missing Schema.org context")
    nodes = schema.get("@graph", [schema])
    by_id = {item.get("@id"): item for item in nodes}
    check(None not in by_id and len(by_id) == len(nodes), "Missing or duplicate schema IDs")
    return by_id


def sitemap(base):
    _, content = body(base + "/sitemap.xml", {"application/xml", "text/xml"})
    root = ElementTree.fromstring(content)
    check(root.tag == SITEMAP_NS + "urlset", "Unexpected sitemap root or namespace")
    urls = []
    for entry in root:
        loc = entry.findall(SITEMAP_NS + "loc")
        check(entry.tag == SITEMAP_NS + "url" and len(loc) == 1 and loc[0].text, "Malformed sitemap entry")
        url = loc[0].text
        parsed = urlsplit(url)
        check(url.startswith(ORIGIN + "/") and parsed.path and not parsed.query and not parsed.fragment,
              f"Noncanonical sitemap URL {url}")
        urls.append(url)
    check(len(set(urls)) == len(urls), "Sitemap contains duplicate URLs")
    paths = [urlsplit(url).path for url in urls]
    check({"/", *PROJECTS}.issubset(paths) and UNLISTED not in paths, "Incorrect sitemap page inventory")
    return paths


def robots(base):
    _, content = body(base + "/robots.txt", {"text/plain"})
    lines = content.decode("utf-8-sig").splitlines()
    agents = set()
    for line in lines:
        directive = line.split("#", 1)[0].strip()
        if not directive:
            continue
        key, separator, value = directive.partition(":")
        check(separator and key.strip() and (value.strip() or key.lower() in {"allow", "disallow"}),
              f"Malformed robots directive {directive!r}")
        if key.strip().lower() == "user-agent":
            agents.add(value.strip().lower())
    parser = RobotFileParser()
    parser.parse(lines)
    check(ORIGIN + "/sitemap.xml" in (parser.site_maps() or []), "Missing production Sitemap directive")
    return parser, agents


def inspect_page(base, path):
    page = read_page(base, path)
    url = ORIGIN + path
    check(page.canonicals == [url], f"Expected one head canonical for {url}; got {page.canonicals}")
    check(not is_noindex(page), f"{path} is noindex")
    if path == "/":
        nodes = graph(page)
        identity = nodes.get(PERSON, {})
        profile = nodes.get(url + "#profilepage", {})
        check(profile.get("@type") == "ProfilePage" and profile.get("mainEntity") == {"@id": PERSON},
              "ProfilePage mainEntity does not resolve to the Person ID")
        check(identity.get("@type") == "Person" and identity.get("name") == "Hafiz Mubashir Sikander"
              and identity.get("url") == url, "Unexpected Person identity")
        check({"Flutter Developer", "Software Engineer"}.issubset(identity.get("jobTitle", [])),
              "Missing verified job titles")
        check(identity.get("worksFor", {}).get("name") == "VirtueNetz"
              and "Khwaja Fareed University" in identity.get("alumniOf", {}).get("name", ""),
              "Missing employer or education")
        check(set(identity.get("sameAs", [])) == {
            "https://linkedin.com/in/hafiz-mubashir-sikander",
            "https://github.com/hafiz-mubashir-sikander",
            "https://www.fiverr.com/hf_mubashir/develop-a-full-stack-mobile-app-for-android-and-ios",
        }, "Unexpected Person sameAs links")
        check(sum(node.get("@type") == "Person" for node in nodes.values()) == 1,
              "Expected exactly one Person entity")
    if path in PROJECTS:
        nodes = graph(page)
        kind, name, relationship = PROJECTS[path]
        project_id = url + "#project"
        project = nodes.get(project_id, {})
        check(project.get("@type") == kind and project.get("name") == name, "Missing or incorrect project entity")
        check(project.get(relationship) == {"@id": PERSON}, "Project does not reference the Person ID")
        check(nodes.get(url + "#webpage", {}).get("mainEntity") == {"@id": project_id},
              "Case study mainEntity does not reference the project")
        check(not any(node.get("@type") == "Person" for node in nodes.values()), "Duplicate Person entity")
        if name == "Meteredo":
            check(project.get("url") == "https://meteredo-app.web.app/"
                  and project.get("operatingSystem") == "Android", "Incorrect Meteredo product metadata")


def redirect(alias, path):
    code, headers, _ = fetch(alias + path)
    expected = ORIGIN + path
    locations = headers.get_all("Location", [])
    check(code == 301 and locations == [expected], f"HTTP {code}, Location {locations}; expected 301 to {expected}")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--local", metavar="URL", help="Check a loopback build and skip production redirect probes")
    args = cli.parse_args()
    base = args.local.rstrip("/") if args.local else ORIGIN
    if args.local and not re.fullmatch(r"http://(?:localhost|127\.0\.0\.1)(?::\d+)?", base):
        cli.error("--local requires an HTTP loopback origin")
    failures = []

    def run(label, action, *values):
        try:
            result = action(*values)
        except (ValueError, TypeError, AttributeError, URLError, OSError, ElementTree.ParseError) as error:
            failures.append(label)
            print(f"FAIL {label}: {error}", file=sys.stderr)
            return None
        print(f"PASS {label}", flush=True)
        return result

    paths = run("sitemap.xml", sitemap, base)
    policy, agents = run("robots.txt syntax and Sitemap directive", robots, base) or (None, set())
    run(f"explicit {BOT} group", lambda: check(BOT.lower() in agents, f"Missing explicit {BOT} group"))
    pages = dict.fromkeys(["/", *PROJECTS, *(paths or [])])
    for path in pages:
        run(f"HTTP status, canonical and applicable JSON-LD for {path}", inspect_page, base, path)
    run("unlisted case study responds 200 with noindex",
        lambda: check(is_noindex(read_page(base, UNLISTED)), "Missing noindex"))
    run("missing URL returns HTTP 404",
        lambda: check(fetch(base + "/__portfolio_seo_missing__")[0] == 404, "Expected HTTP 404"))

    def crawler(path, mime):
        check(policy is not None and policy.can_fetch(BOT, ORIGIN + path), "robots.txt did not allow the probe URL")
        if "text/html" in mime:
            page = read_page(base, path, BOT_UA)
            check(page.canonicals == [ORIGIN + path] and not is_noindex(page),
                  "Bot probe did not receive the expected indexable page")
        else:
            body(base + path, mime, BOT_UA)

    for path in pages:
        run(f"{BOT} user-agent probe for {path}", crawler, path, {"text/html"})
    run(f"{BOT} user-agent probe for the stylesheet", crawler, "/css/styles.css", {"text/css"})
    run(f"{BOT} user-agent probe for the homepage script", crawler, "/js/main.js",
        {"text/javascript", "application/javascript", "application/x-javascript"})
    if not args.local:
        for alias in ("http://mubashirsikander.com", "https://www.mubashirsikander.com",
                      "http://www.mubashirsikander.com"):
            for path in ("/", "/projects/meteredo/?seo_probe=one%20two&keep=1"):
                run(f"301 for {alias + path}", redirect, alias, path)
    print("Crawler probes use a public user-agent string. Check Cloudflare logs for verified crawler IP access.")
    return int(bool(failures))


if __name__ == "__main__":
    sys.exit(main())
