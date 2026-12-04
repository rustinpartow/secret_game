export type LocationCategory =
  | 'Parks & Meadows'
  | 'Waterfront & Beaches'
  | 'Plazas & Markets'
  | 'Hilltops & Views'
  | 'Neighborhoods';

export interface SFLocation {
  id: string;
  name: string;
  neighborhood: string;
  category: LocationCategory;
  tagline: string;
}

export const SF_LOCATIONS: SFLocation[] = [
  // Parks & Meadows (14)
  { id: 'golden-gate-park', name: 'Golden Gate Park', neighborhood: 'Richmond / Sunset', category: 'Parks & Meadows', tagline: 'Meadows, groves, and Lindley / Hellman Hollow lawns' },
  { id: 'dolores-park', name: 'Mission Dolores Park', neighborhood: 'Mission District', category: 'Parks & Meadows', tagline: 'Sun-drenched hillside overlooking the downtown skyline' },
  { id: 'alamo-square', name: 'Alamo Square Park', neighborhood: 'Western Addition', category: 'Parks & Meadows', tagline: 'Painted Ladies lawn with panoramic city views' },
  { id: 'duboce-park', name: 'Duboce Park', neighborhood: 'Duboce Triangle', category: 'Parks & Meadows', tagline: 'Dog-friendly neighborhood green by the N-Judah' },
  { id: 'alta-plaza-park', name: 'Alta Plaza Park', neighborhood: 'Pacific Heights', category: 'Parks & Meadows', tagline: 'Grand limestone steps and sweeping bay vistas' },
  { id: 'lafayette-park', name: 'Lafayette Park', neighborhood: 'Pacific Heights', category: 'Parks & Meadows', tagline: 'Shaded hilltop lawn with winding garden paths' },
  { id: 'washington-square', name: 'Washington Square Park', neighborhood: 'North Beach', category: 'Parks & Meadows', tagline: 'Classic Italian neighborhood lawn by Saints Peter & Paul' },
  { id: 'panhandle', name: 'The Panhandle', neighborhood: 'Haight / NoPa', category: 'Parks & Meadows', tagline: 'Tree-lined eight-block greenway strip' },
  { id: 'stern-grove', name: 'Sigmund Stern Grove', neighborhood: 'Sunset District', category: 'Parks & Meadows', tagline: 'Eucalyptus amphitheater and wooded picnic meadows' },
  { id: 'glen-canyon-park', name: 'Glen Canyon Park', neighborhood: 'Glen Park', category: 'Parks & Meadows', tagline: 'Wild canyon trails and rocky creekside clearings' },
  { id: 'mclaren-park', name: 'John McLaren Park', neighborhood: 'Excelsior / Visitacion', category: 'Parks & Meadows', tagline: 'Sprawling southern hills, meadows, and Jerry Garcia Amphitheater' },
  { id: 'holly-park', name: 'Holly Park', neighborhood: 'Bernal Heights', category: 'Parks & Meadows', tagline: 'Cozy circular hilltop park with neighborhood charm' },
  { id: 'francisco-park', name: 'Francisco Park', neighborhood: 'Russian Hill', category: 'Parks & Meadows', tagline: 'Terraced reservoir park facing Alcatraz and the Bay' },
  { id: 'esprit-park', name: 'Esprit Park', neighborhood: 'Dogpatch', category: 'Parks & Meadows', tagline: 'Sunlit redwood-bordered neighborhood meadow' },

  // Waterfront & Beaches (11)
  { id: 'presidio-tunnel-tops', name: 'Presidio Tunnel Tops', neighborhood: 'Presidio', category: 'Waterfront & Beaches', tagline: 'Bluff-top meadows, food trucks, and Golden Gate views' },
  { id: 'crissy-field', name: 'Crissy Field', neighborhood: 'Marina / Presidio', category: 'Waterfront & Beaches', tagline: 'Breezy bayfront promenade and restored tidal marsh' },
  { id: 'marina-green', name: 'Marina Green', neighborhood: 'Marina District', category: 'Waterfront & Beaches', tagline: 'Wide waterfront lawn popular for picnics and kites' },
  { id: 'fort-mason', name: 'Fort Mason Great Meadow', neighborhood: 'Marina / Aquatic Park', category: 'Waterfront & Beaches', tagline: 'Grassy bluff above the piers and historic pavilions' },
  { id: 'aquatic-park', name: 'Aquatic Park & Ghirardelli', neighborhood: 'Fisherman\'s Wharf', category: 'Waterfront & Beaches', tagline: 'Historic cove, bleachers, and bayside boardwalk' },
  { id: 'baker-beach', name: 'Baker Beach', neighborhood: 'Presidio West', category: 'Waterfront & Beaches', tagline: 'Mile-long sandy beach framed by the Golden Gate Bridge' },
  { id: 'ocean-beach', name: 'Ocean Beach', neighborhood: 'Outer Sunset / Richmond', category: 'Waterfront & Beaches', tagline: 'Expansive Pacific shoreline and Great Highway promenade' },
  { id: 'lands-end', name: 'Lands End & Sutro Baths', neighborhood: 'Outer Richmond', category: 'Waterfront & Beaches', tagline: 'Dramatic coastal bluff trail and historic bathhouse ruins' },
  { id: 'crane-cove-park', name: 'Crane Cove Park', neighborhood: 'Dogpatch', category: 'Waterfront & Beaches', tagline: 'Shipyard cranes, waterfront lawn, and sandy launch beach' },
  { id: 'mission-creek-park', name: 'Mission Creek Park', neighborhood: 'Mission Bay', category: 'Waterfront & Beaches', tagline: 'Houseboat-lined channel walk and sunny lawns' },
  { id: 'palace-of-fine-arts', name: 'Palace of Fine Arts', neighborhood: 'Marina District', category: 'Waterfront & Beaches', tagline: 'Iconic rotunda, lagoon, and shaded colonnade walkways' },

  // Plazas & Markets (10)
  { id: 'ferry-building', name: 'Ferry Building & Plaza', neighborhood: 'Embarcadero', category: 'Plazas & Markets', tagline: 'Bustling waterfront marketplace and farmers market promenade' },
  { id: 'salesforce-park', name: 'Salesforce Park', neighborhood: 'SoMa / East Cut', category: 'Plazas & Markets', tagline: 'Four-block rooftop botanical garden above downtown' },
  { id: 'yerba-buena-gardens', name: 'Yerba Buena Gardens', neighborhood: 'SoMa', category: 'Plazas & Markets', tagline: 'Sculpture lawns, waterfall memorial, and cultural terraces' },
  { id: 'spark-social-sf', name: 'SPARK Social SF', neighborhood: 'Mission Bay', category: 'Plazas & Markets', tagline: 'Lively food truck park, fire pits, and lawn games' },
  { id: 'japantown-peace-plaza', name: 'Japantown Peace Plaza', neighborhood: 'Japantown', category: 'Plazas & Markets', tagline: 'Five-tiered Peace Pagoda surrounded by shops and cafes' },
  { id: 'union-square', name: 'Union Square', neighborhood: 'Downtown', category: 'Plazas & Markets', tagline: 'Iconic palm-lined plaza in the heart of downtown' },
  { id: 'portsmouth-square', name: 'Portsmouth Square', neighborhood: 'Chinatown', category: 'Plazas & Markets', tagline: 'Historic community square bustling with chess and tai chi' },
  { id: 'patricias-green', name: 'Patricia\'s Green', neighborhood: 'Hayes Valley', category: 'Plazas & Markets', tagline: 'Art-filled pocket park framed by cafes and boutiques' },
  { id: 'noe-valley-town-square', name: 'Noe Valley Town Square', neighborhood: 'Noe Valley', category: 'Plazas & Markets', tagline: 'Sunny neighborhood courtyard on 24th Street' },
  { id: 'civic-center-plaza', name: 'Civic Center Plaza', neighborhood: 'Civic Center', category: 'Plazas & Markets', tagline: 'Grand Beaux-Arts plaza facing City Hall and the Library' },

  // Hilltops & Views (8)
  { id: 'twin-peaks', name: 'Twin Peaks Overlook', neighborhood: 'Twin Peaks', category: 'Hilltops & Views', tagline: '360-degree summit views across the entire Bay Area' },
  { id: 'bernal-heights-park', name: 'Bernal Heights Summit', neighborhood: 'Bernal Heights', category: 'Hilltops & Views', tagline: 'Wildflower-lined hilltop loop with sweeping city vistas' },
  { id: 'buena-vista-park', name: 'Buena Vista Park', neighborhood: 'Haight / Castro', category: 'Hilltops & Views', tagline: 'Forested hilltop trails and secret stone viewpoints' },
  { id: 'corona-heights-park', name: 'Corona Heights Park', neighborhood: 'Castro / Buena Vista', category: 'Hilltops & Views', tagline: 'Red-rock summit overlooking downtown and the Bay' },
  { id: 'coit-tower', name: 'Coit Tower & Pioneer Park', neighborhood: 'Telegraph Hill', category: 'Hilltops & Views', tagline: 'Art Deco tower plaza and steep garden stairways' },
  { id: 'ina-coolbrith-park', name: 'Ina Coolbrith Park', neighborhood: 'Russian Hill', category: 'Hilltops & Views', tagline: 'Hidden terraced garden perched above the Bay Bridge' },
  { id: 'mckinley-square', name: 'McKinley Square', neighborhood: 'Potrero Hill', category: 'Hilltops & Views', tagline: 'Sun-warmed hillside park with Mission and Twin Peaks views' },
  { id: 'grandview-park', name: 'Grandview Park (Turtle Hill)', neighborhood: 'Inner Sunset', category: 'Hilltops & Views', tagline: 'Tiled steps climb to a sandy hilltop overlooking the Pacific' },

  // Neighborhoods & Corridors (7)
  { id: 'valencia-corridor', name: 'Valencia Street Corridor', neighborhood: 'Mission District', category: 'Neighborhoods', tagline: 'Vibrant stretch of murals, bookstores, and sidewalk cafes' },
  { id: 'haight-ashbury', name: 'Haight-Ashbury', neighborhood: 'Upper Haight', category: 'Neighborhoods', tagline: 'Eclectic vintage shops, record stores, and colorful Victorians' },
  { id: 'north-beach-grant', name: 'North Beach & Grant Ave', neighborhood: 'North Beach', category: 'Neighborhoods', tagline: 'Historic espresso bars, bookshops, and lively alleyways' },
  { id: 'castro-plaza', name: 'Jane Warner Plaza', neighborhood: 'The Castro', category: 'Neighborhoods', tagline: 'Bustling neighborhood square beneath the Castro Theatre marquee' },
  { id: 'inner-sunset', name: 'Inner Sunset (9th & Irving)', neighborhood: 'Inner Sunset', category: 'Neighborhoods', tagline: 'Cozy village hub of bakeries, ramen spots, and bookshops' },
  { id: 'clement-street', name: 'Clement Street', neighborhood: 'Inner Richmond', category: 'Neighborhoods', tagline: 'Beloved food corridor, dim sum counters, and Sunday market' },
  { id: 'pier-39-embarcadero', name: 'Embarcadero & Pier 39', neighborhood: 'Waterfront', category: 'Neighborhoods', tagline: 'Sea lions, bay breezes, and lively pier boardwalks' }
];

export const SF_LOCATION_MAP = new Map<string, SFLocation>(
  SF_LOCATIONS.map(loc => [loc.id, loc])
);

export const DEFAULT_LOCATION_ID = 'golden-gate-park';
