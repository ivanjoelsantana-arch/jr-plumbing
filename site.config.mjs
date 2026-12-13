// site.config.mjs: JR Plomberie · JR Plumbing (Bathurst, NB). Bilingual build: English at /, French at /fr/.
// Shared business facts live here. Words live in copy/en.mjs and copy/fr.mjs; reviews in copy/reviews.mjs.
// Photo build: real job photos only (their website, Facebook Page and Google profile). Run ./build-jr.sh after edits.
import en from './copy/en.mjs';
import fr from './copy/fr.mjs';

export default {
  slug: 'jr-plumbing',
  template: 'jr',
  siteUrl: 'https://jr-plumbing-nb.vercel.app/', // change to https://www.jrplumbing.ca/ if this replaces their current site

  biz: {
    name: 'JR Plomberie · JR Plumbing',
    owner: 'David Haché',
    street: '1230 Smith St', city: 'Bathurst', prov: 'NB', postal: 'E2A 3V5',
    service: '506-233-5768', serviceTel: '+15062335768',
    quote: '506-252-9394', quoteTel: '+15062529394',
    email: 'jrplumbing1410@gmail.com',
    reviews: 71, years: 15,
    lat: 47.6377117, lng: -65.6984661,
    // From their own Facebook Page: "chaleur/PA/Restigouche/Miramichi".
    areaServed: ['Bathurst', 'Chaleur Region', 'Acadian Peninsula', 'Restigouche', 'Miramichi'],
  },

  // English first: it builds to the root; every other language builds to /<code>/.
  langs: { en, fr },
};
