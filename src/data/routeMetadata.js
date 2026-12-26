export const routes = Object.freeze({
  '/': {
    title: 'Tony Yang | Backend & Platform Engineering',
    description:
      'Tony Yang builds Java backends, secure APIs and reliable cloud platforms. Explore his engineering experience, personal projects and travel log.',
  },
  '/projects': {
    title: 'Selected Projects | Tony Yang',
    description:
      'Try Riverline Poker, Industrial Horizon Worlds and Gallery, then explore the source and tests for Tony Yang’s Spring Boot file upload API on AWS.',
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
  return routes[path.replace(/\/+$/, '') || '/'] || { title: 'Page not found | Tony Yang', description: 'Explore Tony Yang’s engineering experience, projects and travel log.' };
}
