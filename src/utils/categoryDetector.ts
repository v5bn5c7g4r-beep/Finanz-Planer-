const RULES: Record<string, string[]> = {
  Lebensmittel: [
    'edeka', 'rewe', 'lidl', 'aldi', 'kaufland', 'netto', 'penny',
    'tegut', 'norma', 'globus', 'real ', 'spar ', 'nahkauf', 'bäcker',
    'backwerk', 'backstube', 'bio company', 'denn\'s', 'alnatura',
  ],
  Transport: [
    'db ', 'deutsche bahn', 'bvg', 'mvv', 'hvv', 'kvb', 'rmv', 'vrr',
    's-bahn', 'u-bahn', 'uber', 'taxi', 'flixbus', 'fernbus',
    'shell ', 'aral ', 'esso ', 'total ', 'tankstelle', 'parking',
    'lufthansa', 'ryanair', 'easyjet', 'eurowings', 'airport',
  ],
  Restaurant: [
    'mcdonald', 'burger king', 'subway', 'kfc', 'doener', 'döner',
    'pizzeria', 'restaurant', 'bistro', 'cafe ', 'kantine', 'gaststätte',
    'imbiss', 'kebab', 'sushi', 'lieferando', 'wolt ', 'deliveroo',
    'starbucks', 'nordsee', 'peter pane', 'hans im glück',
  ],
  Gaming: [
    'playstation', 'xbox', 'nintendo', 'steam', 'epic games', 'gog.com',
    'humble bundle', 'gamestop', 'riot games', 'blizzard', 'ea games',
    'ubisoft', 'twitch', 'gaming',
  ],
  'Online Shopping': [
    'amazon', 'zalando', 'otto ', 'ebay', 'aboutyou', 'shein',
    'asos', 'mediamarkt', 'saturn ', 'cyberport', 'notebooksbilliger',
    'alternate', 'mindfactory', 'thomann',
  ],
  Streaming: [
    'netflix', 'spotify', 'disney', 'prime video', 'apple music',
    'youtube premium', 'dazn', 'sky ', 'joyn', 'paramount',
    'apple.com', 'itunes', 'apple tv', 'audible', 'apple one',
  ],
  Gesundheit: [
    'apotheke', 'docmorris', 'dm drogerie', 'rossmann', 'müller markt',
    'aok', 'tk ', 'barmer', 'dak ', 'arzt', 'zahnarzt', 'krankenhaus',
    'klinik', 'fitnessstudio', 'mcfit', 'clever fit', 'fitnesspark',
  ],
  Kleidung: [
    'zara', 'h&m', 'c&a', 'primark', 'mango', 'jack & jones',
    'peek & cloppenburg', 'esprit', 's.oliver', 'hugo boss',
    'tommy hilfiger', 'adidas', 'nike', 'puma', 'deichmann',
  ],
  Energie: [
    'vattenfall', 'e.on', 'rwe ', 'stadtwerke', 'engie', 'naturstrom',
    'yello strom', 'eprimo', 'strom ', 'gas ', 'wasser ', 'heizung',
  ],
  Versicherung: [
    'allianz', 'huk', 'ergo ', 'axa ', 'r+v', 'generali', 'gothaer',
    'zurich', 'signal iduna', 'debeka', 'versicherung',
  ],
  Wohnen: [
    'miete', 'hausverwaltung', 'gez ', 'rundfunkbeitrag', 'ikea',
    'bauhaus', ' obi ', 'hornbach', 'hagebau', 'toom ', 'nolte',
  ],
  Bildung: [
    'udemy', 'coursera', 'linkedin learning', 'thalia', 'weltbild',
    'kindle', 'uni ', 'studiengebühren', 'schulgeld', 'volkshochschule',
  ],
  Einkommen: [
    'gehalt', 'lohn ', 'vergütung', 'bonus', 'honorar',
    'rente ', 'pension', 'kindergeld', 'wohngeld', 'bafög',
    'steuererstattung', 'gutschrift arbeitgeber',
  ],
};

export const CATEGORY_COLORS: Record<string, string> = {
  Lebensmittel:      '#22c55e',
  Transport:         '#3b82f6',
  Restaurant:        '#f97316',
  Gaming:            '#a855f7',
  'Online Shopping': '#eab308',
  Streaming:         '#ef4444',
  Gesundheit:        '#14b8a6',
  Kleidung:          '#ec4899',
  Energie:           '#f59e0b',
  Versicherung:      '#64748b',
  Wohnen:            '#6366f1',
  Bildung:           '#06b6d4',
  Einkommen:         '#10b981',
  Sonstiges:         '#9ca3af',
};

export const ALL_CATEGORIES = [...Object.keys(RULES), 'Sonstiges'];

export function detectCategory(description: string, merchant: string): string {
  const text = `${description} ${merchant}`.toLowerCase();
  for (const [cat, keywords] of Object.entries(RULES)) {
    if (keywords.some((kw) => text.includes(kw))) return cat;
  }
  return 'Sonstiges';
}
