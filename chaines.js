// Uniquement des directs et des vidéos publiés gratuitement par la chaîne elle-même.
// flux : lu dans l'appli. web : ouvre le site officiel.
// direct : direct YouTube en cours. emissions : dernières vidéos YouTube.
// El Heddaf : son direct officiel ne répond pas en https, obligatoire pour une page web ; sa chaîne YouTube le remplace.
var CHAINES = [
  { id: 'elheddaf', nom: 'El Heddaf TV', note: 'YouTube', direct: 'UC9x5Chj61xxpXWgZ376pwjg' },
  { id: 'france24fr', nom: 'France 24', note: 'Direct en français', flux: [
    'https://live.france24.com/hls/live/2037179/F24_FR_HI_HLS/master_5000.m3u8',
    'https://live.france24.com/hls/live/2037179-b/F24_FR_HI_HLS/master_5000.m3u8'] },
  { id: 'france24ar', nom: 'France 24 عربي', note: 'Direct en arabe', flux: [
    'https://live.france24.com/hls/live/2037222/F24_AR_HI_HLS/master_5000.m3u8',
    'https://live.france24.com/hls/live/2037222-b/F24_AR_HI_HLS/master_5000.m3u8'] },
  { id: 'tva', nom: 'TVA', note: 'Direct · site de TVA', web: 'https://www.tvaplus.ca/tva/en-direct' },
  { id: 'quran', nom: 'Quran TV', note: 'La Mecque · YouTube', direct: 'UCos52azQNBgW63_9uDJoPDA' },
  { id: 'coran', nom: 'Coran', note: '114 sourates au choix', sourates: true },
  { id: 'franceinfo', nom: 'franceinfo', note: 'Direct · YouTube', direct: 'UCO6K_kkdP-lnSCiO3tPx7WA' },
  { id: 'euronews', nom: 'Euronews', note: 'Direct en français · YouTube', direct: 'UCW2QcKZiU8aUGg4yxCIditg' },
  { id: 'bfm2', nom: 'BFM2', note: 'Direct · YouTube', direct: 'UCXwDLMDV86ldKoFVc_g8P0g' },
  { id: 'rcinfo', nom: 'Radio-Canada Info', note: 'Direct · YouTube', direct: 'UClxaaAzHu1B5EoTtBYea7ig' },
  { id: 'savoir', nom: 'Savoir média', note: 'Science et savoir · YouTube', emissions: 'UCCJhranLjsKVzHdYJsgWB7g' },
  { id: 'beinxtra', nom: 'beIN Sports XTRA', note: 'Direct en anglais · YouTube', direct: 'UC0YatYmg5JRYzXJPxIdRd8g' },
  { id: 'ennahar', nom: 'Ennahar TV', note: 'Émissions · YouTube', emissions: 'UC57OCoLoU6zAtBdJOmwg2vA' },
  { id: 'samira', nom: 'Samira TV', note: 'Cuisine · YouTube', emissions: 'UC7juqGpIJG7yAQugsXAoYUQ', essaiDirect: true },
  { id: 'agt', nom: "America's Got Talent", note: 'Vidéos · YouTube', emissions: 'UCT2X19JJaJGUN7mrYuImANQ' }
];
