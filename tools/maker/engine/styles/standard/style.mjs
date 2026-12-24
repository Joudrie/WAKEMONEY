// Flat blocks of the owner's color that fit together edge to edge, big plain type, thin lines. The lettering follows the kind of business.
const LAW = /law|attorney|legal|estate|realtor|insur|account|financ|architect|funeral/, HAIR = /hair|salon|beaut|nail|spa|skin|lash|brow/, OLD = /barber|cobbler|tailor|shoe|jewel|antique/, KIDS = /day ?care|child|kid|pet|groom|vet|animal|dance|music/, CARE = /doctor|dent|medic|clinic|health|therap|chiro|clean/, FOOD = /restaurant|food|pizza|bak|cafe|coffee|deli|cater/;
const is = (site, re) => re.test(`${site.kind || ''} ${site.type || ''}`.toLowerCase()), PICK = [
  [LAW, ['Gloock', 'Hanken Grotesk'], { '--w': 400, '--ls': '-.018em', '--lh': 1.02, '--rad': '2px' }],
  [OLD, ['Zilla Slab', 'Barlow'], { '--w': 600, '--ls': '-.03em', '--lh': .94, '--rad': '4px' }],
  [HAIR, ['Jost', 'Jost'], { '--w': 500, '--ls': '-.045em', '--lh': .96, '--rad': '99px' }],
  [KIDS, ['Bricolage Grotesque', 'Onest'], { '--w': 800, '--ls': '-.045em', '--lh': .94, '--rad': '16px' }],
  [CARE, ['Onest', 'Onest'], { '--w': 600, '--ls': '-.045em', '--lh': 1, '--rad': '10px' }],
  [FOOD, ['Bricolage Grotesque', 'Karla'], { '--w': 800, '--ls': '-.045em', '--lh': .92, '--rad': '8px' }],
  [/./, ['Archivo', 'Archivo'], { '--w': 800, '--st': '112%', '--ls': '-.04em', '--lh': .96, '--rad': '4px' }],
], of = site => PICK.find(([re]) => is(site, re)) || PICK.at(-1);
export default {
  says: 'Plain, sharp and practical. Blocks of your color, big clear type, everything where people look for it',
  fonts: site => of(site)[1], type: site => of(site)[2], colors: { main: '#123c8c', second: '#ffd23f' }, use: { list: 'board', photos: 'wall' },
};
