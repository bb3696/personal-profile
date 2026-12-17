# Atlas sources and asset policy

## Editorial images

The photographs in `public/atlas/photos` illustrate the parks, **not Tony's personal travel photographs**. The manifest `src/atlas/data/atlasMedia.js` records the original asset URL, park/NPS source page, exact credit, sizes, and independent alt text for each image. No image is loaded at runtime from a third party.

Each selected source carries an unencumbered NPS credit in the official NPS Parks API photo metadata, except the Yosemite image, whose credit is taken from the caption on the official Tunnel View page. The NPS states that its own work is normally public domain unless otherwise noted ([NPS disclaimer](https://www.nps.gov/aboutus/disclaimer.htm)). We excluded photo-contest submissions, courtesy credits, artist-in-residence credits and assets with no NPS credit. Website assets were resized and encoded as WebP; no content was composited and no synthetic imagery is represented as photography. When a park has no curated editorial asset, its existing poster remains an **illustration** and must be identified as such.

| Park | Official image and attribution | NPS record |
| --- | --- | --- |
| Acadia | [1_Cadillac Summit](https://www.nps.gov/common/uploads/structured_data/5AAEED3A-FE4F-72BF-4C2F4D667A520762.jpg) · NPS Photo by Kelsey Graczyk · U.S. public domain | [NPS](https://www.nps.gov/acad/index.htm) |
| American Samoa | [Back side of Pola Island from Tuafanua Trail](https://www.nps.gov/common/uploads/structured_data/3C84F643-1DD8-B71B-0BC6F3EA2E1F58AB.jpg) · NPS Photo / Michael Larson · U.S. public domain | [NPS](https://www.nps.gov/npsa/index.htm) |
| Arches | [North Window](https://www.nps.gov/common/uploads/structured_data/CDBBADB9-96FA-A432-50C0801C838743F9.jpg) · NPS/Neal Herbert · U.S. public domain | [NPS](https://www.nps.gov/arch/index.htm) |
| Badlands | [Badlands Storm](https://www.nps.gov/common/uploads/structured_data/3C82EE63-1DD8-B71B-0BD6EE0FDCB5D402.jpg) · NPS Photo · U.S. public domain | [NPS](https://www.nps.gov/badl/index.htm) |
| Bryce Canyon | [Bryce Amphitheater from Inspiration Point](https://www.nps.gov/common/uploads/structured_data/61F08520-E14F-18F2-BF5F3D89482631BD.jpg) · NPS Photo / Peter Densmore · U.S. public domain | [NPS](https://www.nps.gov/brca/index.htm) |
| Carlsbad Caverns | [Hall of Giants](https://www.nps.gov/common/uploads/structured_data/29C3C977-AAE6-B7FD-3C107828D704A5CB.jpg) · NPS / Michael Larson · U.S. public domain | [NPS](https://www.nps.gov/cave/index.htm) |
| Chiricahua | [View from Massai Point](https://www.nps.gov/common/uploads/structured_data/391E0C41-F660-DF55-E2CD9A1ACFBC63C2.jpg) · NPS Photo · U.S. public domain | [NPS](https://www.nps.gov/chir/index.htm) |
| Congaree | [Floodplain Forest](https://www.nps.gov/common/uploads/structured_data/1E4A1941-EF4F-C617-E6E802845527D9B9.jpg) · NPS Photo · U.S. public domain | [NPS](https://www.nps.gov/cong/index.htm) |
| Crater Lake | [Wizard Island](https://www.nps.gov/common/uploads/structured_data/3C7B227E-1DD8-B71B-0BEECDD24771C381.jpg) · NPS Photo · U.S. public domain | [NPS](https://www.nps.gov/crla/index.htm) |
| Death Valley | [Mesquite Flat Sand Dunes](https://www.nps.gov/common/uploads/structured_data/65DDA8C1-A47E-F7C3-656E1533A0ECD4C0.jpg) · NPS · U.S. public domain | [NPS](https://www.nps.gov/deva/index.htm) |
| Grand Canyon | [Sunset from Mather Point](https://www.nps.gov/common/uploads/structured_data/6C7F2214-CE4D-E366-A283BE0F4E65F83B.jpg) · NPS/M. Quinn · U.S. public domain | [NPS](https://www.nps.gov/grca/index.htm) |
| Grand Teton | [The Teton Range](https://www.nps.gov/common/uploads/structured_data/769E01AF-98C8-ECA3-7799030A09A7F685.jpg) · NPS Photo/Tobiason · U.S. public domain | [NPS](https://www.nps.gov/grte/index.htm) |
| Great Smoky Mountains | [Fall Colors Near Newfound Gap](https://www.nps.gov/common/uploads/structured_data/3C80F1CC-1DD8-B71B-0B784AC1BCA74166.jpg) · NPS Photo · U.S. public domain | [NPS](https://www.nps.gov/grsm/index.htm) |
| Indiana Dunes | [Central Avenue Beach Indiana Dunes National Park](https://www.nps.gov/common/uploads/structured_data/9253EDFB-AAFD-E111-B985CD2747F5C48F.jpg) · NPS Photo · U.S. public domain | [NPS](https://www.nps.gov/indu/index.htm) |
| Joshua Tree | [Rocks and Joshua Trees](https://www.nps.gov/common/uploads/structured_data/94563175-E49B-7FC9-C054DDB9EB3B4217.jpg) · NPS Photo / Samantha Laarman · U.S. public domain | [NPS](https://www.nps.gov/jotr/index.htm) |
| Mount Rainier | [Mount Rainier from Aurora Lake](https://www.nps.gov/common/uploads/structured_data/1FD67031-C1A8-4462-6B815FF24500A576.jpeg) · NPS Photo · U.S. public domain | [NPS](https://www.nps.gov/mora/index.htm) |
| Olympic | [Olympic Forest](https://www.nps.gov/common/uploads/structured_data/3C7B1A8C-1DD8-B71B-0B15D930BD8214F5.jpg) · NPS Photo · U.S. public domain | [NPS](https://www.nps.gov/olym/index.htm) |
| White Sands | [Sunset](https://www.nps.gov/common/uploads/structured_data/7CA16410-A412-1F05-2D92EB04EEB27980.jpg) · NPS Photo · U.S. public domain | [NPS](https://www.nps.gov/whsa/index.htm) |
| Yellowstone | [Grand Prismatic Spring](https://www.nps.gov/common/uploads/structured_data/3C7D5920-1DD8-B71B-0B83F012ED802CEA.jpg) · NPS/Jim Peaco · U.S. public domain | [NPS](https://www.nps.gov/yell/index.htm) |
| Yosemite | [Tunnel View](https://www.nps.gov/common/uploads/cropped_image/primary/0CFC2E25-B7B1-A12D-8621A2F88303D8EF.jpg?width=1600&quality=90&mode=crop) · NPS Photo / C. Jacoby · U.S. public domain | [NPS](https://www.nps.gov/places/000/tunnel-view.htm) |
| Zion | [Kolob Canyons Scenic Drive](https://www.nps.gov/common/uploads/structured_data/06BF5AAF-C83A-7BBD-C5AD8452D6564FBD.jpg) · NPS Photo / Wil Marischen · U.S. public domain | [NPS](https://www.nps.gov/zion/index.htm) |

## Boundary files and park points

- US map: locally vendored [`us-atlas` 3.0.1, `states-10m.json`](https://cdn.jsdelivr.net/npm/us-atlas@3.0.1/states-10m.json), derived from the U.S. Census Bureau’s [2017 cartographic boundaries](https://www2.census.gov/geo/tiger/GENZ2017/shp/). These are simplified cartographic lines, not survey or navigation data. The [maintainer’s documentation](https://github.com/topojson/us-atlas) explains FIPS identifiers and the projection. See `public/atlas/us-atlas-LICENSE.txt` for the original redistribution notice.
- SHA-256 for the unmodified local topology: `d76b391ccfa8bff601d51e3e3da5d43a89fa46cd5caca72ce731b383be5596d0`.
- Park locations and state/territory coverage: [NPS Parks API](https://www.nps.gov/subjects/developer/api-documentation.htm), retrieved December 17, 2026. Points are NPS representative locations, not full park outlines or suggested driving destinations. Sequoia and Kings Canyon share the API’s joint SEKI record; they use distinct NPS landmark locations for [General Sherman Tree](https://www.nps.gov/planyourvisit/event-details.htm?id=F0DF50B4-AA5A-3567-A9023E6CF90E0DE7) and [General Grant Tree](https://www.nps.gov/planyourvisit/event-details.htm?id=FAAA4013-C6E7-FCCD-E2809E66B8B1606E).
- [NPS records Chiricahua as the 64th national park](https://www.nps.gov/chir/faqs.htm), redesignated September 30, 2026. It is added to the atlas catalog only; the original 32-park Tony preset and all existing storage keys stay unchanged. No date was added to a visit. The US states denominator remains 50; D.C. is retained as a distinct district, not counted as a state.
