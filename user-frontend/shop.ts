// ── SHOP-DATA-START ─────────────────────
// Life Pharmacy (Sector 143B, Noida) — verified from Google Maps:
// Place ID: ChIJyTPMyUrpDDkRsqm2HGAgu9s
// Coordinates: 28.5003619, 77.4214539
// Rating: 5.0 from 41 Google reviews (39x 5-star, 2x 4-star)
// Primary chat: WhatsApp
//
// Note: Separate WhatsApp URL, email, website, and
// teleconsultation are not listed on Google Maps.
// Phone +91 85957 29548 is used for WhatsApp pending
// owner confirmation.
export const shop = {
    name: "Life Pharmacy",
    kind: "Pharmacy",
    address:
        "Victory Crossroads, Sec 143, Dr Lal Path, Sector 143B, Noida, Uttar Pradesh 201304",
    area: "Sector 143B, Noida",
    hours: "Open daily, 8 AM – 11 PM",
    // Formatted for display; normalised to 10 digits for tel:/wa.me links
    phone: "+91 85957 29548",
    // Primary chat is WhatsApp; confirm with owner if different
    whatsapp: "+91 85957 29548",
    mapsUrl:
        "https://www.google.com/maps/place/?q=place_id:ChIJyTPMyUrpDDkRsqm2HGAgu9s",
    stock: [
        // Default categories. Confirm with the shop and trim.
        "Tablets & capsules",
        "Syrups",
        "Baby care",
        "Health devices",
    ],
    specialities: [] as {
        name: string;
        detail: string;
    }[],
    palette: {
        accent: "#0B4F6C",
        surface: "#FFFFFF",
        ink: "#0F2430",
        hairline: "#D4E5EA",
        warm: "#B87B3E",
    },
};
// ── SHOP-DATA-END ───────────────────────
