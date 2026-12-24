// What each kind of business gets when site.json doesn't say: what its list is called, the buttons, the pages, the order of the home page, the pattern of its trade.
// The order is the average of the best real sites, see work/templates/study.md. A section with nothing to show drops out by itself.
export const LIST = { menu: 'Menu', prices: 'Prices', services: 'Services', classes: 'Classes' };
const food = ['list', 'photos', 'about', 'said', 'hours', 'faq', 'note'], chair = ['list', 'photos', 'people', 'about', 'said', 'hours', 'faq', 'note'], trade = ['list', 'beforeafter', 'photos', 'about', 'said', 'area', 'faq', 'note'], office = ['list', 'people', 'about', 'said', 'faq', 'hours', 'note'];
const K = {
  restaurant: { says: 'Restaurant, pizza, takeout', list: 'menu', first: 'order', second: 'menu', do: ['menu', 'directions', 'call'], motif: 'check', home: food },
  cafe: { says: 'Cafe, bakery', list: 'menu', first: 'order', second: 'menu', do: ['menu', 'directions', 'hours'], motif: 'beans', home: food },
  barber: { says: 'Barbershop', list: 'prices', first: 'book', second: 'call', do: ['prices', 'directions', 'hours'], motif: 'pole', home: chair },
  salon: { says: 'Hair salon, spa', list: 'prices', first: 'book', second: 'call', do: ['prices', 'photos', 'directions'], motif: 'waves', home: chair },
  nails: { says: 'Nail salon', list: 'prices', first: 'book', second: 'call', do: ['prices', 'photos', 'directions'], motif: 'drops', home: ['photos', 'list', 'about', 'said', 'hours', 'faq', 'note'] },
  garage: { says: 'Garage, car repair', list: 'services', first: 'call', second: 'book', do: ['services', 'directions', 'hours'], motif: 'tread', home: ['list', 'about', 'photos', 'said', 'hours', 'faq', 'note'] },
  body: { says: 'Body shop, detailing', list: 'services', first: 'quote', second: 'call', do: ['services', 'photos', 'directions'], motif: 'race', home: ['beforeafter', 'list', 'photos', 'about', 'said', 'hours', 'faq', 'note'] },
  builder: { says: 'Builder, remodeler, mason', list: 'services', first: 'quote', second: 'call', do: ['services', 'photos', 'area'], motif: 'bricks', home: ['photos', 'list', 'beforeafter', 'about', 'said', 'area', 'faq', 'note'] },
  plumber: { says: 'Plumber, heating', list: 'services', first: 'call', second: 'quote', do: ['services', 'area', 'text'], motif: 'pipes', home: trade },
  electrician: { says: 'Electrician', list: 'services', first: 'call', second: 'quote', do: ['services', 'area', 'text'], motif: 'bolts', home: trade },
  roofer: { says: 'Roofer, siding', list: 'services', first: 'quote', second: 'call', do: ['services', 'photos', 'area'], motif: 'shingles', home: trade },
  yard: { says: 'Landscaper, tree work', list: 'services', first: 'quote', second: 'call', do: ['services', 'photos', 'area'], motif: 'lawn', home: ['photos', 'list', 'beforeafter', 'about', 'said', 'area', 'faq', 'note'] },
  cleaner: { says: 'Cleaner', list: 'services', first: 'quote', second: 'call', do: ['services', 'area', 'text'], motif: 'tiles', home: ['list', 'beforeafter', 'about', 'said', 'area', 'faq', 'note'] },
  lawyer: { says: 'Law office', list: 'services', first: 'call', second: 'contact', do: ['services', 'people', 'directions'], motif: 'guilloche', home: office },
  accountant: { says: 'Accountant, taxes, insurance', list: 'services', first: 'call', second: 'book', do: ['services', 'docs', 'directions'], motif: 'ledger', home: office },
  dentist: { says: 'Dentist', list: 'services', first: 'book', second: 'call', do: ['services', 'docs', 'directions'], motif: 'arches', home: ['list', 'people', 'about', 'photos', 'said', 'hours', 'docs', 'faq', 'note'] },
  clinic: { says: 'Doctor, clinic, physical therapy', list: 'services', first: 'book', second: 'call', do: ['services', 'docs', 'directions'], motif: 'crosses', home: ['list', 'people', 'about', 'said', 'hours', 'docs', 'faq', 'note'] },
  gym: { says: 'Gym, martial arts', list: 'prices', first: 'book', second: 'classes', do: ['classes', 'prices', 'directions'], motif: 'knurl', home: ['classes', 'list', 'photos', 'people', 'about', 'said', 'hours', 'faq', 'note'] },
  dance: { says: 'Dance, music, art classes', list: 'prices', first: 'book', second: 'classes', do: ['classes', 'prices', 'directions'], motif: 'ribbon', home: ['classes', 'photos', 'list', 'people', 'about', 'said', 'hours', 'faq', 'note'] },
  realtor: { says: 'Real estate agent', list: 'services', first: 'call', second: 'homes', do: ['homes', 'text', 'about'], motif: 'gables', home: ['homes', 'about', 'list', 'said', 'area', 'faq', 'note'] },
  daycare: { says: 'Daycare, preschool', list: 'services', first: 'book', second: 'call', do: ['services', 'photos', 'directions'], motif: 'blocks', home: ['list', 'photos', 'about', 'people', 'said', 'hours', 'faq', 'note'] },
  pets: { says: 'Groomer, vet, pet care', list: 'prices', first: 'book', second: 'call', do: ['prices', 'photos', 'directions'], motif: 'paws', home: ['list', 'photos', 'about', 'people', 'said', 'hours', 'faq', 'note'] },
};
export default K;
// The usual pages, made from what the owner gave us
const pages = s => { const w = s.wants || {}, L = K[s.kind]?.list || 'services', P = []; const add = (ok, p) => ok && P.push(p);
  add(s.list?.length, { id: L, nav: LIST[L], head: [LIST[L]], parts: [['list', {}], ['note', {}]] }); add(s.classes?.length, { id: 'classes', nav: 'Classes', head: ['Classes'], parts: [['classes', {}], ['note', {}]] }); add(s.homes?.length, { id: 'homes', nav: 'Homes', head: ['Homes'], parts: [['homes', {}], ['note', {}]] });
  add((s.photos?.length > 3 || s.beforeAfter?.length) && w.gallery !== 0, { id: 'photos', nav: 'Photos', head: ['Photos'], parts: [['beforeafter', {}], ['photos', {}], ['note', {}]] }); add(s.order && !s.order.url && s.order.how == 'text' && w.order !== 0, { id: 'order', nav: 'Order', head: ['Order for pickup'], parts: [['order', {}]] });
  add(s.book && !s.book.url && w.book !== 0, { id: 'book', nav: 'Book', head: [s.actions?.book?.label || 'Book a time'], parts: [['book', {}], ['hours', {}]] }); add(s.quote && !s.quote.url && w.quote !== 0, { id: 'quote', nav: 'Quote', head: [s.actions?.quote?.label || 'Get a quote'], parts: [['quote', {}]] });
  add(s.about?.text?.length || s.people?.length, { id: 'about', nav: 'About', head: ['About us'], parts: [['about', {}], ['people', { head: ['The people'] }], ['said', { head: ['What people say'] }]] }); add(1, { id: 'contact', nav: 'Contact', head: [s.at ? 'Find us' : 'Get in touch'], parts: [['hours', {}], ['docs', { head: ['Forms'] }], ['area', { head: ['Where we work'] }], ['faq', { head: ['Good to know'] }]] }); return P; };
// Headlines for home sections that came without one
const HEAD = { photos: 'Our work', beforeafter: 'Before and after', about: 'About us', people: 'The people', said: 'What people say', hours: 'Hours and directions', faq: 'Good to know', area: 'Where we work', homes: 'Homes', docs: 'Forms', classes: 'This week' };
export const headOf = (n, s) => n == 'list' ? LIST[K[s.kind]?.list || 'services'] : HEAD[n];
export const kindOf = s => ({ says: '', list: 'services', first: 'call', second: 'directions', do: ['services', 'directions', 'hours'], motif: 'plain', home: ['list', 'photos', 'about', 'said', 'hours', 'faq', 'note'], pages, ...K[s.kind] });
