export const routes = Object.freeze({
  '/': {
    title: 'Tony Yang | Full Stack Engineer',
    description:
      'Personal website of Tony Yang, a Full Stack Engineer focused on Java, Spring Boot, and React, featuring selected projects and a travel log of national parks and U.S. states visited.',
  },
  '/projects': {
    title: 'Projects & Travel Volumes | Tony Yang',
    description:
      'Two interactive field atlases by Tony Yang: a national park journal and a cartographic record of the United States.',
  },
  '/parks': {
    title: 'National Parks · Field Notes | Tony Yang',
    description:
      'Explore the national parks by map, territory and region. Browse Tony Yang’s travel passport, illustrated with credited National Park Service photography.',
  },
  '/usmap': {
    title: 'Fifty States · Cartographic Plates | Tony Yang',
    description:
      'Read Tony Yang’s U.S. travel log through an interactive map of all fifty states and Washington, D.C., with regional counts and a place index.',
  },
});
export function routeMeta(path) {
  return routes[path.replace(/\/+$/, '') || '/'] || routes['/'];
}
