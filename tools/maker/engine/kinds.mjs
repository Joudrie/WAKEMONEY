// What a finished website needs for each kind of business: buttons, sections, pages, questions, sensible guesses and what the law wants.
// Used by the build (plan), the question sheet (kindOf, wants) and by any Claude filling in site.json.
//   says    the plain name          pick   the name on a list to choose from     ld   schema.org type     listName   what the price list is called
//   top     a headline for the front page when the owner has none. {town} is filled in by plan()
//   first, second   the two main buttons      do   the other quick ones, most needed first      actions   this trade's words for them
//   wants   what to ask the owner, in order: { id, ask, on }. on = starts at yes. The ids go in site.json "wants"
//   home    the sections of the front page, most needed first          pages   the other pages, as in SITE.md
//   fill    what the quote and booking sections ask, when site.json has nothing
//   guess   { type: { group: [services] } } for "idk whatever you think". Only things nearly every such shop does. guesses() turns it into a list
//   ask     worth going back to the owner for, most important first    never   what we may not say for this trade
//   must    the law. rule = read at the source. ask = couldn't be checked, so it's a question and never a fact
//             web: 1 = the rule itself names websites or electronic ads      show = the words for the license line      need = 'license' | 'people' | 'docs': not finished without it
//             for = only these types ('' = no type known)      not = every type but these
//   types   the smaller kinds inside this one. Only what's different. on = flips a yes or no, add = one more question, like = starts from another type

const READ = '2026-12-24', GL = 'https://malegislature.gov/Laws/GeneralLaws/PartI/', CMR = n => `https://www.sec.state.ma.us/reg_pub/pdf/${n}.pdf`;
const must = (rule, law, url, more) => ({ rule, law, url, read: READ, sure: 'yes', ...more }), open = (ask, why, more) => ({ ask, why, sure: 'no', ...more });

// ---------- the law, used by more than one kind ----------
const HIC = must('Every ad for home improvement work has to show the contractor’s registration number.', 'M.G.L. c. 142A, s. 17(8) and 201 CMR 18.02', GL + 'TitleXX/Chapter142A/Section17', { show: 'Home Improvement Contractor registration number', need: 'license' });
const HICFREE = must('Contractors who only do landscaping, inside painting, floors and tile, fences, free-standing walls, ground-level patios, driveways, awnings or above-ground pools don’t need that registration.', 'M.G.L. c. 142A, s. 14', GL + 'TitleXX/Chapter142A/Section14');
const CAMP = must('If they run a camp for kids, anything that promotes it has to say: “This camp must comply with regulations of the Massachusetts Department of Public Health and be licensed by the local board of health.”', '105 CMR 430.190(C)', CMR('100/105430'), { sure: 'mostly', why: 'The rule says promotional literature or brochures. It doesn’t name websites.' });
const RENEW = must('A free trial, or a plan that renews by itself, has to say up front what they’ll be charged, when, and how to cancel.', '940 CMR 38.05', CMR('900/940038'));
const NOTICE = must('An office that has to follow the federal health privacy law (HIPAA) has to post its privacy notice on its website, easy to find.', '45 CFR 164.520(c)(3)(i)', 'https://www.law.cornell.edu/cfr/text/45/164.520', { web: 1, need: 'docs', show: 'Notice of Privacy Practices' });
const PATIENT = must('Nothing about a patient, photos and reviews too, goes in advertising unless that patient signed an authorization.', '45 CFR 164.508(a)(3)', 'https://www.law.cornell.edu/cfr/text/45/164.508');
// true for everybody who shows a price
export const EVERYONE = [must('A price you show has to be the whole price, with every fee they can’t skip already in it. Tax and shipping can be separate.', '940 CMR 38.04', CMR('900/940038'), { why: 'In force since September 2, 2025.' })];
// may not be said on any site unless the owner said it
export const NEVER = ['best, number one, top rated, most trusted', 'years in business, family owned, locally owned', 'licensed, insured, certified', 'free estimates, same day, 24 hours, guaranteed', 'a review, a name or a number the owner didn’t give us'];
// the state's own words for menus
const ALLERGY = 'Before placing your order, please inform your server if a person in your party has a food allergy.';

const YES = { said: 'Do you have reviews you’d like on there? You pick which ones.', about: 'Do you want a page about you and the business?', moving: 'Want one thing on the front page that moves? It costs extra.', gallery: 'Do you have good photos we can use?', area: 'Should it list the towns you go to?', faq: 'Are there questions people always ask you?', prices: 'Should your prices be on there?', people: 'Do you want your people on there, with a name and a photo?', text: 'Can customers text you?', order: 'Do you want people to order online?', book: 'Do you want people to pick a time online?', quote: 'Do you want people to ask for a price from the site, with photos?' };
const GOOD = { head: ['Good to know'] }, SAID = { head: ['What people say'], tone: 'tint' }, FIND = { head: ['Where we are'] }, HOURS = { head: ['When we’re open'] };

const K = {
  builder: {
    says: 'Builder or remodeler', pick: 'Builder, remodeler, painter, mason', ld: 'GeneralContractor', listName: 'Services', top: ['Building and remodeling', 'in {town}'],
    first: 'quote', second: 'call', do: ['photos', 'services', 'area', 'text'],
    actions: { quote: { label: 'Tell us about the job', short: 'Quote' }, photos: { label: 'Our work', short: 'Our work' }, area: { label: 'Where we work', short: 'Towns' }, services: { label: 'What we do', short: 'Services' }, text: { label: 'Text us a photo', short: 'Text' } },
    wants: [['gallery', 'Do you have photos of jobs you’ve finished?', 1], ['quote', 'Do you want people to send you the job, with photos, from the site?', 1], ['beforeafter', 'Any before and after pictures?', 1], ['area', 0, 1], ['said', 0, 1], ['about', 0, 1], ['book', 'Do you want people to pick a day for you to come take a look?', 0], ['prices', 'Do you want to show any prices, even a “starting at”?', 0], ['moving', 0, 0]],
    home: [['photos', { head: ['Jobs we’ve done'], max: 6 }], ['list', { head: ['What we do'], max: 8, tone: 'tint' }], ['beforeafter', { head: ['Before and after'] }], ['area', { head: ['Where we work'] }], ['said', SAID], ['quote', { head: ['Tell us about the job'], say: 'A few words and a photo or two is plenty.', tone: 'main' }]],
    pages: [
      { id: 'photos', nav: 'Our work', head: ['Jobs we’ve done'], parts: [['photos', {}], ['beforeafter', { head: ['Before and after'], tone: 'tint' }], ['note', { say: 'Have a job like one of these?', act: 'quote', tone: 'main' }]] },
      { id: 'services', nav: 'Services', head: ['What we do'], say: 'Not sure if we do it? Call and ask.', parts: [['list', {}], ['faq', { ...GOOD, tone: 'tint' }], ['area', { head: ['Where we work'] }]] },
      { id: 'about', nav: 'About', head: ['Who does the work'], parts: [['about', {}], ['people', { head: ['The crew'], tone: 'tint' }], ['said', { head: ['What people say'] }]] },
      { id: 'contact', nav: 'Contact', head: ['Tell us about the job'], say: 'The town, the job and when you’d like it done.', parts: [['quote', {}], ['hours', { head: ['When to call'], tone: 'tint' }], ['find', FIND]] }],
    fill: { quote: { ask: ['What do you want done?', 'What town are you in?', 'When would you like it done?'], photos: 1 }, book: { what: ['Come take a look', 'Call me first'], lead: 2 } },
    guess: {
      remodeler: { Inside: ['Kitchens', 'Bathrooms', 'Basements', 'Floors and tile'], 'Outside and bigger': ['Additions', 'Decks and porches', 'Windows and doors'] },
      mason: { 'Brick and stone': ['Brick repair', 'Chimney repair', 'Stone walls'], 'Steps and ground': ['Steps', 'Walkways', 'Patios'] },
      carpenter: { Carpentry: ['Decks and porches', 'Trim', 'Doors and windows', 'Stairs and railings', 'Framing', 'Shelves and built-ins'] },
      painter: { Inside: ['Walls and ceilings', 'Trim and doors'], Outside: ['Siding', 'Trim', 'Decks'] },
      floors: { Floors: ['Hardwood', 'Sanding and refinishing', 'Vinyl and laminate'], Tile: ['Bathroom tile', 'Kitchen tile'] },
      fence: { Fences: ['Wood fences', 'Vinyl fences', 'Chain link', 'Gates', 'Fence repair'] },
      siding: { Outside: ['Siding', 'Windows', 'Doors', 'Trim'] },
      handyman: { 'Around the house': ['Small repairs', 'Doors and locks', 'Drywall patches', 'Shelves and TVs hung up', 'Small paint jobs'] } },
    ask: ['What’s your Home Improvement Contractor registration number? It has to be on the site.', 'Can you send photos of 5 to 10 finished jobs?', 'What jobs do you want more of, and which ones don’t you take?', 'Which towns do you go to?', 'Do you charge to come out and give a price?', 'Is it OK to use your customers’ first names and towns with their reviews?'],
    never: ['a registration or license number we didn’t see', 'how long a job takes or what it costs, unless they gave it', 'lead safe, green or energy certified', 'someone’s street address under a photo of their house'],
    must: [HIC, HICFREE, open('Do you work on houses built before 1978, and are you licensed for lead-safe work?', 'Work on old houses can need its own state license. No rule was found that puts that number in ads.')],
    types: {
      remodeler: {},
      mason: { says: 'Mason', top: ['Brick, stone and concrete', 'in {town}'], fill: { quote: { ask: ['What’s cracked, loose or needs building?', 'About how big is it?', 'What town are you in?'], photos: 1 } } },
      carpenter: { says: 'Carpenter', top: ['Carpentry', 'in {town}'] },
      painter: { says: 'Painter', ld: 'HousePainter', top: ['House painting', 'in {town}'], fill: { quote: { ask: ['Inside, outside or both?', 'How many rooms, or how big is the house?', 'What town are you in?'], photos: 1 } }, ask: ['Do you paint outside too? If so we need your Home Improvement Contractor registration number.'] },
      floors: { says: 'Floors and tile', top: ['Floors and tile', 'in {town}'], fill: { quote: { ask: ['Which rooms?', 'What’s there now, and what do you want?', 'What town are you in?'], photos: 1 } } },
      fence: { says: 'Fence company', top: ['Fences and gates', 'in {town}'], fill: { quote: { ask: ['About how many feet?', 'How tall, and what kind?', 'What town are you in?'], photos: 1 } } },
      siding: { says: 'Siding and windows', top: ['Siding and windows', 'in {town}'] },
      handyman: { says: 'Handyman', ld: 'HomeAndConstructionBusiness', top: ['Small jobs and repairs', 'in {town}'], second: 'text' } } },

  garage: {
    says: 'Garage', pick: 'Garage, body shop, towing', ld: 'AutoRepair', listName: 'Services', top: ['Car repair', 'in {town}'],
    first: 'book', second: 'call', do: ['quote', 'services', 'directions', 'hours', 'text'],
    actions: { book: { label: 'Book a repair', short: 'Book' }, quote: { label: 'Ask for a price', short: 'Price' }, services: { label: 'What we fix', short: 'Services' }, directions: { label: 'Bring it in', short: 'Find us' } },
    wants: [['book', 'Do you want people to ask for a day to bring it in?', 1], ['quote', 'Do you want people to describe the problem and ask for a price?', 1], ['prices', 'Do you want any prices on there, like an oil change?', 0], ['text', 0, 0], ['gallery', 'Do you have photos of the shop and your work?', 1], ['said', 0, 1], ['people', 0, 0], ['about', 0, 1], ['moving', 0, 0]],
    home: [['do', {}], ['hours', { ...HOURS, tone: 'tint' }], ['list', { head: ['What we fix'], max: 8 }], ['photos', { head: ['In the shop'], max: 6 }], ['said', SAID], ['quote', { head: ['What’s it doing?'], say: 'Tell us the car and the trouble.' }], ['find', { ...FIND, tone: 'ink' }]],
    pages: [
      { id: 'services', nav: 'Services', head: ['What we fix'], say: 'Don’t see it? Call and ask.', parts: [['list', {}], ['faq', { ...GOOD, tone: 'tint' }], ['note', { say: 'Hear a noise you don’t like?', act: 'call', tone: 'main' }]] },
      { id: 'book', nav: 'Book', head: ['Bring it in'], say: 'Pick a day and tell us what it needs.', parts: [['book', {}], ['hours', { head: ['When you can drop it off'], tone: 'tint' }]] },
      { id: 'about', nav: 'The shop', head: ['Who’s under the hood'], parts: [['about', {}], ['people', { head: ['Who works here'], tone: 'tint' }], ['photos', { head: ['In the shop'] }]] },
      { id: 'contact', nav: 'Contact', head: ['Find the shop'], parts: [['find', {}], ['hours', { ...HOURS, tone: 'tint' }], ['quote', { head: ['Ask for a price'] }]] }],
    fill: { book: { what: ['Oil change', 'Brakes', 'Something’s wrong, not sure what', 'Something else'], lead: 1 }, quote: { ask: ['Year, make and model?', 'What’s it doing?'], photos: 1 } },
    guess: {
      repair: { 'Keep it running': ['Oil change', 'Brakes', 'Battery', 'Tires', 'Belts and hoses'], 'Find the trouble': ['Check engine light', 'Steering and suspension', 'Exhaust', 'Heat and A/C', 'Starting and charging'] },
      body: { 'After a crash': ['Collision repair', 'Dents', 'Bumpers', 'Scratches'], Finish: ['Paint', 'Color matching'] },
      tires: { Tires: ['New tires', 'Flat repair', 'Mounting and balancing', 'Rotation', 'Winter tire changeover'] },
      towing: { 'On the road': ['Towing', 'Jump start', 'Flat tire', 'Locked out', 'Out of gas'] },
      detail: { Outside: ['Hand wash', 'Wax'], Inside: ['Vacuum', 'Seats and carpets', 'Windows'] },
      glass: { Glass: ['Windshield replacement', 'Chip repair', 'Side and back windows'] },
      stereo: { Installs: ['Car stereos', 'Speakers', 'Remote start', 'Backup cameras'] } },
    ask: ['Do you fix crash damage or car glass? Then we need your registration number (RS or RG). It has to be on the site.', 'Do you do state inspections? What hours, and when’s the last car?', 'What do you work on, and what don’t you take?', 'Can people drop the car off before you open? Where does the key go?', 'Which prices are fixed, and do they include parts and labor?', 'Who watches the phone for messages from the site?'],
    never: ['we’ll cover, waive or save your deductible', 'a gift, a discount or cash for using insurance here', 'a price for a repair unless it’s the whole price, parts and labor', '“tune-up” without listing what’s done', 'approved by an insurance company or a car maker, unless they have it on paper', 'dealer quality, factory trained'],
    must: [
      must('Any ad for fixing crash damage or car glass has to show the shop’s state registration number.', 'M.G.L. c. 100A, s. 8(a)', GL + 'TitleXV/Chapter100A/Section8', { for: ['body', 'glass'], show: 'Massachusetts registration RS or RG number', need: 'license' }),
      must('A shop can’t skip any of an insurance deductible, or give a gift, rebate or prize to get an insurance job.', 'M.G.L. c. 100A, s. 8(b)', GL + 'TitleXV/Chapter100A/Section8', { for: ['body', 'glass'] }),
      must('A price for a repair has to be the whole charge, all parts and labor. An ad for a “tune-up” has to list the work.', '940 CMR 5.02(14) and (15)', CMR('900/940005')),
      must('A shop that only does regular mechanical work isn’t licensed by any state agency.', 'State consumer guide to auto repair', 'https://www.mass.gov/info-details/massachusetts-consumer-guide-mechanics-of-auto-repair', { sure: 'mostly', for: ['repair', 'tires', 'stereo', ''], why: 'mass.gov blocks this computer, so this was read through a search. The law itself only says “damaged” cars.' }),
      open('Do you tow for the police or from private lots, and do you have a state tow certificate number?', 'No rule was found about tow ads.', { for: ['towing'] })],
    types: {
      repair: {},
      body: { says: 'Body shop', ld: 'AutoBodyShop', top: ['Dents, scratches and crashes', 'fixed in {town}'], first: 'quote', do: ['photos', 'services', 'directions', 'hours', 'text'], on: { book: 0 }, add: [['beforeafter', 'Any before and after pictures?', 1]],
        actions: { quote: { label: 'Send photos of the damage', short: 'Estimate' }, photos: { label: 'Before and after', short: 'Our work' } },
        home: [['do', {}], ['beforeafter', { head: ['Before and after'] }], ['quote', { head: ['Send us the damage'], say: 'Two or three photos and the car is enough to start.', tone: 'tint' }], ['list', { head: ['What we fix'] }], ['said', SAID], ['hours', HOURS], ['find', { ...FIND, tone: 'ink' }]],
        pages: [
          { id: 'photos', nav: 'Our work', head: ['Before and after'], parts: [['beforeafter', {}], ['photos', { head: ['More of our work'], tone: 'tint' }]] },
          { id: 'quote', nav: 'Estimate', head: ['Send us the damage'], say: 'One photo from far back, one up close.', parts: [['quote', {}], ['faq', { head: ['About insurance and estimates'], tone: 'tint' }]] },
          { id: 'services', nav: 'Services', head: ['What we fix'], parts: [['list', {}], ['note', { say: 'Can’t drive it? Call us first.', act: 'call', tone: 'main' }]] },
          { id: 'contact', nav: 'Contact', head: ['Find the shop'], parts: [['find', {}], ['hours', { ...HOURS, tone: 'tint' }], ['about', { head: ['Who we are'] }]] }],
        fill: { quote: { ask: ['Year, make and model?', 'What happened?', 'Is it going through insurance?'], photos: 1 } }, ask: ['What’s your RS number? The law wants it in every ad.'] },
      tires: { says: 'Tire shop', ld: 'TireShop', top: ['Tires', 'in {town}'], fill: { quote: { ask: ['Year, make and model?', 'What size is on the side of the tire?'], photos: 1 } } },
      towing: { says: 'Towing', ld: 'AutomotiveBusiness', top: ['Need a tow?', 'Call us in {town}'], first: 'call', second: 'text', do: ['area', 'services', 'faq', 'directions'], on: { book: 0, quote: 0, text: 1 }, add: [['emergency', 'Does a person answer all night?', 1], ['area', 0, 1], ['faq', 'Do people call to get a towed car back? What do they need to know?', 1]], actions: { services: { label: 'What we tow', short: 'Services' }, faq: { label: 'Got towed?', short: 'Got towed?' }, area: { label: 'Where we go', short: 'Towns' } },
        home: [['do', {}], ['list', { head: ['What we do'], max: 6 }], ['area', { head: ['Where we go'], tone: 'tint' }], ['photos', { head: ['Our trucks'], max: 4 }], ['faq', { head: ['Got towed?'], tone: 'tint' }], ['hours', { head: ['When we answer'] }], ['find', { head: ['Where your car is'], tone: 'ink' }]],
        pages: [
          { id: 'services', nav: 'Services', head: ['What we tow'], parts: [['list', {}], ['area', { head: ['Where we go'], tone: 'tint' }]] },
          { id: 'faq', nav: 'Got towed?', head: ['Got towed?'], say: 'What to bring, what it costs and when you can pick it up.', parts: [['faq', {}], ['hours', { head: ['When you can pick it up'], tone: 'tint' }], ['find', { head: ['Where your car is'] }]] },
          { id: 'contact', nav: 'Contact', head: ['Call for a truck'], parts: [['note', { say: 'Tell us where you are and what you drive.', act: 'call' }], ['find', { ...FIND, tone: 'tint' }]] }], ask: ['Do you answer all night? What number, and what hours is a person there?'] },
      detail: { says: 'Car detailing', ld: 'AutoWash', listName: 'Packages', top: ['Cars cleaned', 'inside and out'], on: { prices: 1, quote: 0 }, actions: { book: { label: 'Book a detail', short: 'Book' }, services: { label: 'Packages', short: 'Packages' } }, fill: { book: { what: ['Outside', 'Inside', 'Both'], lead: 1 } } },
      glass: { says: 'Auto glass', top: ['Windshields and car glass', 'in {town}'], first: 'quote', fill: { quote: { ask: ['Year, make and model?', 'Which window, and how big is the crack?'], photos: 1 } } },
      stereo: { says: 'Car stereos and remote start', ld: 'AutomotiveBusiness', top: ['Car stereos and remote start', 'in {town}'], first: 'quote', actions: { services: { label: 'What we install', short: 'Installs' } }, fill: { quote: { ask: ['Year, make and model?', 'What do you want put in?'], photos: 0 } } } } },

  salon: {
    says: 'Hair salon', pick: 'Hair, nails, barber, spa', ld: 'HairSalon', listName: 'Prices', top: ['Hair', 'in {town}'],
    first: 'book', second: 'call', do: ['prices', 'photos', 'text', 'directions', 'instagram'],
    actions: { prices: { label: 'Services and prices', short: 'Prices' }, services: { label: 'Services and prices', short: 'Prices' }, photos: { label: 'Our work', short: 'Photos' }, people: { label: 'Pick your stylist', short: 'Stylists' } },
    wants: [['book', 'Do people book with you online now? Which app?', 1], ['prices', 0, 1], ['gallery', 'Do you have photos of your work?', 1], ['people', 'Do you want each person on there, with their days?', 1], ['text', 0, 0], ['said', 0, 1], ['faq', 'Do you have rules people should know, like late or no-shows?', 1], ['about', 0, 0], ['moving', 0, 0]],
    home: [['do', {}], ['list', { head: ['What it costs'], max: 10 }], ['photos', { head: ['Our work'], max: 6, tone: 'tint' }], ['people', { head: ['Who you’ll sit with'] }], ['said', SAID], ['hours', HOURS], ['find', { ...FIND, tone: 'ink' }]],
    pages: [
      { id: 'prices', nav: 'Prices', head: ['What it costs'], parts: [['list', {}], ['faq', { head: ['Before you come in'], tone: 'tint' }], ['note', { say: 'Ready to come in?', act: 'book', tone: 'main' }]] },
      { id: 'photos', nav: 'Photos', head: ['Our work'], parts: [['photos', {}], ['beforeafter', { head: ['Before and after'], tone: 'tint' }]] },
      { id: 'people', nav: 'Who’s here', head: ['Who you’ll sit with'], parts: [['people', {}], ['about', { head: ['About the shop'], tone: 'tint' }], ['said', { head: ['What people say'] }]] },
      { id: 'contact', nav: 'Visit', head: ['Come see us'], parts: [['find', {}], ['hours', { ...HOURS, tone: 'tint' }], ['book', { head: ['Ask for a time'] }]] }],
    fill: { book: { what: ['Haircut', 'Color', 'Blow-dry', 'Something else'], lead: 1 } },
    guess: {
      hair: { Cuts: ['Haircut', 'Kids’ haircut', 'Blow-dry'], Color: ['All-over color', 'Root touch-up', 'Highlights'] },
      barber: { 'In the chair': ['Haircut', 'Kids’ haircut', 'Beard trim', 'Haircut and beard'] },
      nails: { Hands: ['Manicure', 'Gel manicure', 'Full set', 'Fill'], Feet: ['Pedicure', 'Gel pedicure'], Extras: ['Polish change', 'Nail repair'] },
      spa: { Face: ['Facial', 'Brow wax'], Waxing: ['Lip', 'Legs', 'Underarms'] },
      lashes: { Lashes: ['Full set', 'Fill', 'Removal'], Brows: ['Brow wax', 'Brow tint'] },
      massage: { 'Massage therapy': ['60 minutes', '90 minutes'] },
      tan: { Tanning: ['Spray tan'] },
      tattoo: { Tattoos: ['Custom tattoos', 'Small tattoos', 'Cover-ups'] } },
    ask: ['Which booking app do you use, and what’s the link?', 'What are today’s prices, and does each one cover everything? A blow-dry too?', 'Do you take walk-ins?', 'Who works there and what days? Are they OK with a photo and their name on the site?', 'Is it OK with the people in the photos to put them online?', 'What happens if someone’s late or doesn’t show?'],
    never: ['a different price for men and women. Go by length or time', 'a price that leaves out something they have to pay for', 'heals, cures or medical results', 'someone’s face without their OK'],
    must: [
      must('The price shown has to cover everything needed for that service. If the styling is extra, it has to say so.', '240 CMR 3.04(4) and 8.02(11)(c)', CMR('200/240003'), { web: 1, not: ['massage', 'tan', 'tattoo'] }),
      must('No different prices for men and women. Prices go by things like hair length or how hard the style is.', '240 CMR 3.04(5) and 8.02(11)(a)', CMR('200/240003'), { web: 1, not: ['massage', 'tan', 'tattoo'] }),
      must('A salon can’t offer barbering or show a barber pole, even a picture of one, unless it’s also a licensed barber shop.', '240 CMR 3.04(3)', CMR('200/240003'), { web: 1, not: ['barber', 'massage', 'tan', 'tattoo'] }),
      must('A barber shop can’t call itself a salon or beauty shop, or offer nails or facials, unless it has that license too.', '240 CMR 8.02(4)', CMR('200/240008'), { for: ['barber'] }),
      must('Massage ads can only say massage therapy or therapeutic massage, only for kinds they’re trained in, by a licensed person, with nothing suggestive.', '269 CMR 5.02(13)', CMR('200/269005'), { web: 1, for: ['massage'] }),
      open('Is the shop license up to date, and is it in the same name as the website?', 'The shop needs a license, but no rule was found that puts the number in ads.', { not: ['tan', 'tattoo'] }),
      open('Does your town or the board of health want anything on the website?', 'The rules for tanning and tattoos weren’t looked up.', { for: ['tan', 'tattoo'] })],
    types: {
      hair: {},
      barber: { says: 'Barber shop', top: ['Haircuts', 'in {town}'], do: ['prices', 'hours', 'directions', 'people', 'instagram'], actions: { book: { label: 'Book a cut', short: 'Book' }, people: { label: 'Pick your barber', short: 'Barbers' }, photos: { label: 'Haircuts', short: 'Photos' } },
        home: [['do', {}], ['hours', { ...HOURS, tone: 'tint' }], ['list', { head: ['What it costs'] }], ['photos', { head: ['Haircuts'], max: 6, tone: 'tint' }], ['people', { head: ['Who’s cutting'] }], ['said', SAID], ['find', { ...FIND, tone: 'ink' }]], fill: { book: { what: ['Haircut', 'Beard trim', 'Haircut and beard', 'Kids’ haircut'], lead: 1 } }, ask: ['Is it walk-in, booked or both?'] },
      nails: { says: 'Nail salon', ld: 'NailSalon', top: ['Nails', 'in {town}'], actions: { photos: { label: 'Nail photos', short: 'Photos' }, people: { label: 'Who’s here', short: 'People' } }, on: { people: 0 }, fill: { book: { what: ['Manicure', 'Pedicure', 'Both', 'Full set', 'Fill'], lead: 1 } } },
      spa: { says: 'Facials and skin care', ld: 'BeautySalon', top: ['Facials and skin care', 'in {town}'], do: ['prices', 'faq', 'text', 'directions', 'instagram'], actions: { book: { label: 'Book a visit', short: 'Book' }, faq: { label: 'Before you come', short: 'First visit' }, people: { label: 'Who you’ll see', short: 'People' } }, fill: { book: { what: ['Facial', 'Waxing', 'Something else'], lead: 1 } } },
      lashes: { says: 'Lashes and brows', ld: 'BeautySalon', top: ['Lashes and brows', 'in {town}'], actions: { people: { label: 'Who you’ll see', short: 'People' } }, fill: { book: { what: ['Full set', 'Fill', 'Brows'], lead: 1 } } },
      massage: { says: 'Massage', ld: 'HealthAndBeautyBusiness', top: ['Massage therapy', 'in {town}'], do: ['prices', 'faq', 'text', 'directions'], on: { gallery: 0 }, actions: { book: { label: 'Book a massage', short: 'Book' }, faq: { label: 'First visit', short: 'First visit' }, people: { label: 'Who you’ll see', short: 'People' } }, fill: { book: { what: ['60 minutes', '90 minutes'], lead: 1 } }, ask: ['What kinds of massage are you trained in? Only those can go on the site.'] },
      tan: { says: 'Tanning', ld: 'BeautySalon', top: ['Tanning', 'in {town}'], on: { people: 0 }, fill: { book: { what: ['Spray tan', 'Something else'], lead: 1 } } },
      tattoo: { says: 'Tattoo shop', ld: 'TattooParlor', top: ['Tattoos', 'in {town}'], first: 'quote', do: ['photos', 'people', 'faq', 'directions', 'instagram'], on: { prices: 0, book: 0 }, add: [['quote', 'Do you want people to send their idea and a photo from the site?', 1]], actions: { quote: { label: 'Send your idea', short: 'Your idea' }, people: { label: 'The artists', short: 'Artists' } },
        home: [['photos', { head: ['Our work'], max: 9 }], ['people', { head: ['The artists'], tone: 'tint' }], ['quote', { head: ['Send your idea'] }], ['faq', { ...GOOD, tone: 'tint' }], ['hours', HOURS], ['find', { ...FIND, tone: 'ink' }]], fill: { quote: { ask: ['What’s the idea?', 'Where on your body, and how big?'], photos: 1 } } } } },

  lawyer: {
    says: 'Lawyer', pick: 'Lawyer', ld: 'LegalService', listName: 'What we handle', top: ['A lawyer', 'in {town}'],
    first: 'call', second: 'email', do: ['services', 'people', 'directions', 'hours'],
    actions: { call: { label: 'Call the office', short: 'Call' }, email: { label: 'Email the office', short: 'Email' }, services: { label: 'What we handle', short: 'Cases' }, people: { label: 'The lawyers', short: 'Lawyers' }, faq: { label: 'Common questions', short: 'Questions' }, book: { label: 'Ask for a meeting', short: 'Meet' } },
    wants: [['people', 'Do you want each lawyer on there, with a photo and where they studied?', 1], ['faq', 'Are there questions every new client asks?', 1], ['book', 'Do you want people to ask for a meeting from the site?', 0], ['about', 0, 1], ['docs', 'Do you have forms clients fill out before they come in?', 0], ['said', 'Do you want client reviews on there? They have to be true and not promise a result.', 0], ['prices', 'Do you want to show any flat fees?', 0], ['moving', 0, 0]],
    home: [['list', { head: ['What we handle'], max: 6 }], ['about', { head: ['About the office'], tone: 'tint' }], ['people', { head: ['Who you’ll talk to'] }], ['faq', { head: ['Common questions'], max: 4, tone: 'tint' }], ['hours', { head: ['Office hours'] }], ['find', { head: ['The office'], tone: 'ink' }]],
    pages: [
      { id: 'services', nav: 'What we handle', head: ['What we handle'], say: 'Don’t see yours? Call and ask.', parts: [['list', {}], ['note', { say: 'Not sure which one is yours?', act: 'call', tone: 'tint' }]] },
      { id: 'people', nav: 'Lawyers', head: ['Who you’ll talk to'], parts: [['people', {}], ['about', { head: ['About the office'], tone: 'tint' }]] },
      { id: 'faq', nav: 'Questions', head: ['Before you call'], parts: [['faq', {}], ['docs', { head: ['Forms'], tone: 'tint' }]] },
      { id: 'contact', nav: 'Contact', head: ['Reach the office'], say: 'Please don’t send private details until we’ve talked. Writing to us doesn’t make us your lawyer.', parts: [['find', {}], ['hours', { head: ['Office hours'], tone: 'tint' }], ['book', { head: ['Ask for a meeting'] }]] }],
    fill: { book: { what: ['A first meeting', 'A phone call'], lead: 2 } },
    guess: {
      family: { 'Family law': ['Divorce', 'Child custody', 'Child support', 'Changing a court order'] },
      injury: { Injuries: ['Car accidents', 'Slip and fall', 'Hurt at work'] },
      estate: { 'Planning ahead': ['Wills', 'Trusts', 'Power of attorney', 'Health care proxy'], 'After a death': ['Probate'] },
      criminal: { 'Criminal defense': ['OUI', 'Drug charges', 'Assault charges', 'Court hearings'] },
      house: { 'Real estate': ['Buying a home', 'Selling a home', 'Closings', 'Purchase and sale agreements'] },
      business: { Business: ['Starting a company', 'Contracts', 'Leases', 'Buying or selling a business'] },
      immigration: { Immigration: ['Green cards', 'Citizenship', 'Family petitions', 'Work visas'] } },
    ask: ['What kinds of cases do you want more of, and which don’t you take?', 'Which lawyers go on the site, and where is each one licensed?', 'Is the first talk free? For how long?', 'Which name is responsible for the site? A lawyer’s name or the firm’s has to be on it.', 'Did a board certify you as a specialist? Which one?'],
    never: ['we’ll win, or a promise of any result', 'better than other lawyers, or cheaper, without proof', 'an old win or settlement amount as if the next person gets the same', 'certified specialist, without the name of who certified them', 'free consultation, unless they said so', 'Smith and Jones, if they only share an office'],
    must: [
      must('The site has to name at least one lawyer or the firm that’s responsible for what it says.', 'S.J.C. Rule 3:07, Rule 7.2', 'https://www.mass.gov/supreme-judicial-court-rules/rules-of-professional-conduct-rule-72-communications-concerning-a-lawyers-services-specific-rules', { sure: 'mostly', web: 1, need: 'people', why: 'The rule was rewritten October 1, 2022. mass.gov blocks this computer, so the new one was read through a search. The version before it was read in full and says the same.' }),
      must('Nothing false or misleading. An old result can’t make people think they’ll get the same, and “better than” needs proof.', 'S.J.C. Rule 3:07, Rule 7.1', 'https://bbopublic.massbbo.org/web/f/RPC.pdf', { sure: 'mostly', web: 1, why: 'Read in the Board of Bar Overseers’ copy from 2018. The advertising rules were changed in 2022.' }),
      must('“Certified specialist” needs the name of who certified them.', 'S.J.C. Rule 3:07, Rule 7.4 (2018 copy)', 'https://bbopublic.massbbo.org/web/f/RPC.pdf', { sure: 'mostly', why: 'Read in the 2018 copy. This rule may have a new number since 2022.' })],
    types: {
      family: { says: 'Family lawyer', top: ['Divorce and family law', 'in {town}'] }, injury: { says: 'Injury lawyer', top: ['Injury lawyer', 'in {town}'], ask: ['Do you only get paid if they win? Tell us the exact words you’re allowed to use.'] }, estate: { says: 'Wills and estates', top: ['Wills, trusts and probate', 'in {town}'] }, criminal: { says: 'Criminal defense lawyer', top: ['Criminal defense', 'in {town}'], second: 'text' },
      house: { says: 'Real estate lawyer', top: ['Real estate closings', 'in {town}'] }, business: { says: 'Business lawyer', top: ['Law for small businesses', 'in {town}'] }, immigration: { says: 'Immigration lawyer', top: ['Immigration lawyer', 'in {town}'], ask: ['Which languages does the office speak?'] } } },

  trade: {
    says: 'Plumber, electrician, heating or roofer', pick: 'Plumber, electrician, heating, roofer', ld: 'HomeAndConstructionBusiness', listName: 'Services', top: ['Repairs and installs', 'in {town}'],
    first: 'call', second: 'quote', do: ['services', 'area', 'text', 'photos'],
    actions: { quote: { label: 'Ask for a price', short: 'Price' }, area: { label: 'Where we go', short: 'Towns' }, services: { label: 'What we fix', short: 'Services' }, text: { label: 'Text us a photo', short: 'Text' }, photos: { label: 'Our work', short: 'Our work' } },
    wants: [['emergency', 'Do you take calls at night or on weekends?', 0], ['quote', 0, 1], ['text', 'Can people text you a photo of the problem?', 1], ['area', 0, 1], ['gallery', 'Do you have photos of your work or your truck?', 1], ['said', 0, 1], ['book', 'Do you want people to ask for a day from the site?', 0], ['prices', 'Do you want a service call price on there?', 0], ['about', 0, 1], ['moving', 0, 0]],
    home: [['do', {}], ['list', { head: ['What we fix'], max: 8 }], ['area', { head: ['Where we go'], tone: 'tint' }], ['said', { head: ['What people say'] }], ['photos', { head: ['Our work'], max: 6, tone: 'tint' }], ['quote', { head: ['What’s going on?'], say: 'Say what’s wrong and send a photo if you can.' }], ['hours', { head: ['When we answer'], tone: 'ink' }]],
    pages: [
      { id: 'services', nav: 'Services', head: ['What we fix', 'and put in'], say: 'Don’t see it? Call and ask.', parts: [['list', {}], ['faq', { ...GOOD, tone: 'tint' }], ['note', { say: 'Can’t wait? Call.', act: 'call', tone: 'main' }]] },
      { id: 'area', nav: 'Where we go', head: ['Towns we go to'], say: 'Not on the list? Call and ask.', parts: [['area', {}], ['hours', { head: ['When we answer'], tone: 'tint' }]] },
      { id: 'about', nav: 'About', head: ['Who shows up', 'at your door'], parts: [['about', {}], ['people', { head: ['The crew'], tone: 'tint' }], ['photos', { head: ['Our work'] }], ['said', SAID]] },
      { id: 'contact', nav: 'Contact', head: ['What’s going on?'], parts: [['quote', {}], ['hours', { head: ['When we answer'], tone: 'tint' }], ['find', FIND]] }],
    fill: { quote: { ask: ['What’s wrong, or what do you want put in?', 'What town are you in?', 'How soon do you need it?'], photos: 1 }, book: { what: ['Something’s broken', 'Something new', 'Yearly visit'], lead: 1 } },
    guess: {
      plumber: { Fix: ['Leaks', 'Clogged drains', 'Toilets', 'Faucets', 'Burst pipes'], 'Put in': ['Water heaters', 'Sinks and tubs', 'Dishwashers and disposals'] },
      electrician: { Fix: ['Dead outlets', 'Breakers that trip', 'Lights and switches'], 'Put in': ['New panels', 'Outlets', 'Lights and ceiling fans', 'Car chargers'] },
      heating: { Heat: ['No heat calls', 'Boilers', 'Furnaces', 'Thermostats'], Cooling: ['Central air', 'Mini splits'], 'Once a year': ['Tune-ups and cleaning'] },
      roofer: { Roofs: ['New roofs', 'Leak repair', 'Shingles', 'Flat roofs'], 'Around the edges': ['Gutters', 'Flashing', 'Skylights'] },
      locksmith: { Locks: ['Locked out', 'New locks', 'Rekeying', 'Keys copied'] },
      appliance: { Repairs: ['Washers', 'Dryers', 'Refrigerators', 'Ovens and stoves', 'Dishwashers'] } },
    ask: ['What’s your license or registration number, the exact type, and the name on it? It has to be on the site.', 'Do you take emergency calls? What hours, and what number?', 'Which towns do you go to?', 'Do you charge to come out?', 'Homes, businesses or both?', 'Do you have photos of your work, your truck or you?'],
    never: ['24 hour or emergency service, unless a person really answers', 'a license number or type we didn’t see', 'work their license doesn’t cover', 'up to code or safe, about a job we didn’t see', 'a discount without saying off what, and what it normally costs', 'a rebate or tax credit amount'],
    must: [
      must('Any sign or ad has to show the plumber’s or gas fitter’s license type and number.', '248 CMR 3.06(2)(e)', CMR('200/248003'), { for: ['plumber', 'heating'], show: 'Master Plumber license number', need: 'license' }),
      must('A discount has to say which service it’s for and what it normally costs.', '248 CMR 3.06(2)(b)', CMR('200/248003'), { for: ['plumber', 'heating'] }),
      must('Any sign or ad has to show the electrician’s type of license and the number, and the business has to use the name on the license.', '237 CMR 18.01(2)', CMR('200/237018'), { for: ['electrician'], show: 'Master Electrician license number', need: 'license' }),
      must('Any ad by a licensed sheet metal worker (ductwork) has to show the license type and number. Websites count.', '271 CMR 5.02(5)', CMR('200/271005'), { web: 1, for: ['heating'], show: 'Sheet Metal license number', need: 'license' }),
      { ...HIC, for: ['roofer'] },
      open('Which licenses do you have for heating and cooling: plumbing, gas, sheet metal, refrigeration, oil burner?', 'Installers of central heat and air don’t need the home improvement registration (M.G.L. c. 142A, s. 14). The refrigeration and oil burner ad rules weren’t looked up.', { for: ['heating'] }),
      open('Which trade is it, and what’s the license number?', 'Plumbers, electricians, sheet metal workers and roofers all need a number in every ad. Pick the type and the right rule shows up.', { for: [''], need: 'license' }),
      open('Do you have a license, and does the number have to be in ads?', 'No Massachusetts rule was looked up for this trade.', { for: ['locksmith', 'appliance'] })],
    types: {
      plumber: { says: 'Plumber', ld: 'Plumber', top: ['Plumbing', 'in {town}'], fill: { quote: { ask: ['What’s leaking, clogged or broken?', 'Is the water shut off?', 'What town are you in?'], photos: 1 } } },
      electrician: { says: 'Electrician', ld: 'Electrician', top: ['Electrician', 'in {town}'], actions: { quote: { label: 'Tell us what you need', short: 'Quote' } }, fill: { quote: { ask: ['What needs power, or what stopped working?', 'What town are you in?', 'How soon do you need it?'], photos: 1 } } },
      heating: { says: 'Heating and cooling', ld: 'HVACBusiness', top: ['Heating and cooling', 'in {town}'], fill: { quote: { ask: ['No heat, no cool air, or something new?', 'Oil, gas or electric?', 'What town are you in?'], photos: 1 } } },
      roofer: { says: 'Roofer', ld: 'RoofingContractor', top: ['Roofs and gutters', 'in {town}'], first: 'quote', second: 'call', do: ['photos', 'services', 'area', 'text'], add: [['beforeafter', 'Any before and after pictures?', 1]],
        home: [['photos', { head: ['Roofs we’ve done'], max: 6 }], ['list', { head: ['What we do'], tone: 'tint' }], ['beforeafter', { head: ['Before and after'] }], ['area', { head: ['Where we go'], tone: 'tint' }], ['said', { head: ['What people say'] }], ['quote', { head: ['Tell us about the roof'], tone: 'main' }]], fill: { quote: { ask: ['Is it leaking now?', 'About how old is the roof?', 'What town are you in?'], photos: 1 } }, ask: ['What’s your Home Improvement Contractor registration number? It has to be on the site.'] },
      locksmith: { says: 'Locksmith', ld: 'Locksmith', top: ['Locked out?', 'Call us in {town}'], second: 'text', do: ['services', 'area', 'quote', 'directions'] },
      appliance: { says: 'Appliance repair', top: ['Appliance repair', 'in {town}'], fill: { quote: { ask: ['Which appliance, and what brand?', 'What’s it doing?', 'What town are you in?'], photos: 1 } } } } },

  classes: {
    says: 'Classes', pick: 'Classes, gym, dance', ld: 'SportsActivityLocation', listName: 'Prices', top: ['Classes', 'in {town}'],
    first: 'classes', second: 'call', do: ['prices', 'book', 'people', 'directions', 'instagram'],
    actions: { classes: { label: 'Class schedule', short: 'Schedule' }, book: { label: 'Try a class', short: 'Try it' }, people: { label: 'The teachers', short: 'Teachers' }, prices: { label: 'What it costs', short: 'Prices' }, services: { label: 'What it costs', short: 'Prices' }, faq: { label: 'First class', short: 'First class' } },
    wants: [['classes', 'Do you want the class schedule on there, by day?', 1], ['prices', 0, 1], ['book', 'Can new people try a class first?', 1], ['people', 'Do you want the teachers on there?', 1], ['gallery', 'Do you have photos of classes? With kids, parents have to say yes.', 1], ['faq', 'Are there things people should know before the first class?', 1], ['docs', 'Do you have forms people sign?', 0], ['said', 0, 1], ['about', 0, 0], ['moving', 0, 0]],
    home: [['classes', { head: ['This week'] }], ['do', {}], ['list', { head: ['What it costs'], max: 6, tone: 'tint' }], ['photos', { head: ['In class'], max: 6 }], ['people', { head: ['Who teaches'], tone: 'tint' }], ['faq', { head: ['Your first class'], max: 4 }], ['find', { ...FIND, tone: 'ink' }]],
    pages: [
      { id: 'classes', nav: 'Schedule', head: ['Class schedule'], parts: [['classes', {}], ['note', { say: 'Not sure which class? Ask us.', act: 'call', tone: 'main' }]] },
      { id: 'prices', nav: 'Prices', head: ['What it costs'], parts: [['list', {}], ['faq', { ...GOOD, tone: 'tint' }]] },
      { id: 'people', nav: 'Teachers', head: ['Who teaches'], parts: [['people', {}], ['about', { head: ['About the studio'], tone: 'tint' }], ['photos', { head: ['In class'] }], ['said', SAID]] },
      { id: 'contact', nav: 'Visit', head: ['Come try a class'], parts: [['book', {}], ['find', { ...FIND, tone: 'tint' }], ['docs', { head: ['Forms'] }]] }],
    fill: { book: { what: ['Try a class', 'Sign up', 'Just a question'], lead: 1 } },
    guess: {
      gym: { 'In the gym': ['Weights', 'Cardio machines'], 'With a coach': ['Personal training'] },
      dance: { Styles: ['Ballet', 'Tap', 'Jazz', 'Hip hop'], Ages: ['Little kids', 'Kids', 'Teens'] },
      martial: { Classes: ['Kids’ classes', 'Teen and adult classes', 'Beginners'] },
      yoga: { Classes: ['Beginners', 'All levels'] },
      music: { Lessons: ['Piano', 'Guitar', 'Voice', 'Drums'], 'Who for': ['Kids', 'Adults', 'Beginners'] },
      trainer: { Training: ['One on one', 'Small groups'] },
      gymnastics: { Classes: ['Toddlers', 'Kids’ classes', 'Tumbling'] },
      swim: { Lessons: ['Beginners', 'Kids’ lessons', 'Private lessons'] },
      tutor: { Subjects: ['Reading', 'Writing', 'Math', 'Homework help'] },
      art: { Classes: ['Kids’ art classes', 'Adult art classes', 'Parties'] } },
    ask: ['What’s the schedule right now: class, day, time, age and teacher?', 'What does it cost, by class or by month? Does the plan renew by itself, and how do people cancel?', 'How do people sign up now? Is there an app or a link?', 'Is the first class free, or what does it cost?', 'Did the parents say yes to the photos with kids in them?', 'Do you run a summer camp?'],
    never: ['lose 20 pounds, or any promise about a body or a grade', 'a kid’s name with their photo', 'free trial, without what happens after it', 'cancel any time, unless it’s true', 'spots left or almost full, unless it’s true today'],
    must: [
      RENEW,
      must('A gym or martial arts school can’t get its size, its equipment or what’s offered wrong in ads.', 'M.G.L. c. 93, s. 84', GL + 'TitleXV/Chapter93/Section84', { for: ['gym', 'martial', 'trainer', 'yoga'] }),
      CAMP,
      open('Did every parent sign a yes for photos?', 'No state rule was found for classes like there is for daycares. Ask anyway, and only use the yes ones.', { for: ['dance', 'martial', 'music', 'gymnastics', 'swim', 'tutor', 'art', ''] })],
    types: {
      gym: { says: 'Gym', ld: 'ExerciseGym', listName: 'Memberships', top: ['A gym', 'in {town}'], first: 'prices', do: ['book', 'classes', 'hours', 'directions', 'instagram'], actions: { prices: { label: 'Memberships', short: 'Join' }, book: { label: 'Come see it', short: 'Visit' }, people: { label: 'The trainers', short: 'Trainers' } }, fill: { book: { what: ['Look around', 'Try a class', 'Talk to a trainer'], lead: 1 } },
        home: [['do', {}], ['hours', { ...HOURS, tone: 'tint' }], ['list', { head: ['Memberships'] }], ['photos', { head: ['Inside the gym'], max: 6 }], ['classes', { head: ['Classes this week'], tone: 'tint' }], ['people', { head: ['The trainers'] }], ['find', { ...FIND, tone: 'ink' }]] },
      dance: { says: 'Dance studio', top: ['Dance classes', 'in {town}'] },
      martial: { says: 'Martial arts', top: ['Martial arts', 'in {town}'] },
      yoga: { says: 'Yoga and Pilates', ld: 'ExerciseGym', top: ['Yoga', 'in {town}'], actions: { book: { label: 'Book a class', short: 'Book' } } },
      music: { says: 'Music lessons', ld: 'LocalBusiness', top: ['Music lessons', 'in {town}'], first: 'book', do: ['prices', 'people', 'faq', 'text', 'directions'], on: { classes: 0 }, actions: { book: { label: 'Ask about lessons', short: 'Lessons' }, faq: { label: 'First lesson', short: 'First lesson' } },
        home: [['do', {}], ['list', { head: ['Lessons and prices'] }], ['people', { head: ['Who teaches'], tone: 'tint' }], ['faq', { head: ['Before the first lesson'], max: 4 }], ['book', { head: ['Ask about lessons'], tone: 'tint' }], ['find', { ...FIND, tone: 'ink' }]] },
      trainer: { says: 'Personal trainer', ld: 'ExerciseGym', top: ['Personal training', 'in {town}'], first: 'book', do: ['prices', 'about', 'text', 'instagram'], on: { classes: 0, people: 0, about: 1 }, actions: { book: { label: 'Ask about training', short: 'Start' } } },
      gymnastics: { says: 'Gymnastics', top: ['Gymnastics', 'in {town}'] },
      swim: { says: 'Swim lessons', top: ['Swim lessons', 'in {town}'] },
      tutor: { says: 'Tutoring', ld: 'LocalBusiness', top: ['Tutoring', 'in {town}'], first: 'book', do: ['prices', 'people', 'faq', 'text'], on: { classes: 0 }, actions: { book: { label: 'Ask about tutoring', short: 'Ask' }, faq: { label: 'Questions', short: 'Questions' } } },
      art: { says: 'Art classes', ld: 'LocalBusiness', top: ['Art classes', 'in {town}'] } } },

  yard: {
    says: 'Yard, cleaning or moving', pick: 'Yard, trees, cleaning, moving', ld: 'LocalBusiness', listName: 'Services', top: ['Yard work', 'in {town}'],
    first: 'quote', second: 'call', do: ['text', 'services', 'photos', 'area'],
    actions: { quote: { label: 'Get a price', short: 'Price' }, area: { label: 'Where we go', short: 'Towns' }, text: { label: 'Text us a photo', short: 'Text' }, photos: { label: 'Our work', short: 'Our work' } },
    wants: [['quote', 0, 1], ['text', 'Can people text you photos of the job?', 1], ['area', 0, 1], ['beforeafter', 'Any before and after pictures?', 1], ['gallery', 0, 1], ['prices', 'Do you want to show any prices, even a “starting at”?', 0], ['said', 0, 1], ['about', 0, 1], ['moving', 0, 0]],
    home: [['do', {}], ['list', { head: ['What we do'], max: 8 }], ['beforeafter', { head: ['Before and after'], tone: 'tint' }], ['area', { head: ['Where we go'] }], ['photos', { head: ['Our work'], max: 6 }], ['said', SAID], ['quote', { head: ['What does it need?'], say: 'The address, a few words and a photo.', tone: 'main' }]],
    pages: [
      { id: 'services', nav: 'Services', head: ['What we do'], parts: [['list', {}], ['area', { head: ['Where we go'], tone: 'tint' }], ['faq', GOOD]] },
      { id: 'photos', nav: 'Photos', head: ['Our work'], parts: [['beforeafter', {}], ['photos', { head: ['More of our work'], tone: 'tint' }], ['said', { head: ['What people say'] }]] },
      { id: 'contact', nav: 'Get a price', head: ['Get a price'], parts: [['quote', {}], ['about', { head: ['Who you’re hiring'], tone: 'tint' }], ['hours', { head: ['When to call'] }]] }],
    fill: { quote: { ask: ['What do you need done?', 'What’s the address?', 'Once, or on a schedule?'], photos: 1 } },
    guess: {
      landscaper: { 'All season': ['Mowing', 'Mulch', 'Hedges and bushes', 'Edging'], 'Spring and fall': ['Spring cleanup', 'Fall cleanup and leaves'], Planting: ['Plants and shrubs', 'New lawns'] },
      tree: { Trees: ['Tree removal', 'Pruning', 'Stump grinding', 'Storm damage'] },
      cleaner: { Homes: ['Regular cleaning', 'Deep cleaning', 'Move-in and move-out'], Inside: ['Kitchens', 'Bathrooms', 'Floors'] },
      mover: { Moving: ['Apartments', 'Houses', 'Loading and unloading', 'Packing'] },
      snow: { Snow: ['Plowing', 'Shoveling', 'Salt and sand'] },
      junk: { 'We haul': ['Furniture', 'Appliances', 'Basement and garage cleanouts', 'Yard waste'] },
      washing: { 'We wash': ['Siding', 'Decks', 'Driveways and walkways', 'Fences'] } },
    ask: ['What do you want more of: the weekly jobs or the big ones?', 'Which towns do you go to?', 'Do you charge to come look?', 'Do you spray for weeds, bugs or ticks? Who has the pesticide license?', 'Do you plow in the winter? Should the site switch over?', 'Can you send before and after photos?'],
    never: ['insured or bonded, unless they showed it', 'certified arborist, unless they have the number', 'organic or safe for pets and kids, about a spray', 'a price without seeing the job, unless they gave one'],
    must: [
      must('A mover has to put its name and its state number in every ad, written as “MDPU NO.” and the number.', 'M.G.L. c. 159B, s. 16B', GL + 'TitleXXII/Chapter159B/Section16B', { for: ['mover'], show: 'MDPU NO.', need: 'license' }),
      { ...HICFREE, for: ['landscaper', ''] },
      open('Do you do decks, retaining walls or other building work too? What’s your Home Improvement Contractor number?', 'Landscapers only skip that registration if they do nothing else that needs it.', { for: ['landscaper', ''] }),
      open('Do you spray anything? Who has the pesticide license?', 'The state licenses people who spray (M.G.L. c. 132B, s. 10), with some exceptions. No rule was found about ads.', { for: ['landscaper', 'tree', ''] }),
      open('Do you have insurance, and can we say so?', 'License rules for tree work, cleaning, junk hauling, washing and plowing weren’t looked up.', { for: ['tree', 'cleaner', 'junk', 'snow', 'washing'] })],
    types: {
      landscaper: { says: 'Landscaper', top: ['Lawns and yards', 'in {town}'] },
      tree: { says: 'Tree service', top: ['Tree work', 'in {town}'], actions: { call: { label: 'Tree down? Call', short: 'Call' }, text: { label: 'Text a photo of the tree', short: 'Text' } }, fill: { quote: { ask: ['What do you need done?', 'How tall is it, and is it near a house or wires?', 'What’s the address?'], photos: 1 } }, ask: ['Do you take calls after a storm, day or night?'] },
      cleaner: { says: 'House cleaning', top: ['House cleaning', 'in {town}'], do: ['services', 'faq', 'text', 'area'], on: { gallery: 0, beforeafter: 0 }, add: [['book', 'Do you want people to ask for a day from the site?', 1], ['faq', 'Are there questions people always ask, like who brings the supplies?', 1]], actions: { services: { label: 'What we clean', short: 'Services' }, faq: { label: 'Before we come', short: 'Questions' }, book: { label: 'Ask for a day', short: 'Book' } },
        home: [['do', {}], ['list', { head: ['What we clean'] }], ['faq', { head: ['Before we come'], max: 5, tone: 'tint' }], ['area', { head: ['Where we go'] }], ['said', SAID], ['about', { head: ['Who comes to your house'] }], ['quote', { head: ['Get a price'], tone: 'main' }]],
        pages: [
          { id: 'services', nav: 'What we clean', head: ['What we clean'], parts: [['list', {}], ['faq', { head: ['Before we come'], tone: 'tint' }]] },
          { id: 'about', nav: 'Who comes', head: ['Who comes to your house'], parts: [['about', {}], ['people', { head: ['The team'], tone: 'tint' }], ['said', { head: ['What people say'] }]] },
          { id: 'contact', nav: 'Get a price', head: ['Get a price'], parts: [['quote', {}], ['book', { head: ['Ask for a day'], tone: 'tint' }], ['area', { head: ['Where we go'] }]] }],
        fill: { quote: { ask: ['How many bedrooms and bathrooms?', 'What town are you in?', 'Once, every week or every other week?'], photos: 0 }, book: { what: ['First cleaning', 'Move-out cleaning'], lead: 2 } }, ask: ['Do you bring your own supplies?', 'Is it always the same person who comes?'] },
      mover: { says: 'Mover', ld: 'MovingCompany', top: ['Movers', 'in {town}'], do: ['faq', 'services', 'photos', 'text'], on: { beforeafter: 0 }, add: [['faq', 'Is there a list of things people should do before you show up?', 1]], actions: { quote: { label: 'Get a moving price', short: 'Price' }, faq: { label: 'Before moving day', short: 'Get ready' }, services: { label: 'How we can help', short: 'Services' }, photos: { label: 'Our trucks', short: 'Photos' } },
        home: [['do', {}], ['quote', { head: ['Where to?'], say: 'Both addresses, the date and how many rooms.' }], ['list', { head: ['How we can help'], tone: 'tint' }], ['faq', { head: ['Before moving day'], max: 5 }], ['said', SAID], ['photos', { head: ['Our trucks'], max: 4 }], ['hours', { head: ['When to call'], tone: 'ink' }]],
        pages: [
          { id: 'quote', nav: 'Get a price', head: ['Where to?'], parts: [['quote', {}], ['list', { head: ['How we can help'], tone: 'tint' }]] },
          { id: 'faq', nav: 'Moving day', head: ['Before moving day'], parts: [['faq', {}], ['docs', { head: ['Papers'], tone: 'tint' }]] },
          { id: 'contact', nav: 'Contact', head: ['Talk to us'], parts: [['find', {}], ['about', { head: ['Who’s on the truck'], tone: 'tint' }], ['said', { head: ['What people say'] }]] }],
        fill: { quote: { ask: ['Moving from where, to where?', 'What day?', 'How many rooms? Any stairs?'], photos: 1 } }, ask: ['What’s your MDPU number? It has to be in every ad.', 'Is the price by the hour? What’s the least you charge?'] },
      snow: { says: 'Snow plowing', top: ['Snow plowing', 'in {town}'] },
      junk: { says: 'Junk hauling', top: ['Junk hauled away', 'in {town}'], first: 'text', second: 'call', do: ['quote', 'services', 'photos', 'area'], fill: { quote: { ask: ['What do you want gone?', 'What floor is it on?', 'What town are you in?'], photos: 1 } } },
      washing: { says: 'Pressure washing', top: ['Pressure washing', 'in {town}'] } } },

  doctor: {
    says: 'Doctor’s office', pick: 'Doctor, eyes, therapy, vet', ld: 'MedicalClinic', listName: 'What we treat', top: ['A doctor’s office', 'in {town}'],
    first: 'call', second: 'book', do: ['docs', 'hours', 'directions', 'services', 'people'],
    actions: { call: { label: 'Call the office', short: 'Call' }, book: { label: 'Book a visit', short: 'Book' }, docs: { label: 'New patient forms', short: 'Forms' }, people: { label: 'Who you’ll see', short: 'Doctors' }, services: { label: 'What we treat', short: 'Services' }, faq: { label: 'Insurance and questions', short: 'Insurance' } },
    wants: [['docs', 'Do new patients fill out forms before they come?', 1], ['faq', 'Should it list the insurance you take?', 1], ['people', 'Do you want each doctor on there, with their degree?', 1], ['book', 'Do patients book online now? Which service?', 0], ['about', 0, 1], ['gallery', 'Do you have photos of the office? No patients in them.', 0], ['said', 'Do you want reviews? Each patient has to sign a yes first.', 0], ['moving', 0, 0]],
    home: [['do', {}], ['hours', { head: ['Office hours'], tone: 'tint' }], ['list', { head: ['What we help with'], max: 8 }], ['people', { head: ['Who you’ll see'], tone: 'tint' }], ['faq', { head: ['Insurance and first visits'], max: 5 }], ['find', { head: ['The office'], tone: 'ink' }]],
    pages: [
      { id: 'services', nav: 'What we treat', head: ['What we help with'], parts: [['list', {}], ['note', { say: 'Not sure if we’re the right office? Call.', act: 'call', tone: 'tint' }]] },
      { id: 'people', nav: 'Who you’ll see', head: ['Who you’ll see'], parts: [['people', {}], ['about', { head: ['About the office'], tone: 'tint' }]] },
      { id: 'docs', nav: 'New patients', head: ['Your first visit'], say: 'Print these, fill them out at home and bring them with you.', parts: [['docs', {}], ['faq', { head: ['Insurance and what to bring'], tone: 'tint' }]] },
      { id: 'contact', nav: 'Contact', head: ['Reach the office'], say: 'If it’s an emergency, call 911. Please don’t email about your health.', parts: [['find', {}], ['hours', { head: ['Office hours'], tone: 'tint' }]] }],
    fill: {},
    guess: {
      doctor: { Visits: ['Yearly checkups', 'Sick visits', 'Vaccines', 'Blood pressure and blood sugar'] },
      kids: { Visits: ['Well child visits', 'Sick visits', 'Vaccines', 'School and sports forms'] },
      eye: { Eyes: ['Eye exams', 'Glasses', 'Contact lenses'] },
      therapy: { 'We talk about': ['Anxiety', 'Depression', 'Stress', 'Relationships', 'Grief'] },
      chiro: { 'We treat': ['Back pain', 'Neck pain', 'Headaches'] },
      physical: { 'We help with': ['Back and neck pain', 'After surgery', 'Sports injuries', 'Balance'] },
      vet: { 'Everyday care': ['Checkups', 'Vaccines', 'Spay and neuter', 'Teeth'], 'When they’re sick': ['Sick visits', 'Blood tests'] },
      foot: { Feet: ['Heel pain', 'Ingrown toenails', 'Bunions', 'Diabetic foot care'] },
      skin: { Skin: ['Skin checks', 'Acne', 'Rashes', 'Moles'] },
      homecare: { 'At home': ['Bathing and dressing', 'Meals', 'Rides', 'Company'] },
      needles: { Acupuncture: ['First visit', 'Follow-up visits'] } },
    ask: ['Are you taking new patients?', 'Which insurance do you take right now?', 'What are the doctors’ names and degrees, just as they’re licensed?', 'Can you send your privacy notice? It has to be on the site.', 'Which forms do new patients need?', 'What should people do after hours?'],
    never: ['cure, or a promise that it works', 'best, or better than other offices, without proof', 'free exam, for eye doctors', 'anything about a patient, a photo or a review too, without a signed yes', 'a form or a chat that asks what’s wrong with them', 'board certified, unless they say by which board'],
    must: [
      { ...NOTICE, not: ['vet', 'homecare'] }, { ...PATIENT, not: ['vet', 'homecare'] },
      must('An ad has to show the doctor’s name, business address and degree (M.D. or D.O.).', '243 CMR 2.07(11)(d)', CMR('200/243002'), { web: 1, need: 'people', for: ['doctor', 'kids', 'skin', ''] }),
      must('No promise of a cure, and no “better than other doctors” they can’t prove. A price has to say if more charges can come.', '243 CMR 2.07(11)(a) and (b)', CMR('200/243002'), { web: 1, for: ['doctor', 'kids', 'skin', ''] }),
      must('The doctor has to keep a copy of the ad for three years. We keep every version of the site, so give them one.', '243 CMR 2.07(11)(c)', CMR('200/243002'), { web: 1, for: ['doctor', 'kids', 'skin', ''] }),
      must('An eye doctor’s ad has to show their name, degree and office address, and they keep a copy for three years.', '246 CMR 3.11(2) and (3)', CMR('200/246003'), { web: 1, need: 'people', for: ['eye'] }),
      must('Never say eye exams are free. A price for glasses or contacts has to say it doesn’t include the exam, and if it includes the lenses.', 'M.G.L. c. 112, s. 73A', GL + 'TitleXVI/Chapter112/Section73A', { for: ['eye'] }),
      must('A chiropractor has to keep a copy of every ad for two years. Nothing misleading.', '233 CMR 4.13', CMR('200/233004'), { for: ['chiro'] }),
      must('A foot doctor’s ads can’t be false or misleading.', '249 CMR 5.02', CMR('200/249005'), { for: ['foot'] }),
      open('Does your ethics code let you show reviews from clients?', 'The state board uses the counselors’ own ethics codes (262 CMR 8.01). Those weren’t read, so leave reviews off until they say yes.', { for: ['therapy'] }),
      open('Does your board want anything on the website?', 'No ad rule was found in the vet and physical therapy pages that were read, but not every page was. Acupuncture and home care weren’t looked up.', { for: ['vet', 'physical', 'needles', 'homecare'] })],
    types: {
      doctor: {}, kids: { says: 'Pediatrician', top: ['A children’s doctor', 'in {town}'] },
      eye: { says: 'Eye doctor', ld: 'Optometric', listName: 'Exams and glasses', top: ['Eye exams and glasses', 'in {town}'], on: { gallery: 1 }, actions: { book: { label: 'Book an eye exam', short: 'Book' }, services: { label: 'Exams and glasses', short: 'Services' } }, ask: ['Which frame brands do you carry, and do you make glasses there?'] },
      therapy: { says: 'Counselor or therapist', listName: 'What I help with', top: ['Someone to talk to', 'in {town}'], first: 'call', second: 'email', do: ['services', 'about', 'faq', 'docs'], actions: { call: { label: 'Call', short: 'Call' }, services: { label: 'What I help with', short: 'Help with' }, about: { label: 'About me', short: 'About' }, people: { label: 'Who you’ll talk to', short: 'People' }, faq: { label: 'Cost and insurance', short: 'Cost' } },
        home: [['about', { head: ['About me'] }], ['list', { head: ['What I help with'], tone: 'tint' }], ['faq', { head: ['Cost, insurance and first visits'], max: 5 }], ['find', { head: ['Where we’d meet'], tone: 'ink' }]],
        pages: [
          { id: 'about', nav: 'About', head: ['Who you’ll talk to'], parts: [['about', {}], ['people', { head: ['Everyone here'], tone: 'tint' }]] },
          { id: 'services', nav: 'What I help with', head: ['What I help with'], parts: [['list', {}], ['note', { say: 'In crisis? Call or text 988, any time.', tone: 'tint' }]] },
          { id: 'faq', nav: 'Cost', head: ['Cost, insurance and', 'the first visit'], parts: [['faq', {}], ['docs', { head: ['Forms'], tone: 'tint' }]] },
          { id: 'contact', nav: 'Contact', head: ['Get in touch'], say: 'Just your name and a good time to call. Please don’t write about your health.', parts: [['find', {}], ['hours', { head: ['When I see people'], tone: 'tint' }]] }],
        ask: ['Do you see people in person, on video or both?', 'What does a session cost, and which insurance do you take?'] },
      chiro: { says: 'Chiropractor', ld: 'MedicalBusiness', top: ['Chiropractor', 'in {town}'], add: [['prices', 'Do you want the price of a first visit on there?', 0]] },
      physical: { says: 'Physical therapy', ld: 'Physiotherapy', top: ['Physical therapy', 'in {town}'], actions: { people: { label: 'The therapists', short: 'Therapists' } } },
      vet: { says: 'Vet', ld: ['VeterinaryCare', 'LocalBusiness'], listName: 'Services', top: ['A vet', 'in {town}'], first: 'call', second: 'book', do: ['hours', 'services', 'directions', 'docs', 'people'], on: { gallery: 1, said: 1 }, add: [['docs', 'Is there a form for new pets?', 1], ['faq', 'Are there questions people always ask?', 1], ['people', 'Do you want the vets on there?', 1], ['book', 'Do people book online now? Which service?', 0], ['gallery', 'Do you have photos of the place and the animals?', 1], ['said', 0, 1]], actions: { call: { label: 'Call the vet', short: 'Call' }, docs: { label: 'New pet forms', short: 'Forms' }, people: { label: 'The vets', short: 'Vets' }, services: { label: 'What we do', short: 'Services' }, faq: { label: 'Questions', short: 'Questions' } },
        home: [['do', {}], ['hours', { ...HOURS, tone: 'tint' }], ['list', { head: ['What we do'], max: 8 }], ['note', { say: 'Something wrong right now? Call before you drive over.', act: 'call', tone: 'main' }], ['people', { head: ['The vets'] }], ['photos', { head: ['Some of our patients'], max: 6, tone: 'tint' }], ['said', { head: ['What people say'] }], ['find', { ...FIND, tone: 'ink' }]],
        pages: [
          { id: 'services', nav: 'Services', head: ['What we do'], parts: [['list', {}], ['faq', { ...GOOD, tone: 'tint' }]] },
          { id: 'people', nav: 'The vets', head: ['The vets'], parts: [['people', {}], ['photos', { head: ['Some of our patients'], tone: 'tint' }]] },
          { id: 'docs', nav: 'New pets', head: ['The first visit'], say: 'Bring their shot records if you have them.', parts: [['docs', {}], ['faq', { head: ['Before you come'], tone: 'tint' }]] },
          { id: 'contact', nav: 'Contact', head: ['Find us'], parts: [['find', {}], ['hours', { ...HOURS, tone: 'tint' }]] }],
        ask: ['Where should people go when you’re closed? Which emergency hospital?', 'Which animals do you see?', 'Are you taking new pets?', 'What are the vets’ names and degrees, just as they’re licensed?', 'Which forms do new pets need?', 'What does a first visit cost?'], never: ['a pet’s medical story without the owner’s yes'] },
      foot: { says: 'Foot doctor', ld: 'Podiatric', top: ['Foot doctor', 'in {town}'] },
      skin: { says: 'Skin doctor', ld: 'Dermatology', top: ['Skin doctor', 'in {town}'] },
      homecare: { says: 'Home care', ld: 'LocalBusiness', listName: 'How we help', top: ['Help at home', 'in {town}'], second: 'email', do: ['services', 'area', 'about', 'faq'], add: [['area', 0, 1], ['faq', 'Are there questions every family asks?', 1], ['people', 0, 0], ['said', 'Do you want what families say on there?', 1]], on: { docs: 0, book: 0 }, actions: { call: { label: 'Call and talk to us', short: 'Call' }, services: { label: 'How we help', short: 'Help' }, area: { label: 'Where we go', short: 'Towns' }, faq: { label: 'Questions families ask', short: 'Questions' } },
        home: [['list', { head: ['How we help'] }], ['about', { head: ['Who we are'], tone: 'tint' }], ['area', { head: ['Where we go'] }], ['faq', { head: ['Questions families ask'], max: 5, tone: 'tint' }], ['note', { say: 'Not sure what you need yet? Call and we’ll talk it through.', act: 'call', tone: 'main' }]],
        pages: [
          { id: 'services', nav: 'How we help', head: ['How we help'], parts: [['list', {}], ['area', { head: ['Where we go'], tone: 'tint' }]] },
          { id: 'about', nav: 'About', head: ['Who comes to the house'], parts: [['about', {}], ['people', { head: ['The team'], tone: 'tint' }], ['said', { head: ['What families say'] }]] },
          { id: 'contact', nav: 'Contact', head: ['Talk to us'], parts: [['find', {}], ['faq', { head: ['Questions families ask'], tone: 'tint' }]] }],
        ask: ['Do you do medical care or just help around the house? Is there a license?', 'Which towns do you go to?', 'How do you check the people you send?', 'What does it cost, and is there a least number of hours?', 'Does any insurance or state program pay for it?', 'Who answers the phone, and until when?'] },
      needles: { says: 'Acupuncture', ld: 'MedicalBusiness', listName: 'Prices', top: ['Acupuncture', 'in {town}'], add: [['prices', 0, 1]] } } },

  dentist: {
    says: 'Dentist', pick: 'Dentist', ld: 'Dentist', listName: 'Services', top: ['A dentist', 'in {town}'],
    first: 'call', second: 'book', do: ['docs', 'faq', 'hours', 'directions', 'people'],
    actions: { call: { label: 'Call the office', short: 'Call' }, book: { label: 'Book a visit', short: 'Book' }, docs: { label: 'New patient forms', short: 'Forms' }, faq: { label: 'Insurance we take', short: 'Insurance' }, people: { label: 'Meet the dentist', short: 'Dentist' }, services: { label: 'What we do', short: 'Services' } },
    wants: [['docs', 'Do new patients fill out forms before they come?', 1], ['faq', 'Should it list the insurance you take?', 1], ['book', 'Do patients book online now? Which service?', 0], ['people', 'Do you want everyone in the office on there?', 1], ['emergency', 'Do you see people the same day when a tooth hurts?', 0], ['about', 0, 1], ['prices', 'Any prices, for people with no insurance?', 0], ['gallery', 'Do you have photos of the office? No patients in them.', 0], ['moving', 0, 0]],
    home: [['do', {}], ['list', { head: ['What we do'], max: 8 }], ['hours', { head: ['Office hours'], tone: 'tint' }], ['people', { head: ['Who you’ll see'] }], ['faq', { head: ['Insurance and paying'], max: 5, tone: 'tint' }], ['note', { say: 'Tooth hurts? Call first.', act: 'call', tone: 'main' }], ['find', { head: ['The office'], tone: 'ink' }]],
    pages: [
      { id: 'services', nav: 'What we do', head: ['What we do'], parts: [['list', {}], ['faq', { ...GOOD, tone: 'tint' }]] },
      { id: 'docs', nav: 'New patients', head: ['New here?'], say: 'Print the forms and bring them with your insurance card.', parts: [['docs', {}], ['faq', { head: ['Insurance and paying'], tone: 'tint' }]] },
      { id: 'people', nav: 'The office', head: ['Who you’ll see'], parts: [['people', {}], ['about', { head: ['About the office'], tone: 'tint' }], ['photos', { head: ['Inside'] }]] },
      { id: 'contact', nav: 'Contact', head: ['Reach the office'], say: 'Please don’t email about your health.', parts: [['find', {}], ['hours', { head: ['Office hours'], tone: 'tint' }]] }],
    fill: {},
    guess: { dentist: { 'Every six months': ['Checkups', 'Cleanings', 'X-rays'], Fixing: ['Fillings', 'Crowns', 'Root canals', 'Pulling a tooth'], Looks: ['Whitening'] }, braces: { Braces: ['Braces', 'Clear aligners', 'Retainers'] }, kids: { Kids: ['First visits', 'Checkups', 'Cleanings', 'Sealants', 'Fillings'] } },
    ask: ['What’s the name of the licensed dentist who owns the practice? It has to be on the site.', 'Which insurance do you take right now?', 'Are you taking new patients?', 'Can you send your privacy notice and your new patient forms?', 'What should people do if a tooth hurts when you’re closed?', 'Are you OK with photos of people or a picture of a tooth on the site? There’s an old state law about both.'],
    never: ['painless', 'satisfaction guaranteed, or a promise it works', 'best, gentle, or better than other dentists', 'reviews about how good the dental work is', 'specialist, unless a licensed specialist works there', 'a discount without the full price next to it', 'free, without what’s included and what it’s worth'],
    must: [
      must('An ad of any kind has to name at least one licensed dentist who owns the practice.', '234 CMR 5.18(3)(a)', CMR('200/234005'), { need: 'people', web: 1, why: 'It says “regardless of medium,” so a website counts.' }),
      must('Never “painless,” never better than others, no promise they’ll be happy, and no opinion about how good the work is. So no reviews about the work.', 'M.G.L. c. 112, s. 52A', GL + 'TitleXVI/Chapter112/Section52A'),
      must('A price has to say if more charges can come. A discount has to show the full price. “Free” has to say what’s included and what it’s worth. An offer needs its dates.', 'M.G.L. c. 112, s. 52A and 234 CMR 5.18(2)', CMR('200/234005')),
      NOTICE, PATIENT,
      open('Did the dental board or your lawyer ever tell you that you can’t show a tooth or a person’s photo?', 'The same old law (M.G.L. c. 112, s. 52A) says dentists can’t use signs or printed ads with a picture of a tooth or anyone’s photo. It doesn’t name websites, and nothing was found on how the board sees it now. No moving tooth until the dentist says it’s fine.')],
    types: { dentist: {}, braces: { says: 'Orthodontist', top: ['Braces', 'in {town}'] }, kids: { says: 'Children’s dentist', top: ['A dentist for kids', 'in {town}'] } } },

  homes: {
    says: 'Real estate agent', pick: 'Real estate, rentals', ld: 'RealEstateAgent', listName: 'Services', top: ['Buying or selling', 'in {town}'],
    first: 'call', second: 'homes', do: ['text', 'quote', 'about', 'area', 'email'],
    actions: { homes: { label: 'Homes for sale', short: 'Homes' }, quote: { label: 'What’s my home worth?', short: 'My home' }, area: { label: 'Towns I know', short: 'Towns' }, about: { label: 'About me', short: 'About' }, text: { label: 'Text me', short: 'Text' }, email: { label: 'Email me', short: 'Email' }, call: { label: 'Call me', short: 'Call' } },
    wants: [['homes', 'Do you want your listings on there? Who’ll keep them up to date?', 1], ['quote', 'Do you want people to ask what their home is worth?', 1], ['text', 0, 1], ['area', 'Which towns do you work in? Should it list them?', 1], ['said', 0, 1], ['about', 0, 1], ['faq', 'Do people ask you the same things about buying or selling?', 0], ['people', 'Is there a team to show, or is it just you?', 0], ['moving', 0, 0]],
    home: [['homes', { head: ['For sale now'], max: 6 }], ['about', { head: ['Who you’d work with'], tone: 'tint' }], ['quote', { head: ['Thinking of selling?'], say: 'Send me the address and a good time to call.' }], ['said', SAID], ['area', { head: ['Towns I know'] }], ['find', { head: ['Reach me'], tone: 'ink' }]],
    pages: [
      { id: 'homes', nav: 'Homes', head: ['Homes for sale'], say: 'Want to see one? Call or text.', parts: [['homes', {}], ['area', { head: ['Where I work'], tone: 'tint' }]] },
      { id: 'quote', nav: 'Selling', head: ['Thinking of selling?'], say: 'The address and a good time to call is all I need.', parts: [['quote', {}], ['faq', { head: ['Questions sellers ask'], tone: 'tint' }]] },
      { id: 'about', nav: 'About', head: ['Who you’d work with'], parts: [['about', {}], ['people', { head: ['The team'], tone: 'tint' }], ['said', { head: ['What people say'] }]] },
      { id: 'contact', nav: 'Contact', head: ['Reach me'], parts: [['find', {}], ['hours', { head: ['When to call'], tone: 'tint' }]] }],
    fill: { quote: { ask: ['What’s the address?', 'When are you thinking of selling?', 'When’s a good time to call?'], photos: 0 } },
    guess: { agent: { Selling: ['Pricing your home', 'Photos and listing', 'Showings and offers'], Buying: ['Finding a home', 'Showings', 'Making an offer'] }, rentals: { Owners: ['Finding tenants', 'Collecting rent', 'Repairs'], Tenants: ['Apartments for rent', 'Repair requests'] } },
    ask: ['What’s the exact name of your broker, the way it’s licensed? It has to be on every page.', 'Are you a broker or a salesperson? A salesperson can’t advertise a home in just their own name.', 'Did your broker OK the site?', 'Where do your listings come from, and who changes them when one sells?', 'Which towns do you work in?', 'Can we use the listing photos? Who took them?'],
    never: ['great for families, safe area, or anything about who should live there', 'near a church or a certain school, as a reason to pick it', 'a home that’s already sold, shown as for sale', 'what a home is worth, without looking at it', 'a salesperson’s name alone, without the broker', 'number one agent in town'],
    must: [
      must('Every ad has to name the real estate broker and say it’s a broker. A phone number or an address alone isn’t enough.', '254 CMR 3.00(9)(a)', CMR('200/254003'), { need: 'license', show: 'Name of the licensed broker' }),
      must('A salesperson can’t advertise a home for sale or rent under just their own name.', '254 CMR 3.00(9)(b)', CMR('200/254003'), { why: 'The board’s own questions page says web pages count. That was read through a search, because mass.gov blocks this computer.' }),
      must('A team’s site has to make it clear the team is part of a licensed broker’s office.', 'The board’s questions page on teams', 'https://www.mass.gov/info-details/frequently-asked-questions-real-estate-teams', { sure: 'mostly', web: 1, why: 'Read through a search, because mass.gov blocks this computer.' }),
      must('No words or pictures that say who a home is for or who isn’t welcome.', '254 CMR 3.00(9)(c) and M.G.L. c. 151B, s. 4', CMR('200/254003'))],
    types: {
      agent: {},
      rentals: { says: 'Property manager', top: ['Apartments and rentals', 'in {town}'], first: 'homes', second: 'call', do: ['docs', 'quote', 'email', 'directions'], add: [['homes', 'Do you want what’s for rent on there? Who’ll keep it up to date?', 1], ['quote', 'Do you want tenants to report repairs from the site?', 1], ['docs', 'Is there an application people fill out?', 1]], actions: { homes: { label: 'What’s for rent', short: 'Rentals' }, docs: { label: 'Rental application', short: 'Apply' }, quote: { label: 'Report a repair', short: 'Repairs' }, call: { label: 'Call the office', short: 'Call' }, email: { label: 'Email the office', short: 'Email' }, text: { label: 'Text us', short: 'Text' }, about: { label: 'Who we are', short: 'About' }, area: { label: 'Where we rent', short: 'Towns' } },
        home: [['homes', { head: ['For rent now'], max: 6 }], ['do', {}], ['list', { head: ['What we do'], tone: 'tint' }], ['about', { head: ['Who we are'] }], ['find', { head: ['The office'], tone: 'ink' }]],
        pages: [
          { id: 'homes', nav: 'For rent', head: ['What’s for rent'], parts: [['homes', {}], ['docs', { head: ['Apply for one'], tone: 'tint' }]] },
          { id: 'quote', nav: 'Repairs', head: ['Something broken?'], say: 'The address, the unit and a photo.', parts: [['quote', {}], ['faq', { head: ['Questions tenants ask'], tone: 'tint' }]] },
          { id: 'about', nav: 'About', head: ['Who we are'], parts: [['about', {}], ['list', { head: ['What we do'], tone: 'tint' }], ['people', { head: ['Who you’ll talk to'] }]] },
          { id: 'contact', nav: 'Contact', head: ['Reach the office'], parts: [['find', {}], ['hours', { head: ['Office hours'], tone: 'tint' }]] }],
        fill: { quote: { ask: ['Which address and unit?', 'What’s broken?'], photos: 1 } } } } },

  daycare: {
    says: 'Daycare or preschool', pick: 'Daycare, preschool', ld: 'ChildCare', listName: 'Ages and prices', top: ['Daycare', 'in {town}'],
    first: 'book', second: 'call', do: ['prices', 'hours', 'people', 'docs', 'directions'],
    actions: { book: { label: 'Come visit', short: 'Visit' }, prices: { label: 'Ages and prices', short: 'Ages' }, services: { label: 'Ages and prices', short: 'Ages' }, people: { label: 'Who’s with the kids', short: 'Teachers' }, docs: { label: 'Sign-up forms', short: 'Forms' }, faq: { label: 'What parents ask', short: 'Questions' }, about: { label: 'A day here', short: 'A day here' } },
    wants: [['book', 'Do you want parents to ask for a visit from the site?', 1], ['people', 'Do you want the teachers on there?', 1], ['prices', 'Do you want what it costs on there?', 0], ['faq', 'Are there questions every parent asks?', 1], ['docs', 'Do you have sign-up forms to put on there?', 1], ['gallery', 'Do you have photos of the rooms and the yard? For kids’ faces, each parent has to sign.', 1], ['said', 'Do you want what parents say on there?', 1], ['about', 0, 1], ['moving', 0, 0]],
    home: [['list', { head: ['Ages we take'] }], ['about', { head: ['A day here'], tone: 'tint' }], ['people', { head: ['Who’s with your child'] }], ['photos', { head: ['The rooms and the yard'], max: 6, tone: 'tint' }], ['hours', { head: ['Drop-off and pick-up'] }], ['faq', { head: ['What parents ask'], max: 5, tone: 'tint' }], ['book', { head: ['Come visit'], say: 'Pick a day and we’ll show you around.', tone: 'main' }], ['find', FIND]],
    pages: [
      { id: 'about', nav: 'A day here', head: ['A day here'], parts: [['about', {}], ['photos', { head: ['The rooms and the yard'], tone: 'tint' }]] },
      { id: 'prices', nav: 'Ages and prices', head: ['Ages, days', 'and prices'], parts: [['list', {}], ['hours', { head: ['Drop-off and pick-up'], tone: 'tint' }], ['faq', { head: ['What parents ask'] }]] },
      { id: 'people', nav: 'Teachers', head: ['Who’s with your child'], parts: [['people', {}], ['said', { head: ['What parents say'], tone: 'tint' }]] },
      { id: 'docs', nav: 'Sign up', head: ['Signing up'], say: 'Print these, fill them out and bring them to your visit. Please don’t email them.', parts: [['docs', {}], ['book', { head: ['Come visit first'], tone: 'tint' }]] },
      { id: 'contact', nav: 'Visit', head: ['Come visit'], parts: [['book', {}], ['find', { ...FIND, tone: 'tint' }]] }],
    fill: { book: { what: ['Visit in the morning', 'Visit in the afternoon', 'Call me first'], lead: 2 } },
    guess: { center: { Ages: ['Babies', 'Toddlers', 'Preschool'], Days: ['Full days', 'Part time'] }, home: { Ages: ['Babies', 'Toddlers', 'Preschool'], Days: ['Full days'] }, after: { 'School year': ['After school', 'School vacation days'] } },
    ask: ['What’s your state child care license number? Do you want it on the site?', 'Which ages do you take, and do you have openings right now?', 'What hours, and what happens if a parent is late?', 'What does it cost, and do you take child care vouchers?', 'Which parents signed a yes for photos?', 'Do you run a summer camp?'],
    never: ['a child’s name, face or birthday without a signed yes from a parent', 'openings now, unless it’s true today', 'the safest, the best', 'a form that asks for a child’s name, health or birthday. That stays on paper or in their own app', 'which door is open, who picks up, or when the yard is full of kids'],
    must: [
      must('A child’s photo can’t be used without a written yes from the parent.', '606 CMR 7.04(2)', CMR('600/606007')),
      must('Nobody can run a daycare without a state license.', 'M.G.L. c. 15D, s. 6(a)', GL + 'TitleII/Chapter15D/Section6'),
      open('What’s your license number, and can we show it?', 'No rule was found that puts the number on a website. Showing it is still a good idea.'), { ...CAMP, not: ['home'] }],
    types: { center: {}, home: { says: 'Daycare in a home', top: ['Home daycare', 'in {town}'], on: { people: 0 }, ask: ['Is it OK to show your street address, or just the town?'], never: ['the home address, unless they said yes'] }, after: { says: 'After school care', top: ['After school care', 'in {town}'] } } },

  pets: {
    says: 'Pet groomer', pick: 'Groomer, boarding, pet shop', ld: 'LocalBusiness', listName: 'Prices', top: ['Dog and cat grooming', 'in {town}'],
    first: 'book', second: 'call', do: ['prices', 'faq', 'photos', 'text', 'directions'],
    actions: { book: { label: 'Book a groom', short: 'Book' }, prices: { label: 'Prices by size', short: 'Prices' }, services: { label: 'Prices by size', short: 'Prices' }, faq: { label: 'First visit', short: 'First visit' }, photos: { label: 'Look at them now', short: 'Photos' } },
    wants: [['book', 'Do you want people to ask for a day online?', 1], ['prices', 'Do you want prices by size on there?', 1], ['gallery', 'Do you have photos of the animals?', 1], ['faq', 'What should people know before the first visit, like shots?', 1], ['text', 0, 1], ['beforeafter', 'Any before and after pictures?', 1], ['said', 0, 1], ['about', 0, 1], ['moving', 0, 0]],
    home: [['do', {}], ['list', { head: ['What it costs'], max: 8 }], ['photos', { head: ['Fresh out of the tub'], max: 6, tone: 'tint' }], ['faq', { head: ['Before the first visit'], max: 5 }], ['said', SAID], ['hours', HOURS], ['find', { ...FIND, tone: 'ink' }]],
    pages: [
      { id: 'prices', nav: 'Prices', head: ['What it costs'], parts: [['list', {}], ['faq', { head: ['Before the first visit'], tone: 'tint' }]] },
      { id: 'photos', nav: 'Photos', head: ['Fresh out of the tub'], parts: [['photos', {}], ['beforeafter', { head: ['Before and after'], tone: 'tint' }]] },
      { id: 'contact', nav: 'Visit', head: ['Bring them in'], parts: [['book', {}], ['find', { ...FIND, tone: 'tint' }], ['hours', HOURS], ['about', { head: ['Who’s holding the brush'], tone: 'tint' }]] }],
    fill: { book: { what: ['Bath', 'Bath and haircut', 'Nails', 'Something else'], lead: 1 } },
    guess: { groomer: { Grooming: ['Bath and brush', 'Bath and haircut', 'Nail trim', 'Ear cleaning'] }, boarding: { Stays: ['Overnight stays', 'Dog daycare'] }, petshop: { 'We carry': ['Dog food', 'Cat food', 'Treats', 'Toys', 'Leashes and collars'] }, trainer: { Training: ['Puppy training', 'Leash manners', 'One on one'] }, walker: { 'While you’re out': ['Dog walks', 'Pet sitting', 'Feeding visits'] } },
    ask: ['What does it cost by size, and what makes it cost more?', 'Which shots do they need, and do you want to see proof?', 'Do you take cats? Big dogs? Nervous ones?', 'Do animals stay with you for the day or overnight? Then we need to know you have a kennel license from the town.', 'Do you take walk-ins for nails?', 'Is it OK with the owners to show their pets?'],
    never: ['vet approved or stress free', 'certified groomer, unless they have it', 'an owner’s name with their pet’s photo, unless they said yes', 'any health claim about a food or a shampoo'],
    must: [
      must('A shop that sells animals has to show its state pet shop license number on its website.', '330 CMR 12.02(8)', CMR('300/330012'), { web: 1, for: ['petshop'], show: 'Massachusetts pet shop license number', need: 'license', why: 'It’s for sites that offer an animal for sale. A shop with only food and toys can skip it.' }),
      must('Boarding, dog daycare and training for pay needs a kennel license from the town.', 'M.G.L. c. 140, s. 137A and the state’s Ollie’s Law slides', GL + 'TitleXX/Chapter140/Section137A', { sure: 'mostly', for: ['boarding', 'trainer'], why: 'The law was read. That it covers daycare and training came from state slides, read through a search. No rule was found about ads.' }),
      open('Has anything changed about a license for groomers?', 'No state license for groomers was found. Bills to make one were filed in 2015, 2021 and 2023, and none was seen to pass.', { for: ['groomer', ''] })],
    types: {
      groomer: {},
      boarding: { says: 'Boarding and pet daycare', listName: 'Rates', top: ['Pet boarding', 'in {town}'], do: ['prices', 'faq', 'photos', 'docs', 'directions'], on: { beforeafter: 0 }, actions: { book: { label: 'Ask for dates', short: 'Dates' }, prices: { label: 'What a night costs', short: 'Rates' }, services: { label: 'What a night costs', short: 'Rates' }, faq: { label: 'What to pack', short: 'What to pack' }, docs: { label: 'First stay form', short: 'Form' }, photos: { label: 'Where they sleep', short: 'Rooms' } }, add: [['docs', 'Is there a form before the first stay?', 1]],
        home: [['do', {}], ['photos', { head: ['Where they sleep and play'], max: 6 }], ['list', { head: ['What a stay costs'], tone: 'tint' }], ['about', { head: ['Who’s with them'] }], ['faq', { head: ['Before the first stay'], max: 5, tone: 'tint' }], ['hours', { head: ['Drop-off and pick-up'] }], ['find', { ...FIND, tone: 'ink' }]],
        pages: [
          { id: 'prices', nav: 'Rates', head: ['What a stay costs'], parts: [['list', {}], ['hours', { head: ['Drop-off and pick-up'], tone: 'tint' }]] },
          { id: 'photos', nav: 'The place', head: ['Where they sleep', 'and play'], parts: [['photos', {}], ['about', { head: ['Who’s with them'], tone: 'tint' }]] },
          { id: 'faq', nav: 'First stay', head: ['Before the first stay'], parts: [['faq', {}], ['docs', { head: ['Fill this out first'], tone: 'tint' }]] },
          { id: 'contact', nav: 'Ask for dates', head: ['Going away?'], parts: [['book', {}], ['find', { ...FIND, tone: 'tint' }]] }], fill: { book: { what: ['One night', 'A few nights', 'A week or more', 'Daycare'], lead: 2 } } },
      petshop: { says: 'Pet shop', ld: 'PetStore', listName: 'What we carry', top: ['Food, toys and treats', 'in {town}'], first: 'directions', second: 'call', do: ['services', 'hours', 'photos', 'facebook'], on: { book: 0, prices: 0, beforeafter: 0, faq: 0 }, actions: { directions: { label: 'Come by', short: 'Find us' }, services: { label: 'What we carry', short: 'In store' }, photos: { label: 'In the shop', short: 'Photos' } },
        home: [['do', {}], ['hours', { ...HOURS, tone: 'tint' }], ['list', { head: ['What we carry'] }], ['photos', { head: ['In the shop'], max: 6 }], ['about', { head: ['Who runs it'], tone: 'tint' }], ['find', { ...FIND, tone: 'ink' }]],
        pages: [
          { id: 'services', nav: 'In store', head: ['What we carry'], say: 'Looking for something? Call and we’ll check the shelf.', parts: [['list', {}], ['photos', { head: ['In the shop'], tone: 'tint' }]] },
          { id: 'about', nav: 'About', head: ['Who runs it'], parts: [['about', {}], ['people', { head: ['Who’s in the shop'], tone: 'tint' }]] },
          { id: 'contact', nav: 'Visit', head: ['Come by'], parts: [['find', {}], ['hours', { ...HOURS, tone: 'tint' }]] }], ask: ['Do you sell any animals? Then we need your state pet shop license number.'] },
      trainer: { says: 'Dog trainer', top: ['Dog training', 'in {town}'], on: { beforeafter: 0 }, actions: { book: { label: 'Ask about training', short: 'Start' }, prices: { label: 'What it costs', short: 'Prices' }, photos: { label: 'Dogs we’ve trained', short: 'Photos' } }, fill: { book: { what: ['Puppy', 'Pulls on the leash', 'Barks or jumps', 'Something else'], lead: 1 } } },
      walker: { says: 'Dog walker', top: ['Dog walks and visits', 'in {town}'], do: ['prices', 'area', 'text', 'faq'], on: { beforeafter: 0 }, add: [['area', 0, 1]], actions: { book: { label: 'Ask for a walk', short: 'Ask' }, prices: { label: 'What it costs', short: 'Prices' }, photos: { label: 'Dogs we walk', short: 'Photos' }, area: { label: 'Where we go', short: 'Towns' } }, fill: { book: { what: ['Daily walks', 'Visits while we’re away', 'Just once'], lead: 1 } } } } },

  food: {
    says: 'Restaurant', pick: 'Restaurant, cafe, bakery', ld: 'Restaurant', listName: 'Menu', top: ['Come hungry'],
    first: 'menu', second: 'order', do: ['call', 'hours', 'directions', 'photos', 'facebook'],
    actions: { menu: { label: 'See the menu', short: 'Menu' }, services: { label: 'See the menu', short: 'Menu' }, order: { label: 'Order online', short: 'Order' }, book: { label: 'Book a table', short: 'Table' }, quote: { label: 'Ask about catering', short: 'Catering' } },
    wants: [['order', 'Do you do takeout? Do people order online now, and with who?', 1], ['prices', 'Should the menu show prices?', 1], ['gallery', 'Do you have good photos of the food?', 1], ['book', 'Do you take reservations?', 0], ['quote', 'Do you cater, or do big orders?', 0], ['said', 0, 1], ['about', 0, 1], ['moving', 'Want one dish that moves on the front page? It costs extra.', 0]],
    home: [['do', {}], ['hours', { ...HOURS, tone: 'tint' }], ['list', { head: ['The menu'], say: ALLERGY, max: 8 }], ['photos', { head: ['From the kitchen'], max: 6 }], ['said', SAID], ['about', { head: ['Who’s cooking'] }], ['find', { ...FIND, tone: 'ink' }]],
    pages: [
      { id: 'menu', nav: 'Menu', head: ['The menu'], say: ALLERGY, parts: [['list', {}], ['order', { head: ['Take it home'], tone: 'main' }]] },
      { id: 'about', nav: 'About', head: ['Who’s cooking'], parts: [['about', {}], ['photos', { head: ['From the kitchen'], tone: 'tint' }], ['said', { head: ['What people say'] }]] },
      { id: 'contact', nav: 'Visit', head: ['Come eat'], parts: [['find', {}], ['hours', { ...HOURS, tone: 'tint' }], ['book', { head: ['Book a table'] }], ['quote', { head: ['Feeding a crowd?'], tone: 'tint' }]] }],
    fill: { order: { how: 'call' }, quote: { ask: ['What day?', 'How many people?', 'Pick up, or should we bring it?'], photos: 0 }, book: { what: ['2 people', '3 or 4', '5 or 6', 'More'], lead: 0 } },
    guess: {
      restaurant: { Menu: ['Starters', 'Salads', 'Mains', 'Desserts', 'Drinks'] },
      pizza: { Pizza: ['Small cheese', 'Large cheese', 'Toppings'], 'Subs and more': ['Hot subs', 'Cold subs', 'Calzones', 'Salads'], Sides: ['French fries', 'Drinks'] },
      sandwich: { Sandwiches: ['Hot sandwiches', 'Cold sandwiches'], Sides: ['French fries', 'Onion rings', 'Soup', 'Drinks'] },
      diner: { Breakfast: ['Eggs any style', 'Pancakes', 'French toast', 'Omelets', 'Home fries'], Lunch: ['Burgers', 'Sandwiches', 'Soup'], Drinks: ['Coffee', 'Juice'] },
      cafe: { Drinks: ['Coffee', 'Iced coffee', 'Lattes', 'Tea'], Food: ['Muffins', 'Bagels', 'Breakfast sandwiches'] },
      bakery: { 'In the case': ['Cookies', 'Cupcakes', 'Pastries', 'Bread'], 'Made to order': ['Birthday cakes'] },
      icecream: { Scoops: ['Cones', 'Cups', 'Sundaes', 'Frappes'], Extras: ['Toppings'] },
      bar: { Food: ['Wings', 'Burgers', 'Fries'], Drinks: ['Draft beer', 'Bottles and cans', 'Mixed drinks'] },
      caterer: { 'We feed': ['Birthdays', 'Weddings', 'Office lunches', 'Funerals'] },
      truck: { 'From the window': ['Lunch', 'Drinks'], 'Book us': ['Parties', 'Company lunches'] } },
    ask: ['What’s today’s menu, with today’s prices?', 'What do you take cards with: Toast, Square, Clover? Is there an order link?', 'Is the kitchen open as late as the doors are?', 'What do people come for? What should the first photo be?', 'Do you deliver, and how far?', 'Do you serve anything raw or cooked to order? Send the line that’s on your printed menu.'],
    never: ['gluten free, vegan, halal or kosher, unless they said so for that dish', 'free drinks, happy hour or cheap drink deals', 'fresh, homemade or local, unless it’s true for that dish', 'an old price', 'the best pizza in town', 'a picture of food they don’t serve'],
    must: [
      must('Menus have to say: “Before placing your order, please inform your server if a person in your party has a food allergy.”', 'M.G.L. c. 140, s. 6B and 105 CMR 590.011(C)(2)', CMR('100/105590'), { sure: 'mostly', why: 'The rule is for printed menus and menu boards. It doesn’t name websites, so we put it on every menu page anyway.' }),
      must('A place with a license to serve drinks can’t advertise free drinks, cheaper drinks at some hours, or all you can drink.', '204 CMR 4.03', CMR('200/204004')),
      open('Do you serve anything raw or undercooked, like oysters, or burgers cooked to order?', 'Menus usually carry a warning line about that. The rule comes from the federal food code and wasn’t read here.')],
    types: {
      restaurant: { second: 'book', do: ['call', 'order', 'hours', 'directions', 'photos'], on: { book: 1 }, top: ['Dinner', 'in {town}'] },
      pizza: { says: 'Pizza place', first: 'order', second: 'menu', top: ['Pizza and subs', 'in {town}'], home: [['do', {}], ['list', { head: ['The menu'], say: ALLERGY, max: 10 }], ['order', { head: ['Order for pick-up'], tone: 'main' }], ['hours', { ...HOURS, tone: 'tint' }], ['photos', { head: ['From the oven'], max: 6 }], ['said', SAID], ['find', { ...FIND, tone: 'ink' }]], ask: ['What sizes, and what does each topping cost on each one?'] },
      sandwich: { says: 'Sandwich shop', first: 'order', second: 'menu', top: ['Sandwiches', 'in {town}'] },
      diner: { says: 'Diner', second: 'call', do: ['hours', 'directions', 'photos', 'order', 'facebook'], top: ['Breakfast and lunch', 'in {town}'], ask: ['Is breakfast all day? When does the grill close?'] },
      cafe: { says: 'Cafe', ld: 'CafeOrCoffeeShop', top: ['Coffee', 'in {town}'] },
      bakery: { says: 'Bakery', ld: 'Bakery', listName: 'What’s in the case', top: ['A bakery', 'in {town}'], second: 'call', do: ['quote', 'hours', 'directions', 'photos', 'instagram'], on: { order: 0 }, add: [['quote', 'Do you want people to ask for a cake from the site?', 1]], actions: { menu: { label: 'What’s in the case', short: 'In the case' }, quote: { label: 'Order a cake', short: 'Cakes' } },
        home: [['do', {}], ['photos', { head: ['In the case'], max: 6 }], ['list', { head: ['What we bake'], say: ALLERGY, max: 10, tone: 'tint' }], ['quote', { head: ['Order a cake'], say: 'Tell us the day and how many people.' }], ['hours', { ...HOURS, tone: 'tint' }], ['find', { ...FIND, tone: 'ink' }]],
        pages: [
          { id: 'menu', nav: 'In the case', head: ['What we bake'], say: ALLERGY, parts: [['list', {}], ['photos', { head: ['In the case'], tone: 'tint' }]] },
          { id: 'quote', nav: 'Cakes', head: ['Order a cake'], say: 'The day, how many people and what it should say.', parts: [['quote', {}], ['faq', { head: ['About cakes'], tone: 'tint' }]] },
          { id: 'contact', nav: 'Visit', head: ['Come by'], parts: [['find', {}], ['hours', { ...HOURS, tone: 'tint' }], ['about', { head: ['Who’s baking'] }]] }],
        fill: { quote: { ask: ['What day do you need it?', 'How many people?', 'What should it say?'], photos: 1 } }, ask: ['How many days ahead do you need for a cake?'] },
      icecream: { says: 'Ice cream shop', ld: 'IceCreamShop', top: ['Ice cream', 'in {town}'], second: 'directions', do: ['hours', 'call', 'photos', 'facebook', 'instagram'], on: { order: 0 }, ask: ['Are you open all year? When do you open and close for the season?'] },
      bar: { says: 'Bar', ld: 'BarOrPub', top: ['A bar', 'in {town}'], second: 'directions', do: ['hours', 'call', 'photos', 'facebook'], on: { order: 0 } },
      caterer: { says: 'Caterer', ld: 'FoodEstablishment', top: ['Catering', 'in {town}'], first: 'quote', second: 'call', do: ['menu', 'photos', 'area', 'instagram'], on: { order: 0, prices: 0 }, add: [['quote', 'Do you want people to ask about a date from the site?', 1], ['area', 'How far do you go? Should it list the towns?', 1]], actions: { quote: { label: 'Ask about a date', short: 'Dates' }, menu: { label: 'What we make', short: 'Menus' }, area: { label: 'Where we go', short: 'Towns' } },
        home: [['photos', { head: ['Our food'], max: 6 }], ['list', { head: ['What we make'], say: ALLERGY, max: 10, tone: 'tint' }], ['quote', { head: ['What’s the occasion?'], say: 'The day, the place and how many people.' }], ['said', SAID], ['area', { head: ['Where we go'] }], ['about', { head: ['Who’s cooking'], tone: 'tint' }]],
        pages: [
          { id: 'menu', nav: 'Menus', head: ['What we make'], say: ALLERGY, parts: [['list', {}], ['note', { say: 'Want something that isn’t here? Ask.', act: 'quote', tone: 'main' }]] },
          { id: 'photos', nav: 'Photos', head: ['Our food'], parts: [['photos', {}], ['said', SAID]] },
          { id: 'quote', nav: 'Ask about a date', head: ['What’s the occasion?'], parts: [['quote', {}], ['area', { head: ['Where we go'], tone: 'tint' }], ['about', { head: ['Who’s cooking'] }]] }], fill: { quote: { ask: ['What day and where?', 'How many people?', 'What’s the occasion?'], photos: 0 } } },
      truck: { says: 'Food truck', ld: 'FoodEstablishment', top: ['Find the truck'], second: 'directions', do: ['hours', 'quote', 'call', 'instagram'], on: { order: 0 }, add: [['quote', 'Can people book the truck for a party?', 1]], actions: { quote: { label: 'Book the truck', short: 'Book us' }, directions: { label: 'Find the truck', short: 'Find us' }, hours: { label: 'Open today?', short: 'Open?' } }, ask: ['Where are you each day, and where do you post it when it changes?'] } } },

  shop: {
    says: 'Shop', pick: 'Store, office, anything else', ld: 'Store', listName: 'What we carry', top: ['Come on in'],
    first: 'directions', second: 'call', do: ['hours', 'services', 'photos', 'facebook', 'instagram'],
    actions: { directions: { label: 'Come by', short: 'Find us' }, services: { label: 'What we carry', short: 'In store' }, order: { label: 'Shop online', short: 'Shop' }, photos: { label: 'In the shop', short: 'Photos' }, quote: { label: 'Ask if we have it', short: 'Ask' } },
    wants: [['gallery', 'Do you have photos of the shop and what you sell?', 1], ['order', 'Do you sell online now? Where?', 0], ['prices', 'Do you want prices on there?', 0], ['quote', 'Do you want people to ask if you have something?', 1], ['said', 0, 1], ['about', 0, 1], ['people', 0, 0], ['moving', 0, 0]],
    home: [['do', {}], ['hours', { ...HOURS, tone: 'tint' }], ['photos', { head: ['In the shop'], max: 6 }], ['list', { head: ['What we carry'] }], ['about', { head: ['Who runs it'], tone: 'tint' }], ['said', { head: ['What people say'] }], ['find', { ...FIND, tone: 'ink' }]],
    pages: [
      { id: 'services', nav: 'In store', head: ['What we carry'], say: 'Looking for something? Call and we’ll check.', parts: [['list', {}], ['photos', { head: ['In the shop'], tone: 'tint' }], ['quote', { head: ['Ask if we have it'] }]] },
      { id: 'about', nav: 'About', head: ['Who runs it'], parts: [['about', {}], ['people', { head: ['Who’s behind the counter'], tone: 'tint' }]] },
      { id: 'contact', nav: 'Visit', head: ['Come by'], parts: [['find', {}], ['hours', { ...HOURS, tone: 'tint' }]] }],
    fill: { quote: { ask: ['What are you looking for?'], photos: 1 } },
    guess: {
      store: {}, clothes: { 'We carry': ['Tops', 'Dresses', 'Pants', 'Shoes and bags', 'Jewelry'] }, gifts: { 'We carry': ['Cards', 'Candles', 'Mugs', 'Baby gifts'] }, flowers: { Flowers: ['Birthdays', 'Weddings', 'Funerals', 'Plants'] }, jewelry: { Jewelry: ['Rings', 'Necklaces', 'Earrings', 'Watches'], Repairs: ['Ring sizing', 'Watch batteries'] },
      liquor: { 'We carry': ['Beer', 'Wine', 'Liquor', 'Mixers', 'Ice'] }, corner: { 'We carry': ['Drinks', 'Snacks', 'Milk and bread', 'Coffee'] }, cars: { Cars: ['Used cars', 'Trade-ins'] },
      insurance: { Insurance: ['Car', 'Home', 'Renters', 'Business'] }, taxes: { 'For you': ['Personal taxes'], 'For your business': ['Business taxes', 'Bookkeeping', 'Payroll'] }, office: {},
      cleaners: { 'We clean': ['Dry cleaning', 'Shirts', 'Hems and repairs'] }, fixit: {}, print: { 'We make': ['Business cards', 'Signs and banners', 'Flyers', 'Shirts'] }, photo: { Photos: ['Families', 'Portraits', 'Weddings', 'Events'] }, stay: {} },
    ask: ['What do people come in for the most?', 'What are the hours, and do they change in the summer or around the holidays?', 'Do you sell online now? Where?', 'Can you send photos of the front, the inside and your best sellers?', 'Where do people park?', 'Do you need a license for what you do? Does the number go in ads?'],
    never: ['a sale price without the real price before', 'in stock, unless someone keeps it up to date', 'a brand’s logo, unless they’re allowed to use it', 'handmade or local, unless it is'],
    must: [
      must('A sale or “you save” price has to be measured against a real price.', '940 CMR 6.05', CMR('900/940006'), { not: ['insurance', 'taxes', 'office'] }),
      open('Does your board or the state want a license number or a line of small print on your website?', 'Insurance, taxes, car sales, liquor, money advice, rentals and lodging each have rules that weren’t read.', { for: ['insurance', 'taxes', 'office', 'cars', 'liquor', 'stay'] })],
    types: {
      store: {}, clothes: { says: 'Clothing store', ld: 'ClothingStore', actions: { services: { label: 'What just came in', short: 'New' } } }, gifts: { says: 'Gift shop' }, jewelry: { says: 'Jewelry store', ld: 'JewelryStore' }, corner: { says: 'Corner store', ld: 'ConvenienceStore', on: { about: 0 } }, liquor: { says: 'Liquor store', ld: 'LiquorStore' },
      flowers: { says: 'Florist', ld: 'Florist', listName: 'Flowers', top: ['Flowers', 'in {town}'], first: 'order', second: 'call', do: ['services', 'quote', 'hours', 'directions', 'instagram'], on: { order: 1, prices: 1 }, actions: { order: { label: 'Send flowers', short: 'Order' }, services: { label: 'Flowers', short: 'Flowers' }, quote: { label: 'Ask about an event', short: 'Events' } }, fill: { order: { how: 'call' }, quote: { ask: ['What’s it for?', 'What day?', 'What do you have in mind?'], photos: 1 } }, ask: ['Do you deliver? Which towns, what does it cost and how late can they order?'] },
      cars: { says: 'Car dealer', ld: 'AutoDealer', listName: 'Cars on the lot', top: ['Used cars', 'in {town}'], first: 'call', second: 'services', do: ['directions', 'hours', 'quote', 'facebook'], actions: { services: { label: 'Cars on the lot', short: 'Cars' }, quote: { label: 'Ask about a car', short: 'Ask' }, photos: { label: 'The lot', short: 'Photos' } }, ask: ['Where are your cars listed now? Who takes one down when it sells?'] },
      insurance: { says: 'Insurance office', ld: 'InsuranceAgency', like: 'office', top: ['Car and home insurance', 'in {town}'], second: 'quote', do: ['services', 'faq', 'directions', 'hours'], add: [['quote', 'Do you want people to ask for a quote from the site?', 1], ['faq', 'Do people ask how to file a claim? Should the numbers be on there?', 1]], actions: { quote: { label: 'Ask for a quote', short: 'Quote' }, services: { label: 'What we cover', short: 'Insurance' }, faq: { label: 'File a claim', short: 'Claims' } }, fill: { quote: { ask: ['What do you want covered?', 'When does your old policy run out?', 'When’s a good time to call?'], photos: 0 } }, ask: ['Which companies do you sell for? Can we use their names?', 'What number does each company use for claims?'], never: ['a form that asks for a birthday, a driver’s license or a social security number', 'you’ll save money'] },
      taxes: { says: 'Accountant', ld: 'AccountingService', like: 'office', top: ['Taxes and bookkeeping', 'in {town}'], second: 'book', do: ['services', 'docs', 'directions', 'hours'], add: [['book', 'Do you want people to ask for a time from the site?', 1], ['docs', 'Is there a list of what to bring?', 1]], actions: { book: { label: 'Ask for a time', short: 'Book' }, docs: { label: 'What to bring', short: 'Checklist' } }, fill: { book: { what: ['Personal taxes', 'Business taxes', 'Bookkeeping'], lead: 1 } }, ask: ['Are you a CPA? Use the exact title on your license.'], never: ['a bigger refund', 'CPA, unless they are one', 'a form that asks for a social security number or tax papers'],
        home: [['do', {}], ['list', { head: ['What we do'] }], ['about', { head: ['Who does your taxes'], tone: 'tint' }], ['docs', { head: ['What to bring'] }], ['hours', { head: ['Office hours'], tone: 'tint' }], ['book', { head: ['Ask for a time'] }], ['find', { head: ['The office'], tone: 'ink' }]] },
      office: { says: 'Office', ld: 'LocalBusiness', listName: 'What we do', top: ['Here to help', 'in {town}'], first: 'call', second: 'email', do: ['services', 'about', 'directions', 'hours'], add: [['quote', 'Do you want people to send a question from the site?', 1]], actions: { directions: { label: 'Find the office', short: 'Find us' }, services: { label: 'What we do', short: 'Services' }, about: { label: 'Who we are', short: 'About' }, quote: { label: 'Ask a question', short: 'Ask' } }, on: { gallery: 0, people: 1 }, fill: { quote: { ask: ['What do you need help with?', 'When’s a good time to call?'], photos: 0 } },
        home: [['list', { head: ['What we do'] }], ['about', { head: ['Who we are'], tone: 'tint' }], ['people', { head: ['Who you’ll talk to'] }], ['quote', { head: ['Ask a question'], tone: 'tint' }], ['hours', { head: ['Office hours'] }], ['find', { head: ['The office'], tone: 'ink' }]],
        pages: [
          { id: 'services', nav: 'What we do', head: ['What we do'], parts: [['list', {}], ['faq', { head: ['Common questions'], tone: 'tint' }]] },
          { id: 'about', nav: 'Who we are', head: ['Who you’ll talk to'], parts: [['about', {}], ['people', { head: ['Everyone here'], tone: 'tint' }]] },
          { id: 'contact', nav: 'Contact', head: ['Reach the office'], parts: [['find', {}], ['hours', { head: ['Office hours'], tone: 'tint' }], ['quote', { head: ['Ask a question'] }], ['docs', { head: ['Papers'], tone: 'tint' }]] }] },
      cleaners: { says: 'Dry cleaner', ld: 'DryCleaningOrLaundry', listName: 'Prices', top: ['Dry cleaning', 'in {town}'], on: { prices: 1, quote: 0 }, actions: { services: { label: 'What it costs', short: 'Prices' } }, ask: ['In by when, out by when?'] },
      fixit: { says: 'Repair shop', ld: 'LocalBusiness', listName: 'Repairs', top: ['We fix it', 'in {town}'], first: 'quote', second: 'call', do: ['services', 'hours', 'directions', 'text'], on: { prices: 1 }, add: [['quote', 'Do you want people to send a photo of what’s broken?', 1]], actions: { quote: { label: 'Send a photo', short: 'Photo' }, services: { label: 'What we fix', short: 'Repairs' } }, fill: { quote: { ask: ['What is it?', 'What’s wrong with it?'], photos: 1 } } },
      print: { says: 'Print and sign shop', ld: 'LocalBusiness', listName: 'What we make', top: ['Printing and signs', 'in {town}'], first: 'quote', second: 'call', do: ['photos', 'services', 'email', 'directions'], add: [['quote', 'Do you want people to ask for a price from the site?', 1]], actions: { quote: { label: 'Get a price', short: 'Price' }, services: { label: 'What we make', short: 'Products' }, photos: { label: 'Our work', short: 'Our work' } }, fill: { quote: { ask: ['What do you need, and how many?', 'What size and colors?', 'When do you need it?'], photos: 1 } } },
      photo: { says: 'Photographer', ld: 'LocalBusiness', listName: 'Prices', top: ['Photos', 'in {town}'], first: 'quote', second: 'call', do: ['photos', 'prices', 'about', 'instagram'], on: { prices: 1 }, add: [['quote', 'Do you want people to ask about a date from the site?', 1]], actions: { quote: { label: 'Ask about a date', short: 'Dates' }, photos: { label: 'See the photos', short: 'Photos' }, prices: { label: 'What it costs', short: 'Prices' } },
        home: [['photos', { head: ['Lately'], max: 12 }], ['about', { head: ['Who’s behind the camera'], tone: 'tint' }], ['list', { head: ['What it costs'] }], ['said', SAID], ['quote', { head: ['Ask about a date'], tone: 'main' }]],
        pages: [
          { id: 'photos', nav: 'Photos', head: ['The photos'], parts: [['photos', {}]] },
          { id: 'prices', nav: 'Prices', head: ['What it costs'], parts: [['list', {}], ['faq', { ...GOOD, tone: 'tint' }]] },
          { id: 'contact', nav: 'Contact', head: ['Ask about a date'], parts: [['quote', {}], ['about', { head: ['Who’s behind the camera'], tone: 'tint' }]] }], fill: { quote: { ask: ['What’s it for?', 'What day and where?'], photos: 0 } } },
      stay: { says: 'Inn, storage or rentals', ld: 'LocalBusiness', listName: 'Rates', top: ['Rentals', 'in {town}'], first: 'call', second: 'book', do: ['services', 'photos', 'directions', 'hours'], on: { prices: 1, quote: 0 }, add: [['book', 'Do people reserve online now? Where?', 0]], actions: { services: { label: 'Rates', short: 'Rates' }, prices: { label: 'Rates', short: 'Rates' }, book: { label: 'Ask for dates', short: 'Dates' } } } } },
};

const row = ([id, ask, on]) => ({ id, ask: ask || YES[id], on });
for (const k of Object.values(K)) k.wants = k.wants.map(row);
export default K;

// which section each yes or no takes off. '' = no section, it changes something else: prices (show them in the list), emergency (call comes first), text (the text button)
export const WANTS = { gallery: 'photos', moving: 'piece', prices: '', emergency: '', text: '', ...Object.fromEntries(['book', 'quote', 'order', 'classes', 'beforeafter', 'area', 'people', 'about', 'faq', 'said', 'homes', 'docs'].map(x => [x, x])) };

// ---------- messy words in, kind out ----------
// [kind, type, how it's written, how sure that makes us]. The most sure kind wins, and the first one said wins a tie
const RULES = [
  ['doctor', 'vet', /\b(vets?|vet[re]*[rie]*n\w*|animal (hospital|clinic)|(pet|cat|dog) (hospital|clinic|doctor))\b/, 9], ['doctor', 'chiro', /\bch[iy]ro\w*/, 6], ['doctor', 'physical', /\b(physical therap\w*|physio\w*)\b/, 7], ['doctor', 'eye', /\b(eye ?(doctor|care|exams?|glasses|clinic)|optom\w*|optic(al|ian)s?|ophthal\w*|eyeglass\w*|contact lens\w*|vision)\b/, 5],
  ['doctor', 'therapy', /\b(therap(y|ists?)|couns[ei]l+\w*|psych\w*|mental health|social worker)\b/, 4], ['doctor', 'kids', /\bpa?ediatric(s|ian\w*)?\b/, 4], ['doctor', 'foot', /\b(podiatr\w*|foot doctor)\b/, 6], ['doctor', 'skin', /\b(dermatolog\w*|skin doctor)\b/, 6], ['doctor', 'needles', /\bac+up\w*/, 5],
  ['doctor', 'homecare', /\b(home ?care|senior (living|care)|elder ?(care|ly)|assisted living|nursing home|home health|caregivers?|hospice)\b/, 6], ['doctor', 'doctor', /\b(doctors?|dr|physicians?|medical|clinic|family practice|primary care|urgent care|md)\b/, 3],
  ['dentist', 'braces', /\b(orthodon\w*|braces|invisalign)\b/, 7], ['dentist', 'dentist', /\b(dent(al|ists?|istry|est)|denists?|teeth|tooth|endodon\w*|periodon\w*|dentures?|oral surg\w*)\b/, 6],
  ['lawyer', 'family', /\b(divorces?|custody|family law\w*)\b/, 6], ['lawyer', 'injury', /\b(personal injury|injury (law\w*|attorn\w*)|accident lawyer)\b/, 6], ['lawyer', 'estate', /\b(wills|trusts|probate|estate plan\w*|elder law)\b/, 5], ['lawyer', 'criminal', /\b(criminal|oui|dui)\b/, 5], ['lawyer', 'immigration', /\bimmigration\b/, 5], ['lawyer', 'house', /\b(closings|conveyanc\w*|real estate (law\w*|attorn\w*))\b/, 5], ['lawyer', 'business', /\bbusiness (law\w*|attorn\w*)\b/, 5],
  ['lawyer', '', /\b(lawy?ers?|laywers?|attorn\w*|law (office|firm|practice|group)s?|esq|legal|paralegal)\b/, 7],
  ['pets', 'groomer', /\b(groom+(ers?|ing)?|gro+ming|(dog|pet|cat) wash)\b/, 6], ['pets', 'boarding', /\b(kennels?|(dog|pet|cat|doggy|doggie|puppy) (day ?care|boarding|hotel|inn|resort)|pet sitt\w*)\b/, 7], ['pets', 'trainer', /\b(dog|puppy|obedience) train\w*/, 7], ['pets', 'walker', /\bdog walk\w*/, 7], ['pets', 'petshop', /\b((pet|aquarium|reptile) (shop|store|suppl\w*|food)|petshop)\b/, 7], ['pets', '', /\b(dogs?|cats?|pets?|pupp(y|ies)|pooch\w*|paws?|animals?|doggy|doggie)\b/, 4],
  ['daycare', 'after', /\bafter ?school\b/, 4], ['daycare', 'home', /\b(home daycare|family (child ?care|day ?care)|(watch|babysit)\w* kids|babysit\w*)\b/, 6], ['daycare', 'center', /\b(day ?care|pre-?school|child ?care|nursery school|early (learning|education|childhood)|pre-?k|montessori|learning center)\b/, 5],
  ['homes', 'rentals', /\b(property manage\w*|landlords?|apartments?|rental propert\w*)\b/, 5], ['homes', 'agent', /\b(real ?estate|realtors?|realty|relators?|sell(ing)? (houses|homes)|homes for sale)\b/, 5],
  ['classes', 'yoga', /\b(yoga|pilates|barre)\b/, 5], ['classes', 'dance', /\b(danc(e|ing|ers?)|ballet|zumba)\b/, 5], ['classes', 'martial', /\b(martial arts?|karate|tae ?kwon ?do|jiu.?jit\w*|judo|kung ?fu|bjj|mma|kick ?box\w*|boxing|dojo|self.?defense)\b/, 5], ['classes', 'gymnastics', /\b(gymnast\w*|tumbling|cheer(leading)?)\b/, 5], ['classes', 'swim', /\bswim\w*/, 4], ['classes', 'trainer', /\b(personal train\w*|trainer)\b/, 4], ['classes', 'gym', /\b(gyms?|fitness|cross ?fit|workouts?|weight ?lifting|spin class(es)?)\b/, 4],
  ['classes', 'music', /\b(music (school|lessons?|teacher|studio|classes)|(piano|guitar|drum|violin|voice|singing|vocal)s? (lessons?|teacher|classes)|teach\w* (piano|guitar|drums|violin|music|singing))\b/, 6], ['classes', 'tutor', /\btutor\w*/, 5], ['classes', 'art', /\b((art|pottery|paint(ing)?|ceramics?) (class(es)?|school|lessons?)|paint (and|n|&) sip)\b/, 6], ['classes', '', /\b(class(es)?|lessons?|driving school)\b/, 3],
  ['salon', 'barber', /\b(barb[ea]r\w*|fades?|shaves?)\b/, 6], ['salon', 'nails', /\b(nails?|manicur\w*|pedicur\w*|mani|pedi)\b/, 5], ['salon', 'lashes', /\b((eye)?lash(es)?|(eye)?brows?|microblad\w*)\b/, 5], ['salon', 'massage', /\bmassages?\b/, 5], ['salon', 'tattoo', /\b(tat+oo?s?|pierc\w*)\b/, 6], ['salon', 'tan', /\b(tanning|spray tans?)\b/, 5], ['salon', 'spa', /\b(spas?|facials?|wax(ing)?|a?estheti\w*|skin ?care)\b/, 4], ['salon', 'hair', /\b(hair\w*|salons?|stylists?|cuts? (and|n|&) colou?r|blow ?outs?|braid\w*)\b/, 5], ['salon', '', /\b(beauty|cosmetolog\w*|make-?up)\b/, 4],
  ['garage', 'towing', /\b(tow(ing|s)?|roadside|wrecker)\b/, 7], ['garage', 'body', /\b((auto ?)?body ?(shop|work)|auto ?body|col+is+ion|dents?|(auto|car) paint\w*)\b/, 7], ['garage', 'glass', /\b((auto|car) glass|windshields?)\b/, 7], ['garage', 'tires', /\b(tires?|wheels?|alignments?)\b/, 5], ['garage', 'detail', /\b((car|auto) (wash\w*|detail\w*|clean\w*)|detail(ing|er|s)?|window tint\w*)\b/, 6], ['garage', 'stereo', /\b((car|auto\w*) (stereos?|audio)|remote start\w*)\b/, 7],
  ['garage', 'repair', /\b(garage|mechan\w*|(auto|car|truck|motorcycle|foreign car|transmission|engine)s? ?(repairs?|service|shop|care)?|autos?|automotive|oil changes?|brakes?|mufflers?|inspection stickers?|transmissions?|radiators?)\b/, 4],
  ['shop', 'cars', /\b((used|new) cars?|car (dealer\w*|sales?|lot)|auto (sales?|dealer\w*|parts)|(sell|selling|buy) cars|dealership)\b/, 8],
  ['trade', 'plumber', /\b(plum+(b|m)?\w*|drains?|septic|sewer|water heaters?|pipes?)\b/, 6], ['trade', 'electrician', /\b(electri\w*|wiring|solar|alarms?|security systems?)\b/, 6], ['trade', 'heating', /\b(heating|hvac|furnaces?|boilers?|air ?condition\w*|a\/c|ac repair|oil burners?|heat pumps?|mini ?splits?|cooling|sheet ?metal)\b/, 5], ['trade', 'roofer', /\b(roof\w*|gutters?|shingles?|skylights?)\b/, 6], ['trade', 'locksmith', /\b(locksmith\w*|locks|lock (and|&|n) key)\b/, 5], ['trade', 'appliance', /\bappliances?\b/, 5],
  ['yard', 'tree', /\b(trees?|stumps?|arborist\w*|logging)\b/, 6], ['yard', 'landscaper', /\b(landscap\w*|lawns?|yards?|yard ?work|mow(ing|s)?|grass|mulch|hedges?|gardener|garden(ing)?|irrigation|sprinklers?|hardscap\w*)\b/, 5], ['yard', 'mover', /\b(movers?|moving)\b/, 5], ['yard', 'snow', /\b(snow\w*|plow\w*)\b/, 4], ['yard', 'junk', /\b(junk|haul\w*|clean ?outs?|dumpsters?|trash|rubbish)\b/, 5], ['yard', 'washing', /\b(power|pressure|soft) ?wash\w*/, 6], ['yard', 'cleaner', /\b((house|home|office|carpet|window|commercial|residential) ?clean\w*|clean(ing|ers?|s)?|maids?|janitor\w*|housekeep\w*)\b/, 4],
  ['builder', 'painter', /\b(paint(ing|ers?)?|wallpaper\w*|murals?)\b/, 5], ['builder', 'mason', /\b(mason\w*|brick\w*|stone ?(work|wall)\w*|chimneys?|concrete|cement|pav(ers?|ing)|patios?|asphalt|foundations?)\b/, 5], ['builder', 'floors', /\b(floor(s|ing)?|tiles?|til(er|ing)|hardwood|carpet install\w*)\b/, 5], ['builder', 'fence', /\bfenc(e|es|ing)\b/, 6], ['builder', 'siding', /\b(siding|(replacement|new) windows|windows and doors|window install\w*)\b/, 5], ['builder', 'handyman', /\b(handy ?(man|men|woman)|odd jobs|small repairs|home repairs?)\b/, 5], ['builder', 'carpenter', /\b(carpent\w*|decks?|cabinet\w*|finish work|framing|wood ?work\w*|trim work|mill ?work)\b/, 5],
  ['builder', 'remodeler', /\b(remodel\w*|re-?model\w*|renovat\w*|kitchens?( ?(n|and|&|\/|,) ?baths?)|kitchens|bathrooms?|baths|basements?|additions?|home improvement|general contract\w*|build(s|ers?|ing)?|home ?build\w*|construction|gc)\b/, 5], ['builder', '', /\b(contract(ors?|ing)|drywall|plaster\w*|sheetrock|insulation|demo(lition)?|excavat\w*)\b/, 2],
  ['food', 'truck', /\bfood truck\w*/, 9], ['food', 'caterer', /\bcater\w*/, 6], ['food', 'pizza', /\b(pizz\w*|calzones?)\b/, 7], ['food', 'bakery', /\b(baker(y|s|ies)|bak(e|es|ed|ing)|(cup)?cakes?|pastr\w*|do(ugh)?nuts?|cookies)\b/, 6], ['food', 'icecream', /\b(ice ?cream|gelato|froyo|frozen yogurt)\b/, 7], ['food', 'cafe', /\b(caf[eé]s?|coffee\w*|espresso|tea house|bubble tea|bagels?)(?![a-z])/, 5], ['food', 'diner', /\b(diners?|breakfast|brunch|pancakes?)\b/, 5], ['food', 'sandwich', /\b(subs?|sandwich\w*|deli\w*|roast beef|hotdogs?|franks|burgers?|wraps)\b/, 5], ['food', 'bar', /\b(pubs?|taverns?|sports bar|brew(ery|pub)|bar (and|&|n) grill|cocktails?)\b/, 5],
  ['food', 'restaurant', /\b(rest[aeu]*r[aeu]*nts?|eatery|bistro|trattoria|steak ?house|sushi|dinner|dining|osteria|ristorante)\b/, 6], ['food', '', /\b(food|take ?out|tacos?|mexican|chinese|thai|bbq|barbecue|seafood|grill|noodles?|ramen|wings|chowder|clams?|kebabs?|gyros?)\b/, 5], ['food', 'bar', /\bbar\b/, 2], ['food', '', /\bkitchen\b/, 2],
  ['shop', 'flowers', /\b(flori?sts?|flowers?|floral)\b/, 6], ['shop', 'liquor', /\b(liquors?|wine (shop|store)|package store|pack(y|ie)|spirits|beer store)\b/, 7], ['shop', 'corner', /\b(corner store|convenience|gas station|variety store|bodega|mini ?mart|market)\b/, 5], ['shop', 'clothes', /\b(cloth(es|ing)|boutique|dresses|fashions?|bridal|consignment|thrift)\b/, 5], ['shop', 'jewelry', /\bjewel\w*/, 6], ['shop', 'gifts', /\bgifts?\b/, 4],
  ['shop', 'insurance', /\binsurance\b/, 6], ['shop', 'taxes', /\b(account(ants?|ing)|book ?keep\w*|tax(es)?|cpas?|payroll)\b/, 6], ['shop', 'cleaners', /\b(dryclean\w*|laund\w*|tailor\w*|alterations?|seamstress)\b/, 7], ['shop', 'fixit', /\b(cobbler|shoe repair|(phone|computer|watch|bike|bicycle|tv|small engine|furniture) repairs?|fix (phones|computers|shoes|bikes))\b/, 7], ['shop', 'print', /\b(print(ing|ers?|s)?|signs?|graphics|embroider\w*|t-?shirts?|shipping)\b/, 5], ['shop', 'photo', /\b(photo\w*|videograph\w*)\b/, 5], ['shop', 'stay', /\b(storage|hotel|motel|inn|bed (and|&|n) breakfast|b ?& ?b|(party|tent|equipment|car|truck) rentals?)\b/, 6],
  ['shop', 'office', /\b(architect\w*|engineer(s|ing)?|consult\w*|mortgages?|financ\w*|travel\w*|computers?|software|marketing|home inspect\w*|funeral\w*|notary|staffing|surveyor\w*|interior design\w*)\b/, 5], ['shop', 'store', /\b(shops?|stores?|retail|antiques?|books?|toys?|vape|smoke|hardware|furniture)\b/, 1],
];
// the plain names on Sean's list: 'the kind it usually is/other kinds a name can change it to' and the type when there's only one
const PLAIN = { 'Restaurant': 'food', 'Takeout, bakery, cafe': 'food', 'Garage, body shop': 'garage', 'Car or parts dealer': 'shop/garage cars', 'Plumber, electrician, heating, roofer': 'trade', 'Remodeler, builder': 'builder/trade/yard', 'Painter, yard, cleaning, home help': 'yard/builder/trade', 'Mover, driver, towing': 'yard/garage mover', 'Classes, gym, dance': 'classes', 'Daycare, preschool': 'daycare', 'Dentist': 'dentist', 'Doctor, clinic': 'doctor', 'Home care, senior living': 'doctor homecare', 'Chiropractor, massage, wellness': 'doctor/salon/classes chiro', 'Counselor, therapist': 'doctor therapy', 'Lawyer': 'lawyer', 'Accountant, bookkeeper': 'shop taxes', 'Insurance, money advice': 'shop insurance', 'Architect, engineer, design': 'shop office', 'Hair, nails, barber, spa': 'salon', 'Shop': 'shop', 'Gas, corner store, liquor': 'shop corner', 'Real estate agent': 'homes', 'Property manager, landlord': 'homes rentals', 'Pet care': 'pets/doctor', 'Photo, music, events': 'shop/classes/food photo', 'Dry cleaner, laundry': 'shop cleaners', 'Printing, signs, shipping': 'shop print', 'Hotel, storage, rentals': 'shop stay', 'Travel': 'shop office', 'Tech, consulting, office': 'shop office', 'Maker, supplier': 'shop', 'Something else': '*', 'Not sure what they do': '*', 'Not a business to sell to': '*' };
const NAMES = Object.keys(PLAIN).sort((a, b) => b.length - a.length);
const clean = w => ` ${w.toLowerCase().replace(/[’`]/g, "'").replace(/hot ?dogs?/g, 'hotdogs').replace(/dry[- ]?clean/g, 'dryclean').replace(/massage therap\w+/g, 'massage').replace(/\s+/g, ' ')} `;
const read = (w, only) => {
  const t = clean(w), sum = {}, best = {};
  for (const [kind, type, re, sure] of RULES) {
    if (only && kind != only) continue; const m = t.match(re); if (!m) continue; const at = m.index / 1e4, s = sum[kind] ??= { v: 0, at };
    s.v += sure; s.at = Math.min(s.at, at); if (type && (!best[kind] || sure - at > best[kind].v)) best[kind] = { v: sure - at, type };
  }
  const kind = Object.keys(sum).sort((a, b) => sum[b].v - sum[b].at - sum[a].v + sum[a].at)[0] || '';
  return { kind, type: best[kind]?.type || '' };
};
const look = (w, only) => {
  const s = String(w ?? '').trim(), low = s.toLowerCase(), name = NAMES.find(p => low == p.toLowerCase() || low.startsWith(p.toLowerCase() + '.')); // 'Remodeler, builder. Pretend Painting'
  if (!name) return read(s, only);
  const [ks, type = ''] = PLAIN[name].split(' '), kinds = ks.split('/'), rest = s.slice(name.length), r = read(rest, only); if (ks == '*') return r;
  if (only ? only == r.kind : kinds.includes(r.kind)) return { kind: r.kind, type: r.type || (r.kind == kinds[0] ? type : '') };
  if (only && only != kinds[0]) return { kind: '', type: '' };
  return { kind: kinds[0], type: read(rest, kinds[0]).type || type };
};
// 'we do kitchens n baths' → 'builder'. '' when it can't tell (use shop). Never throws
export const kindOf = words => look(words).kind;
// 'nail place' → 'nails', '' when it can't tell. Give the kind too when it's known, then only its own types come back
export const flavor = (words, kind) => look(words, K[kind] ? kind : '').type;

// ---------- for the build ----------
// "idk whatever you think" → a `list` for site.json. Every line has guess: 1, so the owner has to OK it. No prices, ever
export const guesses = (kind, type) => { const g = K[kind]?.guess[type || Object.keys(K[kind].guess)[0]] || {}; return Object.entries(g).map(([name, items]) => ({ name, guess: 1, items: items.map(name => ({ name, guess: 1 })) })); };
const fits = (m, t) => (!m.for || m.for.includes(t)) && !m.not?.includes(t);
const town = (x, at) => Array.isArray(x) ? x.filter(v => at || typeof v != 'string' || !v.includes('{town}')).map(v => town(v, at)) : x && typeof x == 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, town(v, at)])) : typeof x == 'string' ? x.replaceAll('{town}', at || '') : x;
const uniq = a => [...new Set(a)];
// everything for one site: its kind with its type mixed in and the town filled in. site = site.json, or just { kind, type, town }
export const plan = (site = {}) => {
  const said = [site.type, site.full || site.name].filter(Boolean).join('. '), kind = K[site.kind] ? site.kind : kindOf(said) || 'shop', k = K[kind];
  const type = k.types[site.type] ? site.type : flavor(said, kind), t = k.types[type] || {}, b = k.types[t.like] || {}, on = { ...b.on, ...t.on }, add = Object.values(Object.fromEntries([...(b.add || []), ...(t.add || [])].map(x => [x[0], row(x)])));
  const wants = k.wants.map(w => add.find(a => a.id == w.id) || (w.id in on ? { ...w, on: on[w.id] } : w)); wants.splice(2, 0, ...add.filter(a => !wants.includes(a)));
  const { types, like, on: _o, add: _a, ...out } = { ...k, ...b, ...t };
  return town({ ...out, kind, type, wants, actions: { ...k.actions, ...b.actions, ...t.actions }, fill: { ...k.fill, ...b.fill, ...t.fill }, ask: uniq([...(t.ask || []), ...k.ask]).slice(0, 6), never: uniq([...(t.never || []), ...k.never]), must: [...k.must.filter(m => fits(m, type)), ...EVERYONE], guess: guesses(kind, type) }, site.town);
};
