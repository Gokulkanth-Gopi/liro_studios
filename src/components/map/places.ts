export type Place = {
    name: string;
    lat: number;
    lng: number;
    /** How close the street map goes in. A city shows its streets, a state or country its towns. */
    zoom: number;
};

/** Every route on the globe starts here. Salem city centre, not a street address. */
export const HUB: Place = { name: "Salem, Tamil Nadu", lat: 11.6643, lng: 78.146, zoom: 15 };

export const PLACES: Place[] = [
    { name: "California, US", lat: 36.7783, lng: -119.42, zoom: 6.2 },
    { name: "Texas, US", lat: 31.9686, lng: -99.9, zoom: 6.2 },
    { name: "Canada", lat: 43.6525, lng: -79.3817, zoom: 13.5 },
    { name: "London, UK", lat: 51.5074, lng: -0.13, zoom: 13.5 },
    { name: "Kuwait", lat: 29.3759, lng: 47.98, zoom: 13 },
    { name: "Nepal", lat: 28.3949, lng: 84.12, zoom: 7 },
    { name: "Singapore", lat: 1.3521, lng: 103.82, zoom: 12 },
    { name: "Malaysia", lat: 4.2105, lng: 101.98, zoom: 6.8 },
    { name: "Philippines", lat: 12.8797, lng: 121.77, zoom: 5.6 },
];
