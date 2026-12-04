export type LocationRegion =
  | 'San Francisco'
  | 'Brisbane & South'
  | 'Marin & Headlands'
  | 'Bay Islands & East';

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
  region: LocationRegion;
  category: LocationCategory;
  tagline: string;
}

export const SF_LOCATIONS: SFLocation[] = [
  // ===================== SAN FRANCISCO (50) =====================
  // Parks & Meadows (14)
  { id: 'golden-gate-park', name: 'Golden Gate Park', neighborhood: 'Richmond / Sunset', region: 'San Francisco', category: 'Parks & Meadows', tagline: 'Meadows, groves, and Hellman Hollow lawns' },
  { id: 'dolores-park', name: 'Mission Dolores Park', neighborhood: 'Mission District', region: 'San Francisco', category: 'Parks & Meadows', tagline: 'Sun-drenched hillside overlooking downtown' },
  { id: 'alamo-square', name: 'Alamo Square Park', neighborhood: 'Western Addition', region: 'San Francisco', category: 'Parks & Meadows', tagline: 'Painted Ladies lawn with skyline views' },
  { id: 'duboce-park', name: 'Duboce Park', neighborhood: 'Duboce Triangle', region: 'San Francisco', category: 'Parks & Meadows', tagline: 'Dog-friendly neighborhood green by the N-Judah' },
  { id: 'alta-plaza-park', name: 'Alta Plaza Park', neighborhood: 'Pacific Heights', region: 'San Francisco', category: 'Parks & Meadows', tagline: 'Limestone steps and sweeping bay vistas' },
  { id: 'lafayette-park', name: 'Lafayette Park', neighborhood: 'Pacific Heights', region: 'San Francisco', category: 'Parks & Meadows', tagline: 'Shaded hilltop lawn with winding garden paths' },
  { id: 'washington-square', name: 'Washington Square Park', neighborhood: 'North Beach', region: 'San Francisco', category: 'Parks & Meadows', tagline: 'Classic Italian neighborhood lawn' },
  { id: 'panhandle', name: 'The Panhandle', neighborhood: 'Haight / NoPa', region: 'San Francisco', category: 'Parks & Meadows', tagline: 'Tree-lined eight-block greenway strip' },
  { id: 'stern-grove', name: 'Sigmund Stern Grove', neighborhood: 'Sunset District', region: 'San Francisco', category: 'Parks & Meadows', tagline: 'Eucalyptus amphitheater and picnic meadows' },
  { id: 'glen-canyon-park', name: 'Glen Canyon Park', neighborhood: 'Glen Park', region: 'San Francisco', category: 'Parks & Meadows', tagline: 'Wild canyon trails and rocky clearings' },
  { id: 'mclaren-park', name: 'John McLaren Park', neighborhood: 'Excelsior / Visitacion', region: 'San Francisco', category: 'Parks & Meadows', tagline: 'Sprawling southern hills and meadows' },
  { id: 'holly-park', name: 'Holly Park', neighborhood: 'Bernal Heights', region: 'San Francisco', category: 'Parks & Meadows', tagline: 'Cozy circular hilltop neighborhood park' },
  { id: 'francisco-park', name: 'Francisco Park', neighborhood: 'Russian Hill', region: 'San Francisco', category: 'Parks & Meadows', tagline: 'Terraced reservoir park facing Alcatraz' },
  { id: 'esprit-park', name: 'Esprit Park', neighborhood: 'Dogpatch', region: 'San Francisco', category: 'Parks & Meadows', tagline: 'Sunlit redwood-bordered meadow' },

  // Waterfront & Beaches (11)
  { id: 'presidio-tunnel-tops', name: 'Presidio Tunnel Tops', neighborhood: 'Presidio', region: 'San Francisco', category: 'Waterfront & Beaches', tagline: 'Bluff-top meadows and Golden Gate views' },
  { id: 'crissy-field', name: 'Crissy Field', neighborhood: 'Marina / Presidio', region: 'San Francisco', category: 'Waterfront & Beaches', tagline: 'Bayfront promenade and restored tidal marsh' },
  { id: 'marina-green', name: 'Marina Green', neighborhood: 'Marina District', region: 'San Francisco', category: 'Waterfront & Beaches', tagline: 'Wide waterfront lawn for picnics and kites' },
  { id: 'fort-mason', name: 'Fort Mason Great Meadow', neighborhood: 'Marina / Aquatic Park', region: 'San Francisco', category: 'Waterfront & Beaches', tagline: 'Grassy bluff above the piers' },
  { id: 'aquatic-park', name: 'Aquatic Park & Ghirardelli', neighborhood: 'Fisherman\'s Wharf', region: 'San Francisco', category: 'Waterfront & Beaches', tagline: 'Historic cove, bleachers, and boardwalk' },
  { id: 'baker-beach', name: 'Baker Beach', neighborhood: 'Presidio West', region: 'San Francisco', category: 'Waterfront & Beaches', tagline: 'Sandy beach framed by the Golden Gate Bridge' },
  { id: 'ocean-beach', name: 'Ocean Beach', neighborhood: 'Outer Sunset / Richmond', region: 'San Francisco', category: 'Waterfront & Beaches', tagline: 'Expansive Pacific shoreline and promenade' },
  { id: 'lands-end', name: 'Lands End & Sutro Baths', neighborhood: 'Outer Richmond', region: 'San Francisco', category: 'Waterfront & Beaches', tagline: 'Coastal bluff trail and bathhouse ruins' },
  { id: 'crane-cove-park', name: 'Crane Cove Park', neighborhood: 'Dogpatch', region: 'San Francisco', category: 'Waterfront & Beaches', tagline: 'Shipyard cranes, waterfront lawn, and beach' },
  { id: 'mission-creek-park', name: 'Mission Creek Park', neighborhood: 'Mission Bay', region: 'San Francisco', category: 'Waterfront & Beaches', tagline: 'Houseboat-lined channel walk and sunny lawns' },
  { id: 'palace-of-fine-arts', name: 'Palace of Fine Arts', neighborhood: 'Marina District', region: 'San Francisco', category: 'Waterfront & Beaches', tagline: 'Iconic rotunda, lagoon, and colonnades' },

  // Plazas & Markets (10)
  { id: 'ferry-building', name: 'Ferry Building & Plaza', neighborhood: 'Embarcadero', region: 'San Francisco', category: 'Plazas & Markets', tagline: 'Waterfront marketplace and farmers market' },
  { id: 'salesforce-park', name: 'Salesforce Park', neighborhood: 'SoMa / East Cut', region: 'San Francisco', category: 'Plazas & Markets', tagline: 'Rooftop botanical garden above downtown' },
  { id: 'yerba-buena-gardens', name: 'Yerba Buena Gardens', neighborhood: 'SoMa', region: 'San Francisco', category: 'Plazas & Markets', tagline: 'Sculpture lawns and cultural terraces' },
  { id: 'spark-social-sf', name: 'SPARK Social SF', neighborhood: 'Mission Bay', region: 'San Francisco', category: 'Plazas & Markets', tagline: 'Food truck park, fire pits, and lawn games' },
  { id: 'japantown-peace-plaza', name: 'Japantown Peace Plaza', neighborhood: 'Japantown', region: 'San Francisco', category: 'Plazas & Markets', tagline: 'Five-tiered Peace Pagoda and cafes' },
  { id: 'union-square', name: 'Union Square', neighborhood: 'Downtown', region: 'San Francisco', category: 'Plazas & Markets', tagline: 'Palm-lined plaza in downtown SF' },
  { id: 'portsmouth-square', name: 'Portsmouth Square', neighborhood: 'Chinatown', region: 'San Francisco', category: 'Plazas & Markets', tagline: 'Historic community square in Chinatown' },
  { id: 'patricias-green', name: 'Patricia\'s Green', neighborhood: 'Hayes Valley', region: 'San Francisco', category: 'Plazas & Markets', tagline: 'Art-filled pocket park amid cafes' },
  { id: 'noe-valley-town-square', name: 'Noe Valley Town Square', neighborhood: 'Noe Valley', region: 'San Francisco', category: 'Plazas & Markets', tagline: 'Sunny neighborhood courtyard on 24th St' },
  { id: 'civic-center-plaza', name: 'Civic Center Plaza', neighborhood: 'Civic Center', region: 'San Francisco', category: 'Plazas & Markets', tagline: 'Beaux-Arts plaza facing City Hall' },

  // Hilltops & Views (8)
  { id: 'twin-peaks', name: 'Twin Peaks Overlook', neighborhood: 'Twin Peaks', region: 'San Francisco', category: 'Hilltops & Views', tagline: '360-degree summit views across the Bay' },
  { id: 'bernal-heights-park', name: 'Bernal Heights Summit', neighborhood: 'Bernal Heights', region: 'San Francisco', category: 'Hilltops & Views', tagline: 'Wildflower hilltop loop with city vistas' },
  { id: 'buena-vista-park', name: 'Buena Vista Park', neighborhood: 'Haight / Castro', region: 'San Francisco', category: 'Hilltops & Views', tagline: 'Forested hilltop trails and viewpoints' },
  { id: 'corona-heights-park', name: 'Corona Heights Park', neighborhood: 'Castro / Buena Vista', region: 'San Francisco', category: 'Hilltops & Views', tagline: 'Red-rock summit overlooking downtown' },
  { id: 'coit-tower', name: 'Coit Tower & Pioneer Park', neighborhood: 'Telegraph Hill', region: 'San Francisco', category: 'Hilltops & Views', tagline: 'Art Deco tower plaza and garden stairs' },
  { id: 'ina-coolbrith-park', name: 'Ina Coolbrith Park', neighborhood: 'Russian Hill', region: 'San Francisco', category: 'Hilltops & Views', tagline: 'Hidden terraced garden above the Bay Bridge' },
  { id: 'mckinley-square', name: 'McKinley Square', neighborhood: 'Potrero Hill', region: 'San Francisco', category: 'Hilltops & Views', tagline: 'Sun-warmed hillside park with Mission views' },
  { id: 'grandview-park', name: 'Grandview Park (Turtle Hill)', neighborhood: 'Inner Sunset', region: 'San Francisco', category: 'Hilltops & Views', tagline: 'Tiled steps to a sandy ocean-view hilltop' },

  // Neighborhoods (7)
  { id: 'valencia-corridor', name: 'Valencia Street Corridor', neighborhood: 'Mission District', region: 'San Francisco', category: 'Neighborhoods', tagline: 'Murals, bookstores, and sidewalk cafes' },
  { id: 'haight-ashbury', name: 'Haight-Ashbury', neighborhood: 'Upper Haight', region: 'San Francisco', category: 'Neighborhoods', tagline: 'Vintage shops, record stores, and Victorians' },
  { id: 'north-beach-grant', name: 'North Beach & Grant Ave', neighborhood: 'North Beach', region: 'San Francisco', category: 'Neighborhoods', tagline: 'Espresso bars, bookshops, and alleyways' },
  { id: 'castro-plaza', name: 'Jane Warner Plaza', neighborhood: 'The Castro', region: 'San Francisco', category: 'Neighborhoods', tagline: 'Lively square beneath the Castro marquee' },
  { id: 'inner-sunset', name: 'Inner Sunset (9th & Irving)', neighborhood: 'Inner Sunset', region: 'San Francisco', category: 'Neighborhoods', tagline: 'Village hub of bakeries and bookshops' },
  { id: 'clement-street', name: 'Clement Street', neighborhood: 'Inner Richmond', region: 'San Francisco', category: 'Neighborhoods', tagline: 'Food corridor and Sunday farmers market' },
  { id: 'pier-39-embarcadero', name: 'Embarcadero & Pier 39', neighborhood: 'Waterfront', region: 'San Francisco', category: 'Neighborhoods', tagline: 'Sea lions, bay breezes, and boardwalks' },

  // ===================== BRISBANE & SOUTH (15-min drive) (14) =====================
  { id: 'san-bruno-mountain', name: 'San Bruno Mountain Park', neighborhood: 'Brisbane / Daly City', region: 'Brisbane & South', category: 'Hilltops & Views', tagline: 'Wildflower ridge trails and panoramic SF views' },
  { id: 'brisbane-community-park', name: 'Brisbane Community Park', neighborhood: 'Brisbane', region: 'Brisbane & South', category: 'Parks & Meadows', tagline: 'Sunny downtown Brisbane lawn and gazebo' },
  { id: 'sierra-point-marina', name: 'Sierra Point & Brisbane Marina', neighborhood: 'Brisbane', region: 'Brisbane & South', category: 'Waterfront & Beaches', tagline: 'Bay Trail waterfront promenade and yacht harbor' },
  { id: 'mussel-rock-park', name: 'Mussel Rock Park', neighborhood: 'Daly City', region: 'Brisbane & South', category: 'Waterfront & Beaches', tagline: 'Dramatic coastal bluffs and paragliding overlook' },
  { id: 'thornton-state-beach', name: 'Thornton State Beach', neighborhood: 'Daly City', region: 'Brisbane & South', category: 'Waterfront & Beaches', tagline: 'Quiet bluff-top trails above the Pacific' },
  { id: 'westlake-park-daly-city', name: 'Westlake Park', neighborhood: 'Daly City', region: 'Brisbane & South', category: 'Parks & Meadows', tagline: 'Spacious community park, fields, and picnic groves' },
  { id: 'marchbank-park', name: 'Marchbank Park', neighborhood: 'Daly City', region: 'Brisbane & South', category: 'Parks & Meadows', tagline: 'Neighborhood green and hillside recreation lawns' },
  { id: 'sign-hill-park', name: 'Sign Hill Park', neighborhood: 'South San Francisco', region: 'Brisbane & South', category: 'Hilltops & Views', tagline: 'Iconic hillside trail overlooking the South City letters' },
  { id: 'orange-memorial-park', name: 'Orange Memorial Park', neighborhood: 'South San Francisco', region: 'Brisbane & South', category: 'Parks & Meadows', tagline: 'Tree-shaded lawns, sculpture gardens, and picnic areas' },
  { id: 'oyster-point-park', name: 'Oyster Point Marina Park', neighborhood: 'South San Francisco', region: 'Brisbane & South', category: 'Waterfront & Beaches', tagline: 'Bayside lawns, fishing pier, and shoreline trail' },
  { id: 'sharp-park-beach', name: 'Sharp Park Beach & Pier', neighborhood: 'Pacifica', region: 'Brisbane & South', category: 'Waterfront & Beaches', tagline: 'Classic coastal pier and sandy promenade' },
  { id: 'mori-point', name: 'Mori Point', neighborhood: 'Pacifica', region: 'Brisbane & South', category: 'Hilltops & Views', tagline: 'Bootlegger\'s Steps and sweeping ocean headlands' },
  { id: 'linda-mar-beach', name: 'Pacifica State Beach (Linda Mar)', neighborhood: 'Pacifica', region: 'Brisbane & South', category: 'Waterfront & Beaches', tagline: 'Crescent surf beach and coastal boardwalk' },
  { id: 'junipero-serra-park', name: 'Junipero Serra County Park', neighborhood: 'San Bruno', region: 'Brisbane & South', category: 'Parks & Meadows', tagline: 'Shaded bay-view meadows and forested picnic trails' },

  // ===================== MARIN & HEADLANDS (15-min drive) (6) =====================
  { id: 'marin-headlands-hawk-hill', name: 'Marin Headlands & Hawk Hill', neighborhood: 'Sausalito', region: 'Marin & Headlands', category: 'Hilltops & Views', tagline: 'Iconic Golden Gate overlooks and ridge trails' },
  { id: 'rodeo-beach', name: 'Rodeo Beach & Lagoon', neighborhood: 'Marin Headlands', region: 'Marin & Headlands', category: 'Waterfront & Beaches', tagline: 'Pebble beach, footbridge, and coastal cliffs' },
  { id: 'fort-baker-cavallo', name: 'Fort Baker & Horseshoe Cove', neighborhood: 'Sausalito', region: 'Marin & Headlands', category: 'Waterfront & Beaches', tagline: 'Historic parade lawn right beneath the Golden Gate' },
  { id: 'dunphy-park-sausalito', name: 'Dunphy Park', neighborhood: 'Sausalito', region: 'Marin & Headlands', category: 'Waterfront & Beaches', tagline: 'Sunny bayside lawn, gazebo, and Richardson Bay views' },
  { id: 'gabrielson-park', name: 'Gabrielson Park', neighborhood: 'Sausalito', region: 'Marin & Headlands', category: 'Waterfront & Beaches', tagline: 'Waterfront plaza steps from the Sausalito ferry' },
  { id: 'tennessee-valley', name: 'Tennessee Valley Trailhead', neighborhood: 'Mill Valley', region: 'Marin & Headlands', category: 'Parks & Meadows', tagline: 'Gentle valley trail leading to a secluded cove' },

  // ===================== BAY ISLANDS & EAST (15-min drive) (5) =====================
  { id: 'treasure-island-lawn', name: 'Treasure Island Great Lawn', neighborhood: 'Treasure Island', region: 'Bay Islands & East', category: 'Waterfront & Beaches', tagline: 'Front-row views of the SF skyline across the Bay' },
  { id: 'yerba-buena-island-park', name: 'Yerba Buena Island Panorama Park', neighborhood: 'Yerba Buena Island', region: 'Bay Islands & East', category: 'Hilltops & Views', tagline: 'Hilltop art installation and 360-degree bridge views' },
  { id: 'emeryville-marina-park', name: 'Emeryville Marina Park', neighborhood: 'Emeryville', region: 'Bay Islands & East', category: 'Waterfront & Beaches', tagline: 'Peninsula lawn jutting out toward the Golden Gate' },
  { id: 'eastshore-state-park', name: 'McLaughlin Eastshore Park', neighborhood: 'Emeryville / Berkeley', region: 'Bay Islands & East', category: 'Waterfront & Beaches', tagline: 'Breezy bayfront trails and shoreline meadows' },
  { id: 'middle-harbor-shoreline', name: 'Middle Harbor Shoreline Park', neighborhood: 'West Oakland', region: 'Bay Islands & East', category: 'Waterfront & Beaches', tagline: 'Hidden waterfront amphitheater facing downtown SF' }
];

export const SF_LOCATION_MAP = new Map<string, SFLocation>(
  SF_LOCATIONS.map(loc => [loc.id, loc])
);

export const DEFAULT_LOCATION_ID = 'golden-gate-park';
