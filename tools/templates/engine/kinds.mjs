// What each kind of business gets when site.json doesn't say: words for its list, buttons, the pages and the order of the home page.
// Order of sections = the average of the best real sites, see work/templates/study.md. Sections with nothing to show drop out by themselves.
const std = ['do', 'list', 'photos', 'about', 'said', 'hours', 'faq', 'note'];
const K = {
  restaurant: { says: 'Restaurant, pizza, takeout', list: 'menu', first: 'order', second: 'menu', do: ['menu', 'directions', 'call'], motif: 'check', home: ['do', 'list', 'photos', 'about', 'said', 'hours', 'note'] },
  cafe: { says: 'Cafe, bakery', list: 'menu', first: 'order', second: 'menu', do: ['menu', 'directions', 'hours'], motif: 'beans', home: ['do', 'list', 'photos', 'about', 'said', 'hours'] },
  barber: { says: 'Barbershop', list: 'prices', first: 'book', second: 'call', do: ['prices', 'directions', 'hours'], motif: 'pole', home: ['list', 'photos', 'people', 'said', 'hours', 'faq'] },
};
export default K;
export const LIST = { menu: 'Menu', prices: 'Prices', services: 'Services' };
export const kindOf = s => ({ says: '', list: 'services', first: 'call', second: 'directions', do: ['services', 'directions', 'hours'], motif: 'plain', home: std, ...K[s.kind] });
