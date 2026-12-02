# Internet Archive (archive.org), and HathiTrust

## Internet Archive

**Checked 2 December 2026** with the advanced search API:

```
GET https://archive.org/advancedsearch.php?q=("georgia tech" OR "georgia institute of technology") AND mediatype:(image OR movies) AND licenseurl:*&fl[]=identifier&fl[]=title&fl[]=date&fl[]=licenseurl&rows=60&output=json
```

- 76 licensed items. The Georgia Tech ones are **Auburn University's** film of Auburn-Georgia
  Tech football (1951, 1953) and basketball (1970, 1972) and the Auburn band's halftime shows at
  Georgia Tech (1983, 1984, 1985, 1987) and "c1989 Wreck Tech Parade And Pep Rally": all
  **CC BY-NC-ND or BY-NC-SA** (NonCommercial / NoDerivatives): left out by the rule. Film, not
  stills, anyway.
- "Soundie - Rambling Wreck from Georgia Tech" (1940s, public domain mark): a musical short, not
  of Georgia Tech.
- `mediatype:image` "georgia tech": 360 items, almost all **sale listings** of tickets, media
  guides and programmes (seller photographs; no licence). Not usable (guidebook 4.9g says the same).
- Texts: scanned Blue Prints `blueprint1932geor`, `blueprint1967geor`, `blueprint1978geor`,
  `blueprint1982geor` and a 1944 Technique, without a licence; SMARTech's copies are the ones to use
  (the same rights rules apply: 1978 and 1982 are in copyright).

**Good for:** nothing new. **Gap it does not fill:** 1978-2026.

## HathiTrust

`catalog.hathitrust.org` is reachable, but its page images (`babel.hathitrust.org`) are behind a
Cloudflare challenge and not on the allowed hosts (CLAUDE.md). Its Blue Print and Technique
holdings duplicate SMARTech's; post-1977 volumes are "search only" there. Not used.
