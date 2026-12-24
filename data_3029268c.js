
const destinations = [

    // 1. RAIGAD FORT
    {
        id: 1,
        name: "Raigad Fort",
        region: "Raigad",
        category: "Fort",
        image: "assets/images/raigad-fort.jpg",
        description: "Explore the historic hill fort associated with Chhatrapati Shivaji Maharaj, the capital of the Maratha Empire.",
        bestTime: "October to February",
        duration: "1 Day",

        howToReach: "Travel by road to Mahad and continue towards Pachad village. Visitors can trek to the fort or use the ropeway when operational.",

        travelTips: [
            "Wear comfortable trekking shoes.",
            "Carry sufficient drinking water.",
            "Start your visit early.",
            "Check ropeway availability before travelling."
        ],

        nearbyAttractions: [
            "Pachad Village",
            "Gandhar Pale Buddhist Caves"
        ],

        visitorInfo: {
            bestSeason: "October to February",
            recommendedDuration: "1 Day",
            transport: "Bus, Car, Trekking and Ropeway"
        }
    },

    // 2. PRATAPGAD FORT
    {
        id: 2,
        name: "Pratapgad",
        region: "Satara",
        category: "Fort",
        image: "assets/images/pratapgad.jpg",
        description: "Discover the historic fort associated with Chhatrapati Shivaji Maharaj and the famous Battle of Pratapgad.",
        bestTime: "October to March",
        duration: "1 Day",

        howToReach: "Travel to Mahabaleshwar by road and continue towards Pratapgad Fort by local transport or private vehicle.",

        travelTips: [
            "Wear comfortable footwear.",
            "Carry water and snacks.",
            "Be careful on steep steps.",
            "Respect the historic structures."
        ],

        nearbyAttractions: [
            "Mahabaleshwar",
            "Panchgani",
            "Afzal Khan Tomb"
        ],

        visitorInfo: {
            bestSeason: "October to March",
            recommendedDuration: "1 Day",
            transport: "Bus, Taxi and Private Car"
        }
    },

    // 3. MURUD-JANJIRA FORT
    {
        id: 3,
        name: "Murud-Janjira",
        region: "Raigad, Konkan",
        category: "Fort",
        image: "assets/images/murud-janjira.jpg",
        description: "Visit the remarkable island sea fort surrounded by the Arabian Sea, known for its impressive architecture.",
        bestTime: "October to March",
        duration: "1 Day",

        howToReach: "Travel to Murud town by road. Boats to the island fort generally operate from Rajapuri jetty, subject to sea and weather conditions.",

        travelTips: [
            "Check boat availability before visiting.",
            "Wear comfortable footwear.",
            "Carry drinking water.",
            "Follow boat safety instructions."
        ],

        nearbyAttractions: [
            "Murud Beach",
            "Kashid Beach",
            "Garambi Waterfall"
        ],

        visitorInfo: {
            bestSeason: "October to March",
            recommendedDuration: "1 Day",
            transport: "Bus, Car and Boat"
        }
    },

    // 4. SINDHUDURG FORT
    {
        id: 4,
        name: "Sindhudurg Fort",
        region: "Malvan, Sindhudurg",
        category: "Fort",
        image: "assets/images/sindhudurg-fort.jpg",
        description: "Discover the impressive sea fort built by Chhatrapati Shivaji Maharaj off the coast of Malvan.",
        bestTime: "November to February",
        duration: "1 Day",

        howToReach: "Reach Malvan town by road. Boats to Sindhudurg Fort are available from the Malvan jetty, depending on weather and sea conditions.",

        travelTips: [
            "Check boat timings before travelling.",
            "Carry sun protection.",
            "Wear comfortable footwear.",
            "Follow local boat safety instructions."
        ],

        nearbyAttractions: [
            "Malvan Beach",
            "Tarkarli Beach",
            "Rock Garden Malvan"
        ],

        visitorInfo: {
            bestSeason: "November to February",
            recommendedDuration: "1 Day",
            transport: "Bus, Car and Boat"
        }
    },

    // 5. AJANTA CAVES
    {
        id: 5,
        name: "Ajanta Caves",
        region: "Chhatrapati Sambhajinagar",
        category: "Cave",
        image: "assets/images/ajanta-caves.jpg",
        description: "Explore ancient Buddhist cave monuments famous for their paintings, sculptures and architectural heritage.",
        bestTime: "November to March",
        duration: "1 Day",

        howToReach: "Travel to Chhatrapati Sambhajinagar or Jalgaon by train or road. Continue to the Ajanta Caves area by road transport.",

        travelTips: [
            "Wear comfortable walking shoes.",
            "Carry drinking water.",
            "Avoid touching ancient paintings.",
            "Follow photography and monument rules."
        ],

        nearbyAttractions: [
            "Ajanta View Point",
            "Fardapur",
            "Local heritage attractions"
        ],

        visitorInfo: {
            bestSeason: "November to March",
            recommendedDuration: "1 Day",
            transport: "Bus, Taxi and Private Car"
        }
    },

    // 6. ELLORA CAVES
    {
        id: 6,
        name: "Ellora Caves",
        region: "Chhatrapati Sambhajinagar",
        category: "Cave",
        image: "assets/images/ellora-caves.jpg",
        description: "Experience extraordinary rock-cut temples and ancient Buddhist, Hindu and Jain architectural heritage.",
        bestTime: "October to March",
        duration: "1 Day",

        howToReach: "Travel to Chhatrapati Sambhajinagar by train, bus or flight. Ellora is accessible by road from the city.",

        travelTips: [
            "Wear comfortable walking shoes.",
            "Plan enough time to explore the caves.",
            "Carry drinking water.",
            "Respect the sculptures and heritage structures."
        ],

        nearbyAttractions: [
            "Grishneshwar Temple",
            "Daulatabad Fort",
            "Bibi Ka Maqbara"
        ],

        visitorInfo: {
            bestSeason: "October to March",
            recommendedDuration: "1 Day",
            transport: "Bus, Taxi and Private Car"
        }
    },

    // 7. ELEPHANTA CAVES
    {
        id: 7,
        name: "Elephanta Caves",
        region: "Mumbai Harbour",
        category: "Cave",
        image: "assets/images/elephanta-caves.jpg",
        description: "Discover ancient cave temples and remarkable stone sculptures on Elephanta Island near Mumbai.",
        bestTime: "November to February",
        duration: "Half Day",

        howToReach: "Reach the Gateway of India in Mumbai and take a passenger ferry to Elephanta Island, subject to ferry operations.",

        travelTips: [
            "Check ferry timings before visiting.",
            "Carry drinking water.",
            "Wear comfortable walking shoes.",
            "Keep the island clean."
        ],

        nearbyAttractions: [
            "Gateway of India",
            "Colaba",
            "Marine Drive"
        ],

        visitorInfo: {
            bestSeason: "November to February",
            recommendedDuration: "Half Day",
            transport: "Local Train, Bus and Ferry"
        }
    },

    // 8. LONAR CRATER LAKE
    {
        id: 8,
        name: "Lonar Crater Lake",
        region: "Buldhana",
        category: "Nature",
        image: "assets/images/lonar-lake.jpg",
        description: "Explore a fascinating lake formed inside an ancient meteorite impact crater, surrounded by natural and geological heritage.",
        bestTime: "November to February",
        duration: "1 Day",

        howToReach: "Travel to Lonar town in Buldhana district by road. Local transport can be used to reach the crater area.",

        travelTips: [
            "Carry drinking water.",
            "Wear comfortable walking shoes.",
            "Avoid littering around the lake.",
            "Follow local conservation guidelines."
        ],

        nearbyAttractions: [
            "Daitya Sudan Temple",
            "Lonar Wildlife Sanctuary",
            "Local heritage temples"
        ],

        visitorInfo: {
            bestSeason: "November to February",
            recommendedDuration: "1 Day",
            transport: "Bus, Taxi and Private Car"
        }
    },

    // 9. KAAS PLATEAU
    {
        id: 9,
        name: "Kaas Plateau",
        region: "Satara",
        category: "Nature",
        image: "assets/images/kaas-plateau.jpg",
        description: "Experience the seasonal wildflowers of this unique natural landscape, recognised for its biodiversity.",
        bestTime: "August to October",
        duration: "1 Day",

        howToReach: "Travel to Satara by road or rail and continue towards Kaas Plateau by local transport or private vehicle.",

        travelTips: [
            "Visit during the flowering season.",
            "Follow the visitor entry rules.",
            "Do not pluck flowers.",
            "Avoid stepping on protected vegetation."
        ],

        nearbyAttractions: [
            "Thoseghar Waterfall",
            "Sajjangad Fort",
            "Bamnoli"
        ],

        visitorInfo: {
            bestSeason: "August to October",
            recommendedDuration: "1 Day",
            transport: "Bus, Taxi and Private Car"
        }
    },

    // 10. RANDHA FALLS
    {
        id: 10,
        name: "Randha Falls",
        region: "Bhandardara",
        category: "Waterfall",
        image: "assets/images/randha-falls.jpg",
        description: "Enjoy the dramatic waterfall and scenic natural surroundings near Bhandardara in the Sahyadri region.",
        bestTime: "July to October",
        duration: "Half Day",

        howToReach: "Travel to Bhandardara by road from Igatpuri or Akole. Continue towards Randha Falls by local transport or private vehicle.",

        travelTips: [
            "Be careful on slippery surfaces.",
            "Avoid approaching restricted waterfall areas.",
            "Carry rain protection during monsoon.",
            "Follow local safety instructions."
        ],

        nearbyAttractions: [
            "Arthur Lake",
            "Wilson Dam",
            "Amruteshwar Temple"
        ],

        visitorInfo: {
            bestSeason: "July to October",
            recommendedDuration: "Half Day",
            transport: "Bus, Taxi and Private Car"
        }
    },

    // 11. TARKARLI
    {
        id: 11,
        name: "Tarkarli",
        region: "Sindhudurg",
        category: "Coast",
        image: "assets/images/tarkarli.jpg",
        description: "Discover clear coastal waters, beautiful beaches, water activities and traditional Konkan village life.",
        bestTime: "October to March",
        duration: "2 Days",

        howToReach: "Travel to Sindhudurg or Kudal by train or road and continue towards Tarkarli by local transport.",

        travelTips: [
            "Check sea conditions before water activities.",
            "Use authorised activity operators.",
            "Carry sunscreen and drinking water.",
            "Keep the beach clean."
        ],

        nearbyAttractions: [
            "Devbag Beach",
            "Malvan",
            "Sindhudurg Fort"
        ],

        visitorInfo: {
            bestSeason: "October to March",
            recommendedDuration: "2 Days",
            transport: "Train, Bus, Taxi and Private Car"
        }
    },

    // 12. MATHERAN
    {
        id: 12,
        name: "Matheran",
        region: "Raigad",
        category: "Hill Station",
        image: "assets/images/matheran.jpg",
        description: "Enjoy a peaceful hill station known for its viewpoints, greenery and vehicle-restricted environment.",
        bestTime: "October to May",
        duration: "2 Days",

        howToReach: "Travel to Neral by train or road. Continue towards Matheran using the available local transport options or the toy train when operational.",

        travelTips: [
            "Wear comfortable walking shoes.",
            "Carry drinking water.",
            "Check toy train availability.",
            "Follow local vehicle restrictions."
        ],

        nearbyAttractions: [
            "Panorama Point",
            "Louisa Point",
            "Charlotte Lake",
            "Echo Point"
        ],

        visitorInfo: {
            bestSeason: "October to May",
            recommendedDuration: "2 Days",
            transport: "Train, Taxi and Walking"
        }
    }

];
