# Digital Library of Georgia (DLG), and the collections it aggregates

**What it is.** The state's aggregator (`dlg.usg.edu`; files at `dlg.galileo.usg.edu`). It indexes
the Atlanta History Center (`album.atlantahistorycenter.com`), Georgia State University
(`digitalcollections.library.gsu.edu`: the Atlanta Journal-Constitution photographs, Planning
Atlanta), Georgia government publications, and New Georgia Encyclopedia images.

## Good for

- **The System Summary** of the University System of Georgia, 1965-1987 (Georgia Government
  Publications): Georgia Tech photographs in a state publication marked **No Copyright - United
  States** (NoC-US). Already a stage (`gen_yearbook.py usg`). The one public-domain printed source
  that runs past 1977 (to 1987); only photographs whose caption names Georgia Tech.
- Atlanta History Center photographs before 1931 or marked NoC-US (used for buildings, 4.9g).

## Not usable (checked 2 December 2026)

| Collection | Years | Rights on DLG | Example |
|---|---|---|---|
| Kenneth Rogers Photograph Collection (AHC) | 1920s-1960s | InC (`rightsstatements.org/vocab/InC/1.0/`) | `geh_rogers_783`, "Georgia Institute of Technology, Homecoming Celebration", 1952 |
| Marion Johnson Photograph Collection (AHC) | 1932-1975 | InC | `geh_mjohnson_505`, Tech Tower |
| Cotten Alston Photographs (AHC) | 1972-1990s | InC | `geh_p17222coll2_770`, "a Georgia Tech sign commemorating the 1996 Olympics", 1996 |
| Atlanta Journal-Constitution Photographs (GSU) | to 1990s | InC-EDU (educational use only: not an open licence) | `gsu_ajc_5155`, Olympic weightlifter, 1996 |
| "Vanishing Georgia" | | NoC-CR (contractual restrictions) | |

So DLG has many Georgia Tech pictures for 1952-1996 (homecoming, the 1996 Olympics) but **none is
openly licensed**. Do not use them.

## How to query (worked)

```
GET https://dlg.usg.edu/records.json?q=georgia institute of technology photograph 1980&per_page=30
GET https://dlg.usg.edu/record/<id>.json          # data.attributes.dc_right_display has the rightsstatements.org link
# the System Summary volumes
GET https://dlg.usg.edu/records.json?q="System Summary"&f[collection_titles_sms][]=Georgia Government Publications&per_page=100
GET https://dlg.galileo.usg.edu/do:<id>           # the PDF
```

CONTENTdm full-text search at the AHC and GSU servers
(`/digital/bl/dmwebservices/index.php?q=dmQuery/all/CISOSEARCHALL^georgia tech^all^and/title!date!rights/date/40/1/0/0/0/0/json`)
answers, but returns newspaper and catalogue pages by full text (11,653 hits at GSU, 2,096 at
AHC): use DLG's search instead.
