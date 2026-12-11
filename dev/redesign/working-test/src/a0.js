/* What a plant's fields can be chosen or filled from, instead of typed (his word, November 27: "Yes, please introduce all of them").
   In the app these come from lists it already holds: the picture checker's worldwide species list (kingdom, order, family, genus, a common name),
   the USDA state lists, the ASPCA lists, the Texas noxious and invasive list, iNaturalist's lists for the region and for near home, and the app's
   own facts about each species. The working test cannot reach any of them, so it carries a SAMPLE: about a hundred species, chosen to cover the test
   record's plants, with stand-in answers for the lists. Only the Texas noxious list below is the app's own, copied whole. */
const KINDW = { dicot: 'Flowering plants: broadleaf (dicots)', monocot: 'Flowering plants: grasses, lilies, palms, orchids (monocots)', fern: 'Ferns and horsetails', conifer: 'Conifers' };
/* family -> [order, kind] */
const FAMS = { Aizoaceae: ['Caryophyllales', 'dicot'], Amaranthaceae: ['Caryophyllales', 'dicot'], Apocynaceae: ['Gentianales', 'dicot'], Araceae: ['Alismatales', 'monocot'], Arecaceae: ['Arecales', 'monocot'],
  Asparagaceae: ['Asparagales', 'monocot'], Asphodelaceae: ['Asparagales', 'monocot'], Asteraceae: ['Asterales', 'dicot'], Begoniaceae: ['Cucurbitales', 'dicot'], Cactaceae: ['Caryophyllales', 'dicot'],
  Caprifoliaceae: ['Dipsacales', 'dicot'], Commelinaceae: ['Commelinales', 'monocot'], Convolvulaceae: ['Solanales', 'dicot'], Crassulaceae: ['Saxifragales', 'dicot'], Cucurbitaceae: ['Cucurbitales', 'dicot'],
  Didiereaceae: ['Caryophyllales', 'dicot'], Euphorbiaceae: ['Malpighiales', 'dicot'], Fabaceae: ['Fabales', 'dicot'], Gesneriaceae: ['Lamiales', 'dicot'], Iridaceae: ['Asparagales', 'monocot'],
  Lamiaceae: ['Lamiales', 'dicot'], Malvaceae: ['Malvales', 'dicot'], Marantaceae: ['Zingiberales', 'monocot'], Meliaceae: ['Sapindales', 'dicot'], Moraceae: ['Rosales', 'dicot'],
  Nephrolepidaceae: ['Polypodiales', 'fern'], Nyctaginaceae: ['Caryophyllales', 'dicot'], Orchidaceae: ['Asparagales', 'monocot'], Pinaceae: ['Pinales', 'conifer'], Piperaceae: ['Piperales', 'dicot'],
  Poaceae: ['Poales', 'monocot'], Polypodiaceae: ['Polypodiales', 'fern'], Pontederiaceae: ['Commelinales', 'monocot'], Pteridaceae: ['Polypodiales', 'fern'], Rosaceae: ['Rosales', 'dicot'],
  Rubiaceae: ['Gentianales', 'dicot'], Solanaceae: ['Solanales', 'dicot'], Strelitziaceae: ['Zingiberales', 'monocot'], Urticaceae: ['Rosales', 'dicot'], Verbenaceae: ['Lamiales', 'dicot'], Vitaceae: ['Vitales', 'dicot'] };
/* the sample of the species list: scientific name | common name | family */
const SPECIES = `Monstera deliciosa|Swiss cheese plant|Araceae
Monstera adansonii|Swiss cheese vine|Araceae
Rhaphidophora tetrasperma|Mini monstera|Araceae
Epipremnum aureum|Golden pothos|Araceae
Philodendron erubescens|Blushing philodendron|Araceae
Philodendron hederaceum|Heartleaf philodendron|Araceae
Philodendron gloriosum|Velvet-leaf philodendron|Araceae
Syngonium podophyllum|Arrowhead plant|Araceae
Dieffenbachia seguine|Dumb cane|Araceae
Spathiphyllum wallisii|Peace lily|Araceae
Aglaonema commutatum|Chinese evergreen|Araceae
Zamioculcas zamiifolia|ZZ plant|Araceae
Alocasia micholitziana|Green velvet alocasia|Araceae
Alocasia odora|Night-scented lily|Araceae
Aloe vera|Aloe vera|Asphodelaceae
Aloe arborescens|Candelabra aloe|Asphodelaceae
Aloiampelos striatula|Hardy aloe|Asphodelaceae
Haworthiopsis attenuata|Zebra haworthia|Asphodelaceae
Haworthiopsis fasciata|Zebra plant|Asphodelaceae
Phalaenopsis amabilis|Moth orchid|Orchidaceae
Vanilla planifolia|Vanilla orchid|Orchidaceae
Dendrobium nobile|Noble dendrobium|Orchidaceae
Rosa chinensis|China rose|Rosaceae
Artemisia ludoviciana|White sagebrush|Asteraceae
Cosmos bipinnatus|Garden cosmos|Asteraceae
Cosmos sulphureus|Sulphur cosmos|Asteraceae
Gynura aurantiaca|Purple passion plant|Asteraceae
Wedelia acapulcensis|Zexmenia|Asteraceae
Ficus carica|Fig|Moraceae
Ficus lyrata|Fiddle-leaf fig|Moraceae
Ficus elastica|Rubber tree|Moraceae
Ficus benjamina|Weeping fig|Moraceae
Aeonium haworthii|Pinwheel aeonium|Crassulaceae
Aeonium arboreum|Tree aeonium|Crassulaceae
Crassula ovata|Jade plant|Crassulaceae
Echeveria elegans|Mexican snowball|Crassulaceae
Sedum morganianum|Burro's tail|Crassulaceae
Graptopetalum paraguayense|Ghost plant|Crassulaceae
Opuntia ficus-indica|Indian fig prickly pear|Cactaceae
Opuntia engelmannii|Texas prickly pear|Cactaceae
Gymnocalycium mihanovichii|Moon cactus|Cactaceae
Myrtillocactus geometrizans|Bilberry cactus|Cactaceae
Ravenea rivularis|Majesty palm|Arecaceae
Begonia rex|Rex begonia|Begoniaceae
Begonia maculata|Polka-dot begonia|Begoniaceae
Coleus scutellarioides|Coleus|Lamiaceae
Monarda fistulosa|Wild bergamot|Lamiaceae
Monarda citriodora|Lemon beebalm|Lamiaceae
Salvia greggii|Autumn sage|Lamiaceae
Tradescantia pallida|Purple heart|Commelinaceae
Tradescantia zebrina|Inchplant|Commelinaceae
Tradescantia fluminensis|Small-leaf spiderwort|Commelinaceae
Celosia argentea|Celosia|Amaranthaceae
Ipomoea hederacea|Ivy-leaf morning glory|Convolvulaceae
Ipomoea batatas|Sweet potato|Convolvulaceae
Nephrolepis exaltata|Boston fern|Nephrolepidaceae
Nephrolepis cordifolia|Tuberous sword fern|Nephrolepidaceae
Hibiscus coccineus|Texas star hibiscus|Malvaceae
Hibiscus rosa-sinensis|Chinese hibiscus|Malvaceae
Pachira aquatica|Money tree|Malvaceae
Pleiospilos nelii|Split rock|Aizoaceae
Episcia cupreata|Flame violet|Gesneriaceae
Vitis mustangensis|Mustang grape|Vitaceae
Vitis vinifera|Wine grape|Vitaceae
Erythrostemon mexicanus|Mexican bird of paradise|Fabaceae
Lupinus texensis|Texas bluebonnet|Fabaceae
Bougainvillea glabra|Paper flower|Nyctaginaceae
Portulacaria afra|Elephant bush|Didiereaceae
Adenium obesum|Desert rose|Apocynaceae
Hoya carnosa|Wax plant|Apocynaceae
Goeppertia orbifolia|Round-leaf calathea|Marantaceae
Maranta leuconeura|Prayer plant|Marantaceae
Euphorbia milii|Crown of thorns|Euphorbiaceae
Euphorbia pulcherrima|Poinsettia|Euphorbiaceae
Triadica sebifera|Chinese tallow|Euphorbiaceae
Agave americana|Century plant|Asparagaceae
Agave parryi|Parry's agave|Asparagaceae
Agave ovatifolia|Whale's tongue agave|Asparagaceae
Dracaena trifasciata|Snake plant|Asparagaceae
Chlorophytum comosum|Spider plant|Asparagaceae
Gardenia jasminoides|Gardenia|Rubiaceae
Cenchrus setaceus|Fountain grass|Poaceae
Arundo donax|Giant reed|Poaceae
Iris germanica|Bearded iris|Iridaceae
Petunia axillaris|White petunia|Solanaceae
Cucurbita pepo|Field pumpkin|Cucurbitaceae
Lagenaria siceraria|Bottle gourd|Cucurbitaceae
Peperomia obtusifolia|Baby rubber plant|Piperaceae
Pilea peperomioides|Chinese money plant|Urticaceae
Strelitzia reginae|Bird of paradise|Strelitziaceae
Lantana camara|Lantana|Verbenaceae
Pinus taeda|Loblolly pine|Pinaceae
Adiantum capillus-veneris|Southern maidenhair fern|Pteridaceae
Platycerium bifurcatum|Staghorn fern|Polypodiaceae
Melia azedarach|Chinaberry|Meliaceae
Lonicera japonica|Japanese honeysuckle|Caprifoliaceae
Pontederia crassipes|Water hyacinth|Pontederiaceae`.split('\n').map(l => { const [s, c, f] = l.split('|'); return { s, c, f, g: s.split(' ')[0], o: FAMS[f][0], kind: FAMS[f][1], kd: 'Plantae' }; });
const SP_BY = Object.fromEntries(SPECIES.map(x => [x.s.toLowerCase(), x]));
const GENERA = Object.values(SPECIES.reduce((m, x) => (m[x.g] = m[x.g] || { name: x.g, f: x.f, o: x.o, kind: x.kind, kd: x.kd, n: 0 }, m[x.g].n++, m), {})).sort((a, b) => a.name.localeCompare(b.name));
const GEN_BY = Object.fromEntries(GENERA.map(g => [g.name.toLowerCase(), g]));
const FAM_BY = Object.fromEntries(Object.keys(FAMS).map(f => [f.toLowerCase(), f])), ORDERS = [...new Set(Object.values(FAMS).map(x => x[0]))].sort();
/* names the record uses that the list knows under another name */
const SP_SYN = { 'caesalpinia mexicana': 'Erythrostemon mexicanus', 'plectranthus scutellarioides': 'Coleus scutellarioides', 'aloe striatula': 'Aloiampelos striatula', 'celosia cristata': 'Celosia argentea',
  'pennisetum setaceum': 'Cenchrus setaceus', 'eichhornia crassipes': 'Pontederia crassipes', 'sansevieria trifasciata': 'Dracaena trifasciata' };
/* the first two words of a name, as the app's own binomial() reads it: 'Aloe vera (spotted young form)' -> 'aloe vera' */
const binomial = name => String(name || '').replace(/[×]/g, ' ').toLowerCase().split(/\s+/).filter(x => x && x !== 'x').slice(0, 2).join(' ');
/* the species in the list a name points at, or null: an exact species, a synonym, or a name that starts with one ('Monstera deliciosa (young, probable)') */
function findSpecies(name) { const b = binomial(name).replace(/[,;()]/g, ''); return SP_BY[b] || SP_BY[(SP_SYN[b] || '').toLowerCase()] || null; }
const findGenus = name => GEN_BY[String(name || '').trim().toLowerCase()] || null, findFamily = name => FAM_BY[String(name || '').trim().toLowerCase()] || null;
/* a genus as the record wrote it -> [the name alone, the words that stood beside it]. "Not identified yet" and "(genus unknown)" are no genus at all. */
function stdGenus(t) {
  if (!t) return [null, null]; const s = String(t).trim(); if (/^not identified/i.test(s) || /genus unknown/i.test(s)) return [null, null];
  const m = /^([×x]?\s?[A-Z][a-zé-]+)\s*(.*)$/.exec(s); if (!m) return [s, null]; const name = m[1], rest = m[2].trim(); if (!rest) return [name, null];
  const f = /^\(formerly (.+)\)$/i.exec(rest), o = /^\(or (.+)\)$/i.exec(rest);
  return [name, f ? `Genus formerly ${f[1]}` : o ? `Or ${o[1]}` : /^\(top\)/i.test(rest) ? `The top is ${name}, ${rest.replace(/^\(top\)\s*/i, '')}` : rest.replace(/^\((.*)\)$/, '$1').replace(/^./, c => c.toUpperCase())];
}
/* what follows from a genus or a family: { family, order, kingdom, kind, listed } */
function taxOf(genus, family) {
  const g = findGenus(genus), f = g ? g.f : findFamily(family);
  return { family: f || null, order: f ? FAMS[f][0] : null, kingdom: f ? 'Plantae' : null, kind: f ? FAMS[f][1] : null, genusListed: !!g, familyListed: !!f };
}
/* The Texas Department of Agriculture's noxious and invasive plant list (4 TAC 19.300), as the app carries it. A name ending in a space is a whole genus. */
const TX_NOXIOUS = { 'Pueraria montana': 'kudzu', 'Solanum viarum': 'tropical soda apple', 'Alternanthera philoxeroides': 'alligatorweed', 'Salvinia molesta': 'giant salvinia', 'Arundo donax': 'giant reed',
  'Hydrilla verticillata': 'hydrilla', 'Lonicera japonica': 'Japanese honeysuckle', 'Lygodium japonicum': 'Japanese climbing fern', 'Lythrum salicaria': 'purple loosestrife', 'Melia azedarach': 'chinaberry',
  'Murdannia keisak': 'marsh dayflower', 'Myriophyllum aquaticum': 'parrotfeather', 'Myriophyllum spicatum': 'Eurasian watermilfoil', 'Triadica sebifera': 'Chinese tallow', 'Convolvulus arvensis': 'field bindweed',
  'Monochoria hastata': 'arrowleaved monochoria', 'Commelina benghalensis': 'Benghal dayflower', 'Rottboellia cochinchinensis': 'itchgrass', 'Phelipanche ramosa': 'branched broomrape', 'Ottelia alismoides': 'duck-lettuce',
  'Asphodelus fistulosus': 'onionweed', 'Limnophila sessiliflora': 'limnophila', 'Eichhornia azurea': 'anchored water hyacinth', 'Alhagi maurorum': 'camelthorn', 'Cardiospermum halicacabum': 'balloon vine',
  'Calystegia sepium': 'hedge false bindweed', 'Cuscuta japonica': 'Japanese dodder', 'Ipomoea aquatica': 'swamp morning-glory', 'Leucaena leucocephala': 'white leadtree', 'Senna obtusifolia': 'sicklepod',
  'Sorghum almum': 'sorghum-almum', 'Tamarix ramosissima': 'saltcedar', 'Cyperus entrerianus': 'deeprooted sedge', 'Ludwigia ': 'primrose-willow (some species)', 'Landoltia punctata': 'dotted duckmeat',
  'Paspalum distichum': 'knotgrass', 'Schinus terebinthifolia': 'Brazilian peppertree', 'Pontederia crassipes': 'water hyacinth', 'Eichhornia crassipes': 'water hyacinth' };
function txNoxious(name) { const b = binomial(name); for (const k in TX_NOXIOUS) if ((k.endsWith(' ') && b.split(' ')[0] === k.trim().toLowerCase()) || b === k.toLowerCase()) return TX_NOXIOUS[k]; return null; }
/* SAMPLE answers for the lists about the region and near home (the app asks the USDA lists and iNaturalist; these stand in for them, for the main home only) */
const L_NATIVE = ['Lupinus texensis', 'Opuntia engelmannii', 'Monarda citriodora', 'Monarda fistulosa', 'Artemisia ludoviciana', 'Wedelia acapulcensis', 'Vitis mustangensis', 'Erythrostemon mexicanus', 'Salvia greggii', 'Pinus taeda', 'Adiantum capillus-veneris', 'Agave americana'],
  L_INTRO = ['Triadica sebifera', 'Melia azedarach', 'Lonicera japonica', 'Arundo donax', 'Pontederia crassipes', 'Lantana camara'],
  L_NEAR = ['Lupinus texensis', 'Opuntia engelmannii', 'Monarda citriodora', 'Artemisia ludoviciana', 'Wedelia acapulcensis', 'Vitis mustangensis', 'Adiantum capillus-veneris', 'Agave americana', 'Triadica sebifera', 'Melia azedarach', 'Lonicera japonica', 'Arundo donax', 'Lantana camara'],
  L_BLOOM = ['Wedelia acapulcensis', 'Lantana camara', 'Salvia greggii'];
/* a species' look-alikes. The app takes them from the picture checker (species whose pictures sit close together); the sample offers the others of its genus, then of its family. */
function lookAlikes(sp, n = 4) { return sp ? SPECIES.filter(x => x !== sp && x.g === sp.g).concat(SPECIES.filter(x => x.g !== sp.g && x.f === sp.f)).slice(0, n) : []; }
/* the fields a plant with none of its own takes from its species (the app's "facts": a value on which every plant of the species agrees) */
const FACTK = ['temp_ideal_low', 'temp_ideal_high', 'temp_damage_below', 'temp_lethal_below', 'temp_damage_above', 'humidity_low', 'humidity_high', 'par_low', 'par_high', 'dli_low', 'dli_high',
  'soil_moisture_low', 'soil_moisture_high', 'soil_ph_low', 'soil_ph_high', 'light_from', 'light_to', 'light_h_from', 'light_h_to', 'npk_n', 'npk_p', 'npk_k', 'fert_strength_from', 'fert_strength_to',
  'fert_every_days', 'fert_from_month', 'fert_to_month', 'growth_rate', 'growth_cycle', 'plant_type', 'height_pot_from', 'height_pot_to', 'width_pot_from', 'width_pot_to', 'height_ground_from', 'height_ground_to',
  'width_ground_from', 'width_ground_to', 'zone_low', 'zone_high', 'heat_zone_low', 'heat_zone_high', 'native_range', 'lifespan', 'bloom', 'mix_id', 'fert_id', 'danger_animals', 'danger_humans'];
const blank = v => v == null || v === '';
/* what a plant's species facts are keyed by: its species in the list, or its genus and cultivar ("philodendron 'royal queen'"); null when its name is neither */
function factKey(p) { const sp = findSpecies(p.scientific_name); if (sp) { const cv = /'([^']+)'/.exec(p.scientific_name || ''); return sp.s.toLowerCase() + (cv ? ` '${cv[1].toLowerCase()}'` : ''); } const m = /^([A-Z][a-z]+)\s+'([^']+)'/.exec(p.scientific_name || ''); return m ? `${m[1].toLowerCase()} '${m[2].toLowerCase()}'` : null; }
