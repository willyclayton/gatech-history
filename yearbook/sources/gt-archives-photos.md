# Georgia Tech Archives photographs, on SMARTech

**What it is.** The Georgia Tech Archives' digitised photographs (`dc.type = "Still Image"`), in
SMARTech: the general photograph collection (VAC375: "Campus photos", "Aerial photos of campus",
"Commencement", buildings under construction), the DramaTech production photographs, the
Olympic Village slides and personal collections (e.g. VAM466, Jud Ready's 1996 Olympic
photographs, added February 2026), ROTC and Blue Print negatives.

**Size (checked 2 December 2026).** 14,466 still images in all. By `dc.date`: 162 dated 1880-1905,
2,787 dated 1906-1977, 2,202 dated 1978-2026 (many are undated).

## Good for

- 1885-1905: the oldest photographs of the Institute (the Shop and Academic Building of 1888,
  football on the Tech Flats c.1897, the 1904 team, Theodore Roosevelt's visit, 20 October 1905).
- 1906-1977: construction photographs with exact dates (Weber, 9 June 1967; Knight, 22 March 1967;
  the 1968 residence halls; the Houston Bookstore, 11 February 1971), aerials, commencements.
- 1978-2026: commencement 1984, the Olympic Village 1996, DramaTech productions 1990s-2000s:
  **but none of it is usable** (rights below).

## Rights (be precise)

| Items | What SMARTech says | Usable? |
|---|---|---|
| made 1905 or earlier, no photographer named | many: "This item is in the public domain." | **yes**: public domain (unpublished, author unknown, more than 120 years old; guidebook 6.23.4) |
| 1906-1977, unpublished prints | mostly no rights statement; some "Property of the Georgia Institute of Technology ... Permission to publish must be obtained from the Head of Archives" | no (unpublished works are not "published without notice"); only if the same photograph was printed without a notice, e.g. in a Blue Print or Alumnus of the right year (then cut it from that publication) |
| 1978-2026 | of the 2,202 dated items: 1,690 "Copyright of the Georgia Tech Archives. Rights transferred August 30, 2008 by ..." (DramaTech), 435 no statement, about 80 "Property of the Georgia Institute of Technology ... permission to publish must be obtained" | **no** |

Only 5 still images in all SMARTech have a Creative Commons `dc.rights.uri`, and they are
research figures (earthquake aftershock plots, a sonification paper), not photographs of Georgia
Tech. Nothing in the Archives' photographs after 1905 carries an open licence.

## How to query (worked)

```
GET https://repository.gatech.edu/server/api/discover/search/objects?query=dc.type:"Still Image" AND dc.date:[1880 TO 1905]&dsoType=ITEM&size=100&page=0
GET https://repository.gatech.edu/server/api/discover/search/objects?query=dc.type:"Still Image" AND dc.rights.uri:*creativecommons*&dsoType=ITEM
GET https://repository.gatech.edu/server/api/core/items/<uuid>        # metadata, rights fields
GET https://repository.gatech.edu/server/api/core/items/<uuid>/bundles?embed=bitstreams
```

Runbook: `python3 tools/gen_yearbook.py archive` (1888-1905).

## Examples

- "Individuals walking towards the Tech Flats for a football game", circa 1897: public domain.
- "President Theodore Roosevelt's visit to Georgia Tech", 1905 October 20: public domain.
- "Commencement" (VA1168, "Photo in 1984 Blue Print, pg. 111", `7cfd3b5f-7987-4246-b952-8258278090ff`): no statement, 1984: not usable.
- "Jud Ready inside the Olympic Village" (VAM466, 1996, `7133605b-7abc-4b38-985e-447c1caab625`): creator Jud Ready, no licence: not usable.
