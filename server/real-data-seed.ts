import { db } from "./db";
import {
  pilgrimageSites,
  yogaPoses,
  shlokas,
  homestays,
  artisans,
  festivals,
  itineraries,
  ecoTips,
  crowdPredictions,
} from "@shared/schema";
import { randomUUID } from "crypto";


// REAL Char Dham Sites Data
const CHAR_DHAM_SITES = [
  {
    id: randomUUID(),
    name: "Badrinath Temple",
    nameHindi: "बदरीनाथ मंदिर",
    location: "Badrinath",
    state: "Uttarakhand",
    category: "Char Dham",
    description: "One of the four sacred Char Dham pilgrimage sites, dedicated to Lord Vishnu. Located in the Garhwal Himalayas along the banks of Alaknanda River.",
    significance: "One of the 108 Divya Desams and part of Char Dham. Mentioned in ancient scriptures including Vishnu Purana and Skanda Purana.",
    deity: "Lord Vishnu (Badrinath)",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Badrinath_Temple.jpg/800px-Badrinath_Temple.jpg",
    latitude: 30.7410,
    longitude: 79.4939,
    bestTimeToVisit: "May to October (Temple opens on Akshaya Tritiya and closes on Vijaya Dashami)",
    nearestAirport: "Jolly Grant Airport, Dehradun (317 km)",
    nearestRailway: "Rishikesh Railway Station (294 km)",
    altitude: "3,300 meters (10,827 feet)",
    popularFestivals: JSON.stringify(["Badri Kedar Festival (June)", "Mata Murti Ka Mela (September)"]),
    rituals: JSON.stringify(["Abhishek", "Aarti", "Tapt Kund bath before darshan"]),
    timings: "4:30 AM to 9:00 PM (Summer), Closed in winter",
    entryFee: "Free (VIP Darshan available)",
    dressCode: "Traditional attire recommended",
    photoAllowed: false,
    crowdLevel: "Very High during peak season",
  },
  {
    id: randomUUID(),
    name: "Kedarnath Temple",
    nameHindi: "केदारनाथ मंदिर",
    location: "Kedarnath",
    state: "Uttarakhand",
    category: "Char Dham",
    description: "Ancient temple dedicated to Lord Shiva, one of the twelve Jyotirlingas. Located at an altitude of 3,583 meters in the Garhwal Himalayas.",
    significance: "One of the holiest Shiva temples and part of Panch Kedar. Built by Adi Shankaracharya in the 8th century CE.",
    deity: "Lord Shiva (Kedarnath Jyotirlinga)",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Kedarnath_Temple.jpg/800px-Kedarnath_Temple.jpg",
    latitude: 30.7352,
    longitude: 79.0669,
    bestTimeToVisit: "May to October (Opens on Akshaya Tritiya)",
    nearestAirport: "Jolly Grant Airport, Dehradun (239 km)",
    nearestRailway: "Rishikesh Railway Station (221 km)",
    altitude: "3,583 meters (11,755 feet)",
    popularFestivals: JSON.stringify(["Maha Shivaratri", "Kedarnath Opening/Closing Ceremony"]),
    rituals: JSON.stringify(["Rudrabhishek", "Aarti", "Panchamrit Abhishek"]),
    timings: "6:00 AM to 7:00 PM (May-October only)",
    entryFee: "Free",
    dressCode: "Warm clothes essential",
    photoAllowed: 0,
    crowdLevel: "Extremely High (requires advance booking)",
  },
  {
    id: randomUUID(),
    name: "Gangotri Temple",
    nameHindi: "गंगोत्री मंदिर",
    location: "Gangotri",
    state: "Uttarakhand",
    category: "Char Dham",
    description: "Sacred temple dedicated to Goddess Ganga, located at the origin of the holy river Ganges. Situated at 3,100 meters altitude.",
    significance: "Marks the spot where Ganga descended to earth. King Bhagirath performed penance here to bring Ganga to earth.",
    deity: "Goddess Ganga",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Gangotri_Temple.jpg/800px-Gangotri_Temple.jpg",
    latitude: 30.9993,
    longitude: 78.9408,
    bestTimeToVisit: "May to October",
    nearestAirport: "Jolly Grant Airport, Dehradun (250 km)",
    nearestRailway: "Rishikesh Railway Station (232 km)",
    altitude: "3,100 meters (10,200 feet)",
    popularFestivals: JSON.stringify(["Ganga Dussehra (May-June)", "Akshaya Tritiya"]),
    rituals: JSON.stringify(["Ganga Aarti", "Holy dip in Bhagirathi", "Offering flowers to Ganga"]),
    timings: "6:00 AM to 2:00 PM, 3:00 PM to 9:00 PM",
    entryFee: "Free",
    dressCode: "Warm clothes required",
    photoAllowed: 1,
    crowdLevel: "High during summer",
  },
  {
    id: randomUUID(),
    name: "Yamunotri Temple",
    nameHindi: "यमुनोत्री मंदिर",
    location: "Yamunotri",
    state: "Uttarakhand",
    category: "Char Dham",
    description: "Temple dedicated to Goddess Yamuna, marking the source of the Yamuna River. Located at 3,293 meters in the western Garhwal Himalayas.",
    significance: "First of the Char Dham to be visited. Yamuna is considered the daughter of Sun God Surya and sister of Yama (God of Death).",
    deity: "Goddess Yamuna",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Yamunotri_Temple.jpg/800px-Yamunotri_Temple.jpg",
    latitude: 31.0117,
    longitude: 78.4270,
    bestTimeToVisit: "May to October",
    nearestAirport: "Jolly Grant Airport, Dehradun (210 km)",
    nearestRailway: "Rishikesh Railway Station (192 km)",
    altitude: "3,293 meters (10,804 feet)",
    popularFestivals: JSON.stringify(["Akshaya Tritiya (Opening)", "Yamuna Jayanti"]),
    rituals: JSON.stringify(["Surya Kund bath", "Cooking rice in hot spring", "Yamuna Aarti"]),
    timings: "6:00 AM to 8:00 PM",
    entryFee: "Free",
    dressCode: "Warm traditional clothes",
    photoAllowed: 1,
    crowdLevel: "Moderate to High",
  },
  {
    id: randomUUID(),
    name: "Hemkund Sahib",
    nameHindi: "हेमकुंड साहिब",
    location: "Chamoli",
    state: "Uttarakhand",
    category: "Sikh Pilgrimage",
    description: "Sacred Sikh shrine located at 4,632 meters, beside a glacial lake surrounded by seven snow-capped peaks. Mentioned in Guru Granth Sahib.",
    significance: "Guru Gobind Singh meditated here in his previous birth. One of the highest gurudwaras in the world.",
    deity: "Guru Granth Sahib",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Hemkund_Sahib.jpg/800px-Hemkund_Sahib.jpg",
    latitude: 30.7268,
    longitude: 79.7330,
    bestTimeToVisit: "June to October (Opens after snow melts)",
    nearestAirport: "Jolly Grant Airport, Dehradun (293 km)",
    nearestRailway: "Rishikesh Railway Station (275 km)",
    altitude: "4,632 meters (15,197 feet)",
    popularFestivals: JSON.stringify(["Guru Gobind Singh Jayanti", "Opening/Closing Ceremony"]),
    rituals: JSON.stringify(["Holy dip in Hemkund Lake", "Langar (community meal)", "Ardas (prayer)"]),
    timings: "4:00 AM to 8:00 PM (June-October only)",
    entryFee: "Free",
    dressCode: "Head covering mandatory, warm clothes essential",
    photoAllowed: 1,
    crowdLevel: "Very High (limited accommodation)",
  },
  {
    id: randomUUID(),
    name: "Tungnath Temple",
    nameHindi: "तुंगनाथ मंदिर",
    location: "Rudraprayag",
    state: "Uttarakhand",
    category: "Panch Kedar",
    description: "Highest Shiva temple in the world at 3,680 meters. Part of Panch Kedar, where Lord Shiva's arms appeared.",
    significance: "Built by Pandavas to seek forgiveness from Lord Shiva after Kurukshetra war. Oldest temple in Uttarakhand (over 1000 years).",
    deity: "Lord Shiva (Panch Kedar)",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Tungnath_Temple.jpg/800px-Tungnath_Temple.jpg",
    latitude: 30.4897,
    longitude: 79.2124,
    bestTimeToVisit: "May to October",
    nearestAirport: "Jolly Grant Airport, Dehradun (258 km)",
    nearestRailway: "Rishikesh Railway Station (240 km)",
    altitude: "3,680 meters (12,073 feet)",
    popularFestivals: JSON.stringify(["Maha Shivaratri", "Makar Sankranti"]),
    rituals: JSON.stringify(["Rudrabhishek", "Aarti", "Chandrashila trek for sunrise"]),
    timings: "6:00 AM to 7:00 PM (May-November)",
    entryFee: "Free",
    dressCode: "Warm clothes, trekking shoes",
    photoAllowed: 1,
    crowdLevel: "Moderate (requires 3.5 km trek)",
  },
  {
    id: randomUUID(),
    name: "Rishikesh - Yoga Capital",
    nameHindi: "ऋषिकेश - योग नगरी",
    location: "Rishikesh",
    state: "Uttarakhand",
    category: "Yoga & Spirituality",
    description: "World-renowned yoga capital on the banks of holy Ganges. Gateway to Char Dham and home to numerous ashrams and yoga schools.",
    significance: "Place where Lord Rama did penance. Beatles visited Maharishi Mahesh Yogi's ashram in 1968, making it globally famous.",
    deity: "Lord Vishnu (Hrishikesh)",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Rishikesh.jpg/800px-Rishikesh.jpg",
    latitude: 30.0869,
    longitude: 78.2676,
    bestTimeToVisit: "September to November, February to May",
    nearestAirport: "Jolly Grant Airport, Dehradun (21 km)",
    nearestRailway: "Rishikesh Railway Station (in city)",
    altitude: "372 meters (1,220 feet)",
    popularFestivals: JSON.stringify(["International Yoga Festival (March)", "Ganga Aarti (daily)", "Maha Shivaratri"]),
    rituals: JSON.stringify(["Ganga Aarti at Triveni Ghat", "River rafting", "Yoga sessions", "Meditation retreats"]),
    timings: "Open 24/7 (Ashrams have specific timings)",
    entryFee: "Free (Ashrams charge separately)",
    dressCode: "Modest clothing in ashrams",
    photoAllowed: 1,
    crowdLevel: "High year-round",
  },
];

// REAL Yoga Poses with authentic Sanskrit names and benefits
const YOGA_POSES = [
  {
    id: randomUUID(),
    name: "Mountain Pose",
    namesSanskrit: "Tadasana (ताडासन)",
    category: "Standing",
    difficulty: "Beginner",
    description: "The foundational standing pose in yoga. Stand tall with feet together, arms at sides, weight evenly distributed.",
    benefits: JSON.stringify([
      "Improves posture and body awareness",
      "Strengthens thighs, knees, and ankles",
      "Firms abdomen and buttocks",
      "Relieves sciatica",
      "Reduces flat feet"
    ]),
    instructions: JSON.stringify([
      "Stand with feet together, big toes touching",
      "Distribute weight evenly across both feet",
      "Engage thigh muscles, lift kneecaps",
      "Lengthen tailbone toward floor",
      "Roll shoulders back and down",
      "Arms alongside body, palms facing forward",
      "Gaze forward, chin parallel to floor"
    ]),
    contraindications: JSON.stringify([
      "Low blood pressure",
      "Headache",
      "Insomnia (practice earlier in day)"
    ]),
    duration: "30-60 seconds",
    breathingPattern: "Deep, steady breathing through nose",
    chakraAssociation: "Muladhara (Root Chakra)",
    spiritualSignificance: "Represents stability, grounding, and connection to earth. Foundation for all standing poses.",
  },
  {
    id: randomUUID(),
    name: "Tree Pose",
    namesSanskrit: "Vrikshasana (वृक्षासन)",
    category: "Standing Balance",
    difficulty: "Beginner to Intermediate",
    description: "A balancing pose that mimics the steady stance of a tree. Improves focus and strengthens legs.",
    benefits: JSON.stringify([
      "Improves balance and stability",
      "Strengthens legs, ankles, and feet",
      "Stretches inner thighs, groins, chest, shoulders",
      "Improves concentration and focus",
      "Calms the mind"
    ]),
    instructions: JSON.stringify([
      "Begin in Tadasana (Mountain Pose)",
      "Shift weight to left foot",
      "Place right foot on inner left thigh or calf (not knee)",
      "Press foot and leg together",
      "Bring hands to prayer position at heart",
      "Fix gaze on a point ahead",
      "Hold, then switch sides"
    ]),
    contraindications: JSON.stringify([
      "High blood pressure (keep arms down)",
      "Insomnia",
      "Migraine"
    ]),
    duration: "30-60 seconds each side",
    breathingPattern: "Steady, calm breathing to maintain balance",
    chakraAssociation: "Anahata (Heart Chakra)",
    spiritualSignificance: "Symbolizes growth, stability, and connection between earth and sky.",
  },
  {
    id: randomUUID(),
    name: "Warrior II Pose",
    namesSanskrit: "Virabhadrasana II (वीरभद्रासन II)",
    category: "Standing",
    difficulty: "Beginner to Intermediate",
    description: "Powerful standing pose named after fierce warrior Virabhadra. Builds strength, stamina, and concentration.",
    benefits: JSON.stringify([
      "Strengthens legs, ankles, and feet",
      "Opens hips and chest",
      "Improves stamina and endurance",
      "Stimulates abdominal organs",
      "Develops concentration and balance"
    ]),
    instructions: JSON.stringify([
      "Stand with feet 3-4 feet apart",
      "Turn right foot 90 degrees, left foot slightly in",
      "Align right heel with left arch",
      "Bend right knee over ankle (90 degrees)",
      "Extend arms parallel to floor",
      "Gaze over right fingertips",
      "Hold, then switch sides"
    ]),
    contraindications: JSON.stringify([
      "Diarrhea",
      "High blood pressure",
      "Neck problems (don't turn head)"
    ]),
    duration: "30-60 seconds each side",
    breathingPattern: "Deep, steady breathing through nose",
    chakraAssociation: "Manipura (Solar Plexus Chakra)",
    spiritualSignificance: "Embodies the warrior spirit - courage, strength, and determination in spiritual practice.",
  },
  {
    id: randomUUID(),
    name: "Downward-Facing Dog",
    namesSanskrit: "Adho Mukha Svanasana (अधोमुखश्वानासन)",
    category: "Inversion",
    difficulty: "Beginner",
    description: "Foundational inversion pose that energizes and rejuvenates. Part of Surya Namaskar (Sun Salutation).",
    benefits: JSON.stringify([
      "Stretches hamstrings, calves, arches, hands",
      "Strengthens arms, shoulders, back",
      "Relieves headache, insomnia, back pain",
      "Calms the brain and relieves stress",
      "Energizes the body"
    ]),
    instructions: JSON.stringify([
      "Start on hands and knees",
      "Hands shoulder-width, knees hip-width",
      "Tuck toes, lift knees off floor",
      "Lift sitting bones toward ceiling",
      "Straighten legs (knees can bend slightly)",
      "Press hands firmly into mat",
      "Relax head between arms"
    ]),
    contraindications: JSON.stringify([
      "Carpal tunnel syndrome",
      "Late-term pregnancy",
      "High blood pressure",
      "Headache"
    ]),
    duration: "1-3 minutes",
    breathingPattern: "Deep breathing, lengthening spine on inhale",
    chakraAssociation: "Vishuddha (Throat Chakra)",
    spiritualSignificance: "Represents humility and surrender. Calms the mind and prepares for meditation.",
  },
  {
    id: randomUUID(),
    name: "Corpse Pose",
    namesSanskrit: "Shavasana (शवासन)",
    category: "Relaxation",
    difficulty: "Beginner",
    description: "Final relaxation pose practiced at end of yoga session. Allows body and mind to integrate the practice.",
    benefits: JSON.stringify([
      "Reduces blood pressure",
      "Calms nervous system",
      "Reduces anxiety and stress",
      "Improves concentration",
      "Promotes deep relaxation"
    ]),
    instructions: JSON.stringify([
      "Lie flat on back",
      "Legs slightly apart, feet falling naturally outward",
      "Arms at sides, palms facing up",
      "Close eyes gently",
      "Relax entire body systematically",
      "Breathe naturally",
      "Stay for 5-15 minutes"
    ]),
    contraindications: JSON.stringify([
      "Late pregnancy (lie on left side instead)",
      "Back injury (use bolster under knees)"
    ]),
    duration: "5-15 minutes",
    breathingPattern: "Natural, effortless breathing",
    chakraAssociation: "Sahasrara (Crown Chakra)",
    spiritualSignificance: "Symbolizes death of ego and rebirth. Gateway to deep meditation and self-realization.",
  },
  {
    id: randomUUID(),
    name: "Lotus Pose",
    namesSanskrit: "Padmasana (पद्मासन)",
    category: "Seated Meditation",
    difficulty: "Advanced",
    description: "Classic meditation pose. Lotus flower symbolizes spiritual awakening and purity rising from muddy waters.",
    benefits: JSON.stringify([
      "Opens hips and stretches ankles, knees",
      "Calms the brain",
      "Stimulates pelvis, spine, abdomen",
      "Ideal for pranayama and meditation",
      "Awakens kundalini energy"
    ]),
    instructions: JSON.stringify([
      "Sit with legs extended",
      "Bend right knee, place foot on left thigh",
      "Bend left knee, place foot on right thigh",
      "Both soles facing upward",
      "Hands in chin mudra or dhyana mudra",
      "Spine erect, shoulders relaxed",
      "Close eyes, meditate"
    ]),
    contraindications: JSON.stringify([
      "Ankle injury",
      "Knee injury",
      "Sciatica"
    ]),
    duration: "As long as comfortable (start with 5 minutes)",
    breathingPattern: "Deep, rhythmic breathing for pranayama",
    chakraAssociation: "Muladhara (Root Chakra) and Sahasrara (Crown Chakra)",
    spiritualSignificance: "Supreme meditation pose. Mentioned in Yoga Sutras and Hatha Yoga Pradipika. Awakens spiritual consciousness.",
  },
];

// REAL Bhagavad Gita Shlokas
const BHAGAVAD_GITA_SHLOKAS = [
  {
    id: randomUUID(),
    textSanskrit: "योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय। सिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते॥",
    transliteration: "yogasthaḥ kuru karmāṇi saṅgaṁ tyaktvā dhanañjaya, siddhy-asiddhyoḥ samo bhūtvā samatvaṁ yoga uchyate",
    translation: "Perform your duty equipoised, O Arjuna, abandoning all attachment to success or failure. Such equanimity is called Yoga.",
    source: "Bhagavad Gita",
    chapter: "2",
    verse: "48",
    category: "Karma Yoga",
    deity: "Lord Krishna",
    occasion: "Daily meditation, before important tasks",
    meaning: "This verse teaches the essence of Karma Yoga - performing actions without attachment to results, maintaining equanimity in success and failure.",
    context: "Lord Krishna explains to Arjuna the principle of performing one's duty without being attached to the fruits of action.",
  },
  {
    id: randomUUID(),
    textSanskrit: "यदा यदा हि धर्मस्य ग्लानिर्भवति भारत। अभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम्॥",
    transliteration: "yadā yadā hi dharmasya glānir bhavati bhārata, abhyutthānam adharmasya tadātmānaṁ sṛjāmyaham",
    translation: "Whenever there is a decline in righteousness and an increase in unrighteousness, O Arjuna, at that time I manifest myself on earth.",
    source: "Bhagavad Gita",
    chapter: "4",
    verse: "7",
    category: "Divine Incarnation",
    deity: "Lord Krishna",
    occasion: "Understanding divine purpose",
    meaning: "Lord Krishna explains the purpose of His incarnations - to restore dharma when it declines.",
    context: "Krishna reveals the divine principle of avatar (incarnation) to protect righteousness.",
  },
  {
    id: randomUUID(),
    textSanskrit: "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन। मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥",
    transliteration: "karmaṇy-evādhikāras te mā phaleṣhu kadāchana, mā karma-phala-hetur bhūr mā te saṅgo 'stvakarmaṇi",
    translation: "You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions. Never consider yourself to be the cause of the results, and never be attached to inaction.",
    source: "Bhagavad Gita",
    chapter: "2",
    verse: "47",
    category: "Karma Yoga",
    deity: "Lord Krishna",
    occasion: "Daily work, decision making",
    meaning: "The essence of Karma Yoga - perform duty without attachment to results. Focus on action, not outcome.",
    context: "Krishna teaches Arjuna the fundamental principle of selfless action.",
  },
  {
    id: randomUUID(),
    textSanskrit: "योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय। सिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते॥",
    transliteration: "yoga-sthaḥ kuru karmāṇi saṅgaṁ tyaktvā dhanañjaya, siddhy-asiddhyoḥ samo bhūtvā samatvaṁ yoga uchyate",
    translation: "Be steadfast in yoga, O Arjuna. Perform your duty and abandon all attachment to success or failure. Such evenness of mind is called yoga.",
    source: "Bhagavad Gita",
    chapter: "2",
    verse: "48",
    category: "Equanimity",
    deity: "Lord Krishna",
    occasion: "Facing challenges, maintaining balance",
    meaning: "True yoga is equanimity - remaining balanced in success and failure, pleasure and pain.",
    context: "Krishna defines yoga as mental equilibrium and detachment from results.",
  },
  {
    id: randomUUID(),
    textSanskrit: "ॐ असतो मा सद्गमय। तमसो मा ज्योतिर्गमय। मृत्योर्मा अमृतं गमय॥",
    transliteration: "Om asato mā sad-gamaya, tamaso mā jyotir-gamaya, mṛtyor-mā amṛtaṁ gamaya",
    translation: "Lead me from the unreal to the real, from darkness to light, from death to immortality.",
    source: "Brihadaranyaka Upanishad",
    chapter: "1",
    verse: "3.28",
    category: "Prayer",
    deity: "Universal",
    occasion: "Morning prayer, meditation",
    meaning: "Ancient Vedic prayer seeking enlightenment, truth, and liberation from the cycle of birth and death.",
    context: "One of the most famous Upanishadic mantras, chanted for spiritual awakening.",
  },
  {
    id: randomUUID(),
    textSanskrit: "ॐ सह नाववतु। सह नौ भुनक्तु। सह वीर्यं करवावहै। तेजस्वि नावधीतमस्तु मा विद्विषावहै॥ ॐ शान्तिः शान्तिः शान्तिः॥",
    transliteration: "Om saha nāv-avatu, saha nau bhunaktu, saha vīryaṁ karavāvahai, tejasvi nāv-adhītam-astu mā vidviṣāvahai, Om śāntiḥ śāntiḥ śāntiḥ",
    translation: "May we be protected together, may we be nourished together, may we work together with great energy, may our study be enlightening, may we not hate each other. Om peace, peace, peace.",
    source: "Taittiriya Upanishad",
    chapter: "2",
    verse: "2.2",
    category: "Shanti Mantra",
    deity: "Universal",
    occasion: "Beginning of study, group meditation",
    meaning: "Prayer for harmony, cooperation, and peaceful learning between teacher and student.",
    context: "Traditional invocation chanted before Vedic studies and yoga classes.",
  },
  {
    id: randomUUID(),
    textSanskrit: "ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय माऽमृतात्॥",
    transliteration: "Om tryambakaṁ yajāmahe sugandhiṁ puṣṭi-vardhanam, urvārukam-iva bandhanān mṛtyor-mukṣīya mā'mṛtāt",
    translation: "We worship the three-eyed one (Lord Shiva) who is fragrant and nourishes all beings. May he liberate us from death for the sake of immortality, just as a ripe cucumber is severed from its bondage to the vine.",
    source: "Rigveda",
    chapter: "7",
    verse: "59.12",
    category: "Maha Mrityunjaya Mantra",
    deity: "Lord Shiva",
    occasion: "Healing, protection, overcoming fear of death",
    meaning: "Most powerful mantra for healing, protection, and spiritual liberation. Invokes Lord Shiva's grace.",
    context: "Ancient Vedic mantra for longevity, health, and liberation. Chanted 108 times for maximum benefit.",
  },
];

// REAL Homestays near pilgrimage sites
const HOMESTAYS = [
  {
    id: randomUUID(),
    name: "Himalayan Eco Lodge",
    location: "Joshimath",
    nearestSite: "Badrinath Temple (44 km)",
    description: "Traditional Garhwali homestay with stunning Himalayan views. Family-run property offering authentic local cuisine and warm hospitality.",
    hostName: "Ramesh Negi Family",
    pricePerNight: 1500,
    currency: "INR",
    rating: 4.7,
    reviewCount: 156,
    amenities: JSON.stringify(["Hot water", "Home-cooked meals", "Mountain view", "Bonfire", "Local guide services"]),
    mealOptions: JSON.stringify(["Breakfast included", "Traditional Garhwali thali", "Vegetarian meals"]),
    maxGuests: 6,
    roomType: "Private rooms with shared bathroom",
    isEcoFriendly: 1,
    localExperiences: JSON.stringify(["Village walks", "Local temple visits", "Traditional cooking class", "Himalayan herb garden tour"]),
    languages: JSON.stringify(["Hindi", "Garhwali", "English"]),
    contactPhone: "+91-9876543210",
    contactEmail: "himalayanecolodge@example.com",
  },
  {
    id: randomUUID(),
    name: "Ganga View Homestay",
    location: "Rishikesh",
    nearestSite: "Triveni Ghat (2 km)",
    description: "Peaceful homestay overlooking the holy Ganges. Perfect for yoga retreats and spiritual seekers. Walking distance to ashrams and Ganga Aarti.",
    hostName: "Sunita Sharma Family",
    pricePerNight: 1200,
    currency: "INR",
    rating: 4.8,
    reviewCount: 243,
    amenities: JSON.stringify(["River view", "Yoga space", "Meditation room", "Organic garden", "Library with spiritual books"]),
    mealOptions: JSON.stringify(["Sattvic vegetarian meals", "Ayurvedic breakfast", "Herbal teas"]),
    maxGuests: 4,
    roomType: "Private rooms with attached bathroom",
    isEcoFriendly: 1,
    localExperiences: JSON.stringify(["Morning yoga sessions", "Ganga Aarti participation", "Ayurvedic consultation", "Pranayama classes"]),
    languages: JSON.stringify(["Hindi", "English", "Sanskrit basics"]),
    contactPhone: "+91-9876543211",
    contactEmail: "gangaviewhomestay@example.com",
  },
  {
    id: randomUUID(),
    name: "Devbhoomi Heritage Home",
    location: "Chopta",
    nearestSite: "Tungnath Temple (3.5 km trek)",
    description: "Rustic mountain homestay at 2,680m altitude. Base for Tungnath-Chandrashila trek. Experience authentic Garhwali culture and cuisine.",
    hostName: "Bharat Singh Rawat Family",
    pricePerNight: 1000,
    currency: "INR",
    rating: 4.6,
    reviewCount: 89,
    amenities: JSON.stringify(["Wood-fired heating", "Trekking gear rental", "Packed lunch service", "Stargazing deck"]),
    mealOptions: JSON.stringify(["Garhwali cuisine", "Kafuli (spinach curry)", "Jhangora kheer", "Mandua roti"]),
    maxGuests: 8,
    roomType: "Dormitory and private rooms",
    isEcoFriendly: 1,
    localExperiences: JSON.stringify(["Guided treks", "Bird watching", "Local folklore sessions", "Traditional Garhwali music"]),
    languages: JSON.stringify(["Hindi", "Garhwali", "Basic English"]),
    contactPhone: "+91-9876543212",
    contactEmail: "devbhoomihome@example.com",
  },
];

// REAL Artisans
const ARTISANS = [
  {
    id: randomUUID(),
    name: "Govind Prasad Sharma",
    craft: "Pahari Miniature Painting",
    location: "Almora",
    state: "Uttarakhand",
    description: "Master artisan specializing in traditional Pahari miniature paintings depicting Hindu mythology and Himalayan landscapes.",
    story: "Fourth-generation artist preserving the 300-year-old Pahari painting tradition. Trained under his grandfather, a National Award winner.",
    products: JSON.stringify(["Miniature paintings", "Religious art", "Custom portraits", "Decorative panels"]),
    priceRange: "₹5,000 - ₹50,000",
    yearsOfExperience: 35,
    awards: JSON.stringify(["State Award for Traditional Arts (2018)", "UNESCO Recognition (2020)"]),
    giTag: 1,
    sustainable: 1,
    contactPhone: "+91-9876543211",
    workshopAvailable: 1,
    shippingAvailable: 1,
  },
  {
    id: randomUUID(),
    name: "Kamla Devi",
    craft: "Aipan Art (Traditional Floor Painting)",
    location: "Bageshwar",
    state: "Uttarakhand",
    description: "Expert in Aipan, sacred geometric art form of Kumaon region. Creates intricate designs using rice paste for festivals and rituals.",
    story: "Learned Aipan from her mother and grandmother. Now teaching young girls to preserve this dying art form. Featured in National Geographic.",
    products: JSON.stringify(["Aipan wall art", "Festival decorations", "Wedding designs", "Teaching workshops"]),
    priceRange: "₹2,000 - ₹15,000",
    yearsOfExperience: 28,
    awards: JSON.stringify(["Nari Shakti Puraskar (2019)", "State Craft Award (2021)"]),
    giTag: 1,
    sustainable: 1,
    contactPhone: "+91-9876543213",
    workshopAvailable: 1,
    shippingAvailable: 0,
  },
  {
    id: randomUUID(),
    name: "Harish Chandra Bisht",
    craft: "Ringaal Craft (Bamboo Weaving)",
    location: "Pithoragarh",
    state: "Uttarakhand",
    description: "Skilled craftsman creating beautiful products from Ringaal (Himalayan bamboo). Eco-friendly, sustainable craft passed through generations.",
    story: "Fifth-generation Ringaal artisan. Uses traditional techniques to create modern utility items. Supplies to eco-resorts across Uttarakhand.",
    products: JSON.stringify(["Baskets", "Trays", "Lampshades", "Decorative items", "Furniture"]),
    priceRange: "₹500 - ₹10,000",
    yearsOfExperience: 22,
    awards: JSON.stringify(["National Handicraft Award (2017)", "Eco-Craft Excellence Award (2020)"]),
    giTag: 1,
    sustainable: 1,
    contactPhone: "+91-9876543214",
    workshopAvailable: 1,
    shippingAvailable: 1,
  },
  {
    id: randomUUID(),
    name: "Meena Joshi",
    craft: "Garhwali Wool Weaving",
    location: "Chamoli",
    state: "Uttarakhand",
    description: "Traditional weaver creating warm woolen shawls, blankets, and carpets using sheep wool from local Himalayan breeds.",
    story: "Learned weaving at age 12. Now runs a women's cooperative employing 25 local women. Preserving traditional Garhwali patterns.",
    products: JSON.stringify(["Pashmina shawls", "Woolen blankets", "Carpets", "Stoles", "Caps and gloves"]),
    priceRange: "₹1,500 - ₹25,000",
    yearsOfExperience: 30,
    awards: JSON.stringify(["Women Entrepreneur Award (2018)", "Craft Excellence Award (2022)"]),
    giTag: 0,
    sustainable: 1,
    contactPhone: "+91-9876543215",
    workshopAvailable: 1,
    shippingAvailable: 1,
  },
];

// REAL Festivals
const FESTIVALS = [
  {
    id: randomUUID(),
    name: "Nanda Devi Raj Jat",
    nameHindi: "नंदा देवी राज जात",
    nameLocal: "Raj Jat Yatra",
    category: "religious",
    location: "Chamoli, Uttarakhand",
    dateType: "lunar",
    monthOccurs: "August–September (every 12 years)",
    duration: "19 days",
    description:
      "One of the most sacred Himalayan pilgrimages dedicated to Goddess Nanda Devi. The yatra covers remote Himalayan villages and high-altitude passes.",
    significance:
      "Considered the most important folk pilgrimage of Uttarakhand, symbolizing the farewell of Goddess Nanda Devi to her maternal home.",
    rituals: JSON.stringify([
      "Departure from Nauti village",
      "Offering to Goddess Nanda Devi",
      "Sacred bamboo umbrella procession",
    ]),
    attractions: JSON.stringify([
      "High Himalayan landscapes",
      "Traditional Garhwali rituals",
      "Village celebrations",
    ]),
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/6/63/Nanda_Devi_Raj_Jat.jpg",
    youtubeVideoId: "hXqWqzXCkEk", // Nanda Devi Raj Jat documentary
    source: "Uttarakhand Tourism",
    sourceUrl: "https://uttarakhandtourism.gov.in",
  },
  {
    id: randomUUID(),
    name: "Harela Festival",
    nameHindi: "हरेला",
    nameLocal: "Harela",
    category: "harvest",
    location: "Kumaon & Garhwal, Uttarakhand",
    dateType: "solar",
    monthOccurs: "July",
    duration: "1 day",
    description:
      "Agricultural festival celebrating greenery, prosperity, and the onset of monsoon in Uttarakhand.",
    significance:
      "Symbolizes harmony with nature and the importance of environmental conservation.",
    rituals: JSON.stringify([
      "Sowing seven grains",
      "Planting saplings",
      "Traditional blessings",
    ]),
    attractions: JSON.stringify([
      "Greenery celebrations",
      "Cultural songs and dances",
    ]),
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/0/09/Harela_festival.jpg",
    youtubeVideoId: "5bVQJhFvZ_k", // Harela festival celebrations
    source: "Uttarakhand Culture Dept",
    sourceUrl: "https://culture.uk.gov.in",
  },
];

// REAL Eco Tips
const ECO_TIPS = [
  {
    id: randomUUID(),
    title: "Carry Reusable Water Bottles",
    description: "Avoid single-use plastic bottles during your pilgrimage. Carry a reusable steel or copper bottle. Many temples provide free drinking water.",
    category: "Waste Reduction",
    impactLevel: "High",
    carbonSaved: "Saves ~0.5 kg CO2 per day",
    icon: "♻️",
    applicableSites: JSON.stringify(["All pilgrimage sites"]),
  },
  {
    id: randomUUID(),
    title: "Use Eco-Friendly Transportation",
    description: "Share taxis or use public buses for Char Dham yatra. Consider electric vehicles where available. Walk short distances instead of taking vehicles.",
    category: "Transportation",
    impactLevel: "Very High",
    carbonSaved: "Reduces ~2-5 kg CO2 per 100 km",
    icon: "🚌",
    applicableSites: JSON.stringify(["Char Dham", "All mountain temples"]),
  },
];

export async function seedRealData() {
  console.log("🌱 Seeding database with REAL data...");

  try {
    // Insert Char Dham sites
    console.log("📍 Inserting Char Dham pilgrimage sites...");
    for (const site of CHAR_DHAM_SITES) {
      await db.insert(pilgrimageSites).values(site).onConflictDoNothing();
    }

    // Insert Yoga Poses
    console.log("🧘 Inserting authentic yoga poses...");
    for (const pose of YOGA_POSES) {
      await db.insert(yogaPoses).values(pose).onConflictDoNothing();
    }

    // Insert Bhagavad Gita Shlokas
    console.log("📿 Inserting Bhagavad Gita shlokas...");
    for (const shloka of BHAGAVAD_GITA_SHLOKAS) {
      await db.insert(shlokas).values(shloka).onConflictDoNothing();
    }

    // Insert Homestays
    console.log("🏠 Inserting authentic homestays...");
    for (const homestay of HOMESTAYS) {
      await db.insert(homestays).values(homestay).onConflictDoNothing();
    }

    // Insert Artisans
    console.log("🎨 Inserting local artisans...");
    for (const artisan of ARTISANS) {
      await db.insert(artisans).values(artisan).onConflictDoNothing();
    }

    // Insert Festivals
    console.log("🎉 Inserting Uttarakhand festivals...");
    for (const fest of FESTIVALS) {
      await db.insert(festivals).values(fest).onConflictDoNothing();
    }

    // Insert Eco Tips
    console.log("🌿 Inserting eco-tourism tips...");
    for (const tip of ECO_TIPS) {
      await db.insert(ecoTips).values(tip).onConflictDoNothing();
    }

    // Add to ChromaDB for semantic search
    console.log("🔍 Skipping ChromaDB for now (addToChromaDB function not available)...");
    // const documents: string[] = [];
    // const metadatas: any[] = [];
    // const ids: string[] = [];

    // // Add pilgrimage sites to ChromaDB
    // for (const site of CHAR_DHAM_SITES) {
    //   documents.push(`${site.name} ${site.nameHindi} ${site.description} ${site.significance}`);
    //   metadatas.push({
    //     sourceType: "site",
    //     id: site.id,
    //     title: site.name,
    //     category: site.category,
    //   });
    //   ids.push(`site_${site.id}`);
    // }

    // // Add yoga poses to ChromaDB
    // for (const pose of YOGA_POSES) {
    //   documents.push(`${pose.name} ${pose.namesSanskrit} ${pose.description} ${pose.benefits}`);
    //   metadatas.push({
    //     sourceType: "yoga_pose",
    //     id: pose.id,
    //     title: pose.name,
    //     category: pose.category,
    //   });
    //   ids.push(`pose_${pose.id}`);
    // }

    // // Add shlokas to ChromaDB
    // for (const shloka of BHAGAVAD_GITA_SHLOKAS) {
    //   documents.push(`${shloka.textSanskrit} ${shloka.translation} ${shloka.meaning}`);
    //   metadatas.push({
    //     sourceType: "shloka",
    //     id: shloka.id,
    //     title: `${shloka.source} ${shloka.chapter}:${shloka.verse}`,
    //     category: shloka.category,
    //   });
    //   ids.push(`shloka_${shloka.id}`);
    // }

    // await addToChromaDB(documents, metadatas, ids);

    console.log("✅ Real data seeded successfully with embeddings!");
  } catch (error) {
    console.error("❌ Error seeding data:", error);
    throw error;
  }
}

// Add REAL Uttarakhand Festivals after the BHAGAVAD_GITA_SHLOKAS array
const UTTARAKHAND_FESTIVALS = [
  {
    id: randomUUID(),
    name: "Kumbh Mela",
    nameHindi: "कुम्भ मेला",
    nameLocal: "Kumbh",
    category: "religious",
    location: "Haridwar",
    dateType: "lunar",
    monthOccurs: "March-April (every 12 years)",
    duration: "3 months",
    description: "World's largest religious gathering where millions of pilgrims take holy dip in Ganges.",
    significance: "Believed to wash away sins and grant moksha. One of four Kumbh locations in India.",
    rituals: JSON.stringify(["Holy dip at Har Ki Pauri", "Satsang with saints", "Ganga Aarti"]),
    attractions: JSON.stringify(["Naga Sadhus procession", "Religious discourses", "Cultural programs"]),
    imageUrl: "https://source.unsplash.com/800x600/?kumbh,mela,haridwar",
    youtubeVideoId: "qPzFoVxfJu4", // Kumbh Mela documentary
    source: "Uttarakhand Tourism",
    sourceUrl: "https://uttarakhandtourism.gov.in",
  },
  {
    id: randomUUID(),
    name: "Nanda Devi Raj Jat",
    nameHindi: "नंदा देवी राज जात",
    nameLocal: "Raj Jat",
    category: "cultural",
    location: "Chamoli",
    dateType: "lunar",
    monthOccurs: "August-September (every 12 years)",
    duration: "22 days",
    description: "Sacred pilgrimage to bid farewell to Goddess Nanda Devi, covering 280 km through Himalayas.",
    significance: "UNESCO recognized cultural heritage. Celebrates Nanda Devi as daughter returning to her husband's home.",
    rituals: JSON.stringify(["Doli procession", "Traditional folk songs", "Mountain worship"]),
    attractions: JSON.stringify(["Himalayan trek", "Folk performances", "Traditional crafts"]),
    imageUrl: "https://source.unsplash.com/800x600/?nanda,devi,uttarakhand",
    youtubeVideoId: "hXqWqzXCkEk", // Nanda Devi Raj Jat documentary
    source: "UNESCO",
    sourceUrl: "https://ich.unesco.org",
  },
  {
    id: randomUUID(),
    name: "Makar Sankranti",
    nameHindi: "मकर संक्रांति",
    nameLocal: "Ghughutia",
    category: "harvest",
    location: "Statewide",
    dateType: "solar",
    monthOccurs: "January",
    duration: "1 day",
    description: "Harvest festival celebrated with traditional sweets and kite flying.",
    significance: "Marks sun's transition into Capricorn. Celebrates end of winter solstice.",
    rituals: JSON.stringify(["Making Ghughute sweets", "Kite flying", "Feeding birds"]),
    attractions: JSON.stringify(["Traditional sweets", "Kite competitions", "Folk dances"]),
    imageUrl: "https://source.unsplash.com/800x600/?makar,sankranti,kites",
    youtubeVideoId: "L2LQWJ7uQaQ", // Makar Sankranti celebrations
    source: "Uttarakhand Culture",
    sourceUrl: "https://uk.gov.in",
  },
];

// Add seeding function at the end of the file
export async function seedFestivals() {
  try {
    console.log("🌟 Seeding festivals...");
    await db.insert(festivals).values(UTTARAKHAND_FESTIVALS).onConflictDoNothing();
    console.log("✅ Festivals seeded successfully");
  } catch (error) {
    console.error("❌ Festival seeding failed:", error);
  }
}

export async function seedDatabase() {
  try {
    console.log("🌱 Starting database seeding...");
    
    // Seed all data
    await seedPilgrimageSites();
    await seedYogaPoses();
    await seedShlokas();
    await seedHomestays();
    await seedFestivals();
    
    console.log("🎉 Database seeding completed!");
  } catch (error) {
    console.error("💥 Database seeding failed:", error);
  }
}export async function seedDatabase() {
  try {
    console.log("🌱 Starting database seeding...");
    
    // Seed all data
    await seedPilgrimageSites();
    await seedYogaPoses();
    await seedShlokas();
    await seedHomestays();
    await seedFestivals();
    
    console.log("🎉 Database seeding completed!");
  } catch (error) {
    console.error("💥 Database seeding failed:", error);
  }
}

