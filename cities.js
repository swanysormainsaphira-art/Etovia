// Secours hors connexion : nom|code postal|latitude|longitude
const L = `Paris|75000|48.857|2.352
Paris 11e|75011|48.859|2.379
Paris 15e|75015|48.841|2.300
Paris 18e|75018|48.892|2.345
Paris 20e|75020|48.864|2.398
Vincennes|94300|48.847|2.438
Montreuil|93100|48.863|2.443
Boulogne-Billancourt|92100|48.835|2.240
Saint-Denis|93200|48.936|2.357
Créteil|94000|48.790|2.455
Versailles|78000|48.804|2.130
Nanterre|92000|48.892|2.207
Marseille|13000|43.297|5.381
Lyon|69000|45.758|4.835
Toulouse|31000|43.605|1.444
Nice|06000|43.710|7.262
Nantes|44000|47.218|-1.554
Montpellier|34000|43.611|3.877
Strasbourg|67000|48.573|7.752
Bordeaux|33000|44.838|-0.579
Lille|59000|50.629|3.057
Rennes|35000|48.117|-1.678
Reims|51100|49.258|4.032
Toulon|83000|43.124|5.928
Saint-Étienne|42000|45.440|4.387
Le Havre|76600|49.494|0.108
Grenoble|38000|45.188|5.725
Dijon|21000|47.322|5.041
Angers|49000|47.478|-0.563
Nîmes|30000|43.837|4.360
Clermont-Ferrand|63000|45.777|3.087
Le Mans|72000|48.006|0.200
Aix-en-Provence|13100|43.530|5.447
Brest|29200|48.390|-4.486
Tours|37000|47.394|0.685
Amiens|80000|49.894|2.296
Limoges|87000|45.834|1.262
Annecy|74000|45.899|6.129
Perpignan|66000|42.689|2.895
Metz|57000|49.120|6.176
Besançon|25000|47.238|6.024
Orléans|45000|47.903|1.909
Rouen|76000|49.443|1.099
Mulhouse|68100|47.750|7.336
Caen|14000|49.183|-0.371
Nancy|54000|48.692|6.184
Avignon|84000|43.949|4.806
Poitiers|86000|46.580|0.340
La Rochelle|17000|46.160|-1.151
Pau|64000|43.295|-0.371
Bayonne|64100|43.493|-1.475
Ajaccio|20000|41.919|8.739
Fort-de-France|97200|14.604|-61.067
Cayenne|97300|4.937|-52.326
Pointe-à-Pitre|97110|16.241|-61.533
Saint-Denis (La Réunion)|97400|-20.882|55.450`;
export const CITIES = L.split('\n').map(l => { const [name, cp, lat, lng] = l.split('|'); return { name, cp, lat: +lat, lng: +lng }; });
const n = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[-']/g, ' ').trim();
export async function findCity(q) {
  q = q.trim(); if (q.length < 2) return [];
  const cp = /^\d{5}$/.test(q);
  if (!self.claude) try {
    const u = 'https://geo.api.gouv.fr/communes?fields=nom,codesPostaux,centre&limit=6&boost=population&' + (cp ? 'codePostal=' + q : 'nom=' + encodeURIComponent(q));
    const r = await fetch(u, { signal: AbortSignal.timeout(3000) });
    const j = r.ok ? await r.json() : [];
    if (j.length) return j.map(c => ({ name: c.nom, cp: cp ? q : c.codesPostaux[0] || '', lat: c.centre.coordinates[1], lng: c.centre.coordinates[0] }));
  } catch {}
  return CITIES.filter(c => /^\d+$/.test(q) ? c.cp.startsWith(q) : n(c.name).startsWith(n(q)) || n(c.name).includes(' ' + n(q))).slice(0, 6);
}
