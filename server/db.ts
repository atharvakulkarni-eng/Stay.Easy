import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { User, Property, Review, Inquiry, PlatformStats } from '../src/types/index.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.resolve(DATA_DIR, 'stayeasy_db.json');
const SESSION_SECRET = process.env.SESSION_SECRET || 'stayeasy-pune-student-platform-secret-key-2026';

export interface StoredUser extends User {
  passwordHash: string;
  salt: string;
}

interface DatabaseSchema {
  users: StoredUser[];
  properties: Property[];
  reviews: Review[];
  inquiries: Inquiry[];
}

// Password hashing using Node crypto scrypt
export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const generatedSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, generatedSalt, 64).toString('hex');
  return { hash, salt: generatedSalt };
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  const verifyHash = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(verifyHash, 'hex'));
}

export function createToken(userId: string, role: string): string {
  const payload = `${userId}:${role}:${Date.now()}`;
  const signature = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  return Buffer.from(`${payload}:${signature}`).toString('base64');
}

export function verifyToken(token: string): { userId: string; role: string } | null {
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const parts = decoded.split(':');
    if (parts.length < 4) return null;
    const [userId, role, timestamp, signature] = parts;
    const payload = `${userId}:${role}:${timestamp}`;
    const expectedSignature = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
    if (signature !== expectedSignature) return null;
    return { userId, role };
  } catch {
    return null;
  }
}

// Initial Pune & PCMC student accommodation dataset with authentic Indian images
function getInitialSeedData(): DatabaseSchema {
  const adminPassword = hashPassword('admin123');
  const studentPassword = hashPassword('student123');
  const ownerPassword = hashPassword('owner123');

  const adminId = 'user-admin-001';
  const studentId = 'user-student-001';
  const ownerId = 'user-owner-001';
  const ownerId2 = 'user-owner-002';

  const users: StoredUser[] = [
    {
      id: adminId,
      name: 'StayEasy Administrator',
      email: 'admin@stayeasy.com',
      mobile: '+91 98220 11223',
      role: 'admin',
      passwordHash: adminPassword.hash,
      salt: adminPassword.salt,
      college: 'System Administration',
      savedPropertyIds: ['prop-pg-001', 'prop-hostel-001'],
      createdAt: '2026-01-10T10:00:00.000Z',
    },
    {
      id: studentId,
      name: 'Atharva Kulkarni',
      email: 'atharva.student@gmail.com',
      mobile: '+91 94235 67890',
      role: 'student',
      college: 'PCCOER Ravet / Indira College, PCMC',
      passwordHash: studentPassword.hash,
      salt: studentPassword.salt,
      savedPropertyIds: ['prop-pg-001', 'prop-mess-001'],
      createdAt: '2026-02-01T12:30:00.000Z',
    },
    {
      id: ownerId,
      name: 'Rajesh Sharma',
      email: 'sharma.stays@gmail.com',
      mobile: '+91 98230 45678',
      role: 'owner',
      college: 'Property Partner (Tathawade & Ravet)',
      passwordHash: ownerPassword.hash,
      salt: ownerPassword.salt,
      savedPropertyIds: [],
      createdAt: '2026-01-15T09:15:00.000Z',
    },
    {
      id: ownerId2,
      name: 'Sunita Patil',
      email: 'sunita.patil@gmail.com',
      mobile: '+91 97654 32109',
      role: 'owner',
      college: 'Mess & Hostel Partner (Wakad & PCMC)',
      passwordHash: ownerPassword.hash,
      salt: ownerPassword.salt,
      savedPropertyIds: [],
      createdAt: '2026-01-20T14:00:00.000Z',
    },
    {
      id: 'user-owner-sagar',
      name: 'Sagar Bhote',
      email: 'sagar.bhote@stayeasy.com',
      mobile: '7040004604',
      role: 'owner',
      college: 'Property Partner (Parandwadi)',
      passwordHash: ownerPassword.hash,
      salt: ownerPassword.salt,
      savedPropertyIds: [],
      createdAt: '2026-02-01T09:00:00.000Z',
    },
    {
      id: 'user-owner-sweta',
      name: 'Sweta Jadhav',
      email: 'sweta.jadhav@stayeasy.com',
      mobile: '9699913109',
      role: 'owner',
      college: 'Hostel Partner (Parandwadi)',
      passwordHash: ownerPassword.hash,
      salt: ownerPassword.salt,
      savedPropertyIds: [],
      createdAt: '2026-02-01T09:00:00.000Z',
    },
    {
      id: 'user-owner-pramod',
      name: 'Pramod Taras',
      email: 'pramod.taras@stayeasy.com',
      mobile: '9763084008',
      role: 'owner',
      college: 'PG Partner (Parandwadi)',
      passwordHash: ownerPassword.hash,
      salt: ownerPassword.salt,
      savedPropertyIds: [],
      createdAt: '2026-02-01T09:00:00.000Z',
    },
    {
      id: 'user-owner-rajendra',
      name: 'Rajendra Dhamne',
      email: 'rajendra.dhamne@stayeasy.com',
      mobile: '8087705229',
      role: 'owner',
      college: 'PG Partner (Somatne / Parandwadi)',
      passwordHash: ownerPassword.hash,
      salt: ownerPassword.salt,
      savedPropertyIds: [],
      createdAt: '2026-02-01T09:00:00.000Z',
    },
  ];

  const properties: Property[] = [
    {
      id: 'prop-pg-samarth-001',
      title: 'Shree Samarth Empire',
      category: 'pg',
      description: 'Shree Samarth Empire is a modern, verified Boys PG located behind Bavari Misal in Parandwadi, just 1 km from Indira College of Engineering and Management. Offers spacious 4-sharing rooms with attached bathroom, hygienic mess food included, high-speed Wi-Fi included, electricity, water, and building maintenance all fully included in the monthly rent.',
      price: 8500,
      deposit: 10000,
      currency: '₹',
      rentFrequency: 'month',
      genderPreference: 'boys',
      sharingCapacity: 4,
      foodIncluded: true,
      attachedBathroom: true,
      address: 'Behind Bavari Misal, Parandwadi, Pune',
      locality: 'Parandwadi',
      pincode: '410506',
      coordinates: { lat: 18.7215, lng: 73.6912 },
      nearestColleges: [
        { name: 'Indira College of Engineering and Management', distanceKm: 1.0 },
        { name: 'Dr. D.Y. Patil International University Parandwadi', distanceKm: 1.4 },
        { name: 'PCCOER Ravet, PCMC', distanceKm: 7.2 },
      ],
      images: [
        '/src/assets/images/shree_samarth_empire_pg_1796313944364.jpg',
        '/src/assets/images/indian_pg_room_twin_1796308227497.jpg',
      ],
      amenities: [
        'Wi-Fi (Included)',
        'Electricity Included',
        'Water Included',
        'Maintenance Included',
        'Attached Bathroom',
        'Mess/Food Included',
        '4 Persons Sharing',
        'Study Table & Chair',
        'Wardrobe & Storage',
        'RO Drinking Water',
        'Two-Wheeler Parking',
      ],
      roomTypes: [
        { type: '4 Sharing Room (Attached Bathroom & Mess Included)', price: 8500, availableSeats: 8, totalSeats: 24 },
      ],
      rules: [
        'Boys accommodation only',
        'Curfew: 10:00 PM for student safety',
        'Electricity, water, maintenance & Wi-Fi included in monthly rent',
        'Mess / food included in the monthly charges',
        'College ID verification required during check-in',
      ],
      ownerId: 'user-owner-sagar',
      ownerName: 'Sagar Bhote',
      ownerPhone: '7040004604',
      ownerWhatsApp: '917040004604',
      googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Shree+Samarth+Empire+Behind+Bavari+Misal+Parandwadi+Pune',
      status: 'approved',
      isVerified: true,
      rating: 4.9,
      reviewCount: 28,
      featured: true,
      createdAt: '2026-03-01T08:00:00.000Z',
    },
    {
      id: 'prop-hostel-chanakya-edu-001',
      title: 'Shree Chankya Education Society',
      category: 'hostel',
      description: 'Shree Chankya Education Society is a premier, dedicated Girls Hostel situated in Parandwadi, just 50 metres from Indira College of Engineering and Management. Features comfortable 3-person sharing rooms with attached bathrooms, Wi-Fi included, electricity, water, and maintenance all included in ₹75,000/year (approx. ₹6,250/month). Mess/food is not included.',
      price: 75000,
      deposit: 15000,
      currency: '₹',
      rentFrequency: 'year',
      genderPreference: 'girls',
      sharingCapacity: 3,
      foodIncluded: false,
      attachedBathroom: true,
      address: 'Parandwadi, Pune (50m from Indira College of Engineering and Management)',
      locality: 'Parandwadi',
      pincode: '410506',
      coordinates: { lat: 18.7242, lng: 73.6895 },
      nearestColleges: [
        { name: 'Indira College of Engineering and Management', distanceKm: 0.05 },
        { name: 'Dr. D.Y. Patil International University Parandwadi', distanceKm: 1.1 },
        { name: 'Nutan Maharashtra Institute (NMIET) Talegaon', distanceKm: 3.2 },
      ],
      images: [
        '/src/assets/images/shree_chanakya_girls_hostel_1796313944096.jpg',
        '/src/assets/images/chanakya_hostel_3sharing_room_1796309717435.jpg',
      ],
      amenities: [
        'Wi-Fi (Included)',
        'Electricity Included',
        'Water Included',
        'Maintenance Included',
        'Attached Bathroom',
        '3 Persons Sharing',
        'Female Warden on Site',
        '24/7 Security & CCTV',
        'Solar Hot Water System',
        'RO Purified Drinking Water',
        'Two-Wheeler Parking',
      ],
      roomTypes: [
        { type: '3 Sharing Girls Room (Attached Bathroom)', price: 75000, availableSeats: 6, totalSeats: 30 },
      ],
      rules: [
        'Girls accommodation only',
        'Curfew: 9:30 PM strictly maintained for student security',
        'Electricity, water, maintenance & Wi-Fi included in annual rent',
        'Mess / food is NOT included',
        'College ID verification mandatory during admission',
      ],
      ownerId: 'user-owner-sweta',
      ownerName: 'Sweta Jadhav',
      ownerPhone: '9699913109',
      ownerWhatsApp: '919699913109',
      googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Shree+Chankya+Education+Society+Parandwadi+Pune',
      status: 'approved',
      isVerified: true,
      rating: 4.8,
      reviewCount: 35,
      featured: true,
      createdAt: '2026-03-01T08:15:00.000Z',
    },
    {
      id: 'prop-pg-vasundhara-001',
      title: 'Vasundhara',
      category: 'pg',
      description: 'Vasundhara is an affordable, verified Boys PG located in Parandwadi, only 300 metres from Indira College of Engineering and Management. Highly economical at just ₹2,600/month for 4 persons sharing. Comes with attached bathroom, high-speed Wi-Fi, electricity, water, and building maintenance all fully included. Food/mess not included.',
      price: 2600,
      deposit: 5000,
      currency: '₹',
      rentFrequency: 'month',
      genderPreference: 'boys',
      sharingCapacity: 4,
      foodIncluded: false,
      attachedBathroom: true,
      address: 'Parandwadi, Pune (300m from Indira College of Engineering and Management)',
      locality: 'Parandwadi',
      pincode: '410506',
      coordinates: { lat: 18.7230, lng: 73.6908 },
      nearestColleges: [
        { name: 'Indira College of Engineering and Management', distanceKm: 0.3 },
        { name: 'Dr. D.Y. Patil International University Parandwadi', distanceKm: 1.3 },
        { name: 'PCCOER Ravet, PCMC', distanceKm: 7.5 },
      ],
      images: [
        '/src/assets/images/vasundhara_boys_pg_1796313945314.jpg',
        '/src/assets/images/indian_student_room_hero_1796308225489.jpg',
      ],
      amenities: [
        'Wi-Fi (Included)',
        'Electricity Included',
        'Water Included',
        'Maintenance Included',
        'Attached Bathroom',
        '4 Persons Sharing',
        'Individual Bed & Mattress',
        'Study Table & Chair',
        'RO Purified Drinking Water',
        'Two-Wheeler Parking',
      ],
      roomTypes: [
        { type: '4 Sharing Boys Room (Attached Bathroom)', price: 2600, availableSeats: 4, totalSeats: 20 },
      ],
      rules: [
        'Boys accommodation only',
        'Curfew: 10:00 PM',
        'Electricity, water, maintenance & Wi-Fi included in rent',
        'Mess / food NOT included (multiple mess options within 100m)',
        'College ID verification required',
      ],
      ownerId: 'user-owner-pramod',
      ownerName: 'Pramod Taras',
      ownerPhone: '9763084008',
      ownerWhatsApp: '919763084008',
      googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Vasundhara+Parandwadi+Pune',
      status: 'approved',
      isVerified: true,
      rating: 4.7,
      reviewCount: 19,
      featured: true,
      createdAt: '2026-03-01T08:30:00.000Z',
    },
    {
      id: 'prop-pg-dhamne-001',
      title: 'Dhamne Bandhu',
      category: 'pg',
      description: 'Dhamne Bandhu is a verified Co-ed PG accommodation located at Dhamne Bandhu Chaurai, City Lane No. 2, Bhote Vasti, Parandwadi Road, Somatne, Maval, Pune – 410506 (2.3 km from Indira College of Engineering and Management). Owned by Rajendra Dhamne and operated by Pradeep Waghmare. Offers 4-person sharing rooms with attached bathrooms, Wi-Fi included, electricity, water, and maintenance included. Rent ₹3,500 – ₹4,000/month. Food not included.',
      price: 3500,
      deposit: 6000,
      currency: '₹',
      rentFrequency: 'month',
      genderPreference: 'coed',
      sharingCapacity: 4,
      foodIncluded: false,
      attachedBathroom: true,
      address: 'Dhamne Bandhu Chaurai, City Lane No. 2, Bhote Vasti, Parandwadi Road, Somatne, Maval, Pune – 410506',
      locality: 'Somatne / Parandwadi',
      pincode: '410506',
      coordinates: { lat: 18.7180, lng: 73.6820 },
      nearestColleges: [
        { name: 'Indira College of Engineering and Management', distanceKm: 2.3 },
        { name: 'Dr. D.Y. Patil International University Parandwadi', distanceKm: 2.8 },
        { name: 'PCCOER Ravet, PCMC', distanceKm: 6.8 },
      ],
      images: [
        '/src/assets/images/dhamne_bandhu_pg_exterior_1796313945508.jpg',
        '/src/assets/images/indian_pg_room_twin_1796308227497.jpg',
      ],
      amenities: [
        'Wi-Fi (Included)',
        'Electricity Included',
        'Water Included',
        'Maintenance Included',
        'Attached Bathroom',
        '4 Persons Sharing',
        'Co-ed (Separate Wings)',
        'Study Table & Chair',
        'RO Purified Drinking Water',
        'Two-Wheeler Parking',
      ],
      roomTypes: [
        { type: '4 Sharing Room (Attached Bath, ₹3,500 - ₹4,000/month)', price: 3500, availableSeats: 8, totalSeats: 28 },
      ],
      rules: [
        'Co-ed accommodation with separate boys and girls wings',
        'Curfew: 10:00 PM for student safety',
        'Electricity, water, maintenance & Wi-Fi included in rent',
        'Mess / food NOT included',
        'College ID verification required',
      ],
      ownerId: 'user-owner-rajendra',
      ownerName: 'Rajendra Dhamne',
      operatedBy: 'Pradeep Waghmare',
      ownerPhone: '8087705229',
      ownerWhatsApp: '918087705229',
      googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Dhamne+Bandhu+Chaurai+City+Lane+No+2+Bhote+Vasti+Parandwadi+Road+Somatne+Maval+Pune+410506',
      status: 'approved',
      isVerified: true,
      rating: 4.8,
      reviewCount: 22,
      featured: true,
      createdAt: '2026-03-01T08:45:00.000Z',
    },
    {
      id: 'prop-hostel-chanakya-001',
      title: 'Shri Chanakya Hostel',
      category: 'hostel',
      description: 'Shri Chanakya Hostel is an attractive and verified student hostel located in Parandwadi for both boys and girls. Features clean 3-sharing rooms with attached washroom and bathroom, high-speed Wi-Fi included with zero extra charges, and electricity charges included in the monthly rent of ₹6,250.',
      price: 6250,
      deposit: 10000,
      currency: '₹',
      genderPreference: 'coed',
      sharingCapacity: 3,
      foodIncluded: false,
      attachedBathroom: true,
      address: 'Parandwadi, Near D.Y. Patil International University Campus, Pune / Talegaon',
      locality: 'Parandwadi',
      pincode: '410506',
      coordinates: { lat: 18.7250, lng: 73.6870 },
      nearestColleges: [
        { name: 'Dr. D.Y. Patil International University Parandwadi', distanceKm: 0.5 },
        { name: 'NMIET Talegaon', distanceKm: 2.5 },
        { name: 'Indira College of Engineering and Management', distanceKm: 8.2 },
      ],
      images: [
        '/src/assets/images/chanakya_hostel_exterior_1796309717013.jpg',
        '/src/assets/images/chanakya_hostel_3sharing_room_1796309717435.jpg',
      ],
      amenities: [
        'Wi-Fi (Included)',
        'Electricity Charges Included',
        'Attached Washroom & Bathroom',
        '3 Students Per Room Sharing',
        'Wooden Single Cots with Mattresses',
        'Individual Study Desks & Chairs',
        'Two-Wheeler Parking',
        'Clean RO Drinking Water',
        '24/7 Security & Caretaker',
      ],
      roomTypes: [
        { type: '3 Sharing Room (Boys & Girls Wings)', price: 6250, availableSeats: 9, totalSeats: 36 },
      ],
      rules: [
        'Both Boys & Girls accommodation with separate secure wings',
        'Curfew: 10:00 PM for student safety',
        'Electricity charges included in monthly rent',
        'Wi-Fi charges included with zero extra fee',
        'College ID verification required during check-in',
      ],
      ownerId: ownerId,
      ownerName: 'Shri Chanakya Hostel Management',
      ownerPhone: 'Not provided yet',
      ownerWhatsApp: undefined,
      status: 'approved',
      isVerified: true,
      rating: 4.8,
      reviewCount: 24,
      featured: true,
      createdAt: '2026-03-01T10:00:00.000Z',
    },
    {
      id: 'prop-pg-001',
      title: 'Vanguard Premium Student PG (Near Indira & JSPM)',
      category: 'pg',
      description: 'Authentic and fully-furnished paying guest PG accommodation located in Tathawade. Just 400m from JSPM Imperial College and 900m from Indira College of Engineering & Management. Includes high-speed Wi-Fi, 3 times nutritious homestyle Indian meals, attached washroom, daily housekeeping, and power backup.',
      price: 8500,
      deposit: 15000,
      currency: '₹',
      genderPreference: 'boys',
      address: 'Plot 42, Near JSPM Imperial Gate 2, Ashok Nagar, Tathawade, Pune / PCMC',
      locality: 'Tathawade',
      pincode: '411033',
      coordinates: { lat: 18.6186, lng: 73.7497 },
      nearestColleges: [
        { name: 'JSPM Imperial College Tathawade', distanceKm: 0.4 },
        { name: 'Indira College of Engineering & Management (ICEM)', distanceKm: 0.9 },
        { name: 'PCCOER Ravet, PCMC', distanceKm: 2.8 },
        { name: 'PCCOE Akurdi, PCMC', distanceKm: 3.5 },
        { name: 'Balaji Institute (BIMM) Wakad', distanceKm: 1.8 },
      ],
      images: [
        '/src/assets/images/indian_pg_room_twin_1796308227497.jpg',
        '/src/assets/images/indian_student_room_hero_1796308225489.jpg',
      ],
      amenities: [
        'High-Speed Wi-Fi',
        '3 Times Food Included (Homestyle)',
        'Attached Washroom with Geyser',
        'Air Conditioner (AC)',
        'Wooden Cot with Mattress & Bedding',
        'Study Desk & Chair',
        'Laundry Service & Washing Machine',
        'CCTV Security 24/7',
        'Power Backup Inverter',
        'RO Purified Drinking Water',
        'Two-Wheeler Parking',
      ],
      roomTypes: [
        { type: '2 Sharing AC Room', price: 9500, availableSeats: 3, totalSeats: 12 },
        { type: '2 Sharing Non-AC Room', price: 8500, availableSeats: 5, totalSeats: 16 },
        { type: '3 Sharing Budget Room', price: 7200, availableSeats: 2, totalSeats: 9 },
      ],
      rules: [
        'Curfew: 10:30 PM (gate locked for student safety)',
        'Visitors allowed in ground-floor common lounge until 8:00 PM',
        'No smoking or alcohol on premises',
        '1 month notice period before vacating',
      ],
      ownerId: ownerId,
      ownerName: 'Rajesh Sharma',
      ownerPhone: '+91 98230 45678',
      ownerWhatsApp: '+919823045678',
      status: 'approved',
      isVerified: true,
      rating: 4.8,
      reviewCount: 32,
      featured: true,
      createdAt: '2026-01-20T10:00:00.000Z',
    },
    {
      id: 'prop-hostel-001',
      title: 'CampusNest Boys & Girls Hostel (Near PCCOER & PCCOE)',
      category: 'hostel',
      description: 'Dedicated student hostel building located 450 meters from PCCOER Ravet campus. Easily accessible to PCCOE Akurdi, DY Patil Akurdi, and Indira College. Features quiet study library rooms, biometric attendance, hot water, high-speed Wi-Fi, and 24/7 security warden.',
      price: 7500,
      deposit: 12000,
      currency: '₹',
      genderPreference: 'coed',
      address: 'Survey No. 26/1, Shinde Vasti, Near PCCOER Campus, Ravet, PCMC',
      locality: 'Ravet',
      pincode: '412101',
      coordinates: { lat: 18.6472, lng: 73.7431 },
      nearestColleges: [
        { name: 'PCCOER Ravet, PCMC', distanceKm: 0.5 },
        { name: 'PCCOE Akurdi, PCMC', distanceKm: 2.2 },
        { name: 'Dr. D.Y. Patil College of Engineering Akurdi', distanceKm: 2.4 },
        { name: 'Indira National College Wakad', distanceKm: 3.2 },
        { name: 'JSPM Imperial Tathawade', distanceKm: 3.4 },
      ],
      images: [
        '/src/assets/images/indian_hostel_room_dorm_1796308227544.jpg',
        '/src/assets/images/indian_student_room_hero_1796308225489.jpg',
      ],
      amenities: [
        'High-Speed Wi-Fi',
        'Attached Washroom',
        'Biometric Attendance Turnstiles',
        '24/7 Security Guard & CCTV',
        'Silent Study Library Room',
        'Laundry Room & Washing Machines',
        'Power Backup Generator',
        'Solar Water Heater & Geysers',
        'RO Cold Drinking Water',
        'Covered Bike Parking',
      ],
      roomTypes: [
        { type: '2 Sharing Room', price: 8000, availableSeats: 4, totalSeats: 24 },
        { type: '3 Sharing Room', price: 7000, availableSeats: 6, totalSeats: 30 },
        { type: 'Single Private Room', price: 12500, availableSeats: 1, totalSeats: 6 },
      ],
      rules: [
        'Curfew: 10:00 PM (Late entry allowed with warden pass)',
        'Quiet study hours in dormitory wings after 11:00 PM',
        'College ID verification mandatory',
      ],
      ownerId: ownerId,
      ownerName: 'Rajesh Sharma',
      ownerPhone: '+91 98230 45678',
      ownerWhatsApp: '+919823045678',
      status: 'approved',
      isVerified: true,
      rating: 4.7,
      reviewCount: 39,
      featured: true,
      createdAt: '2026-01-22T11:00:00.000Z',
    },
    {
      id: 'prop-mess-001',
      title: 'Annapurna Student Mess & Unlimited Thali (Tathawade)',
      category: 'mess',
      description: 'Hygienic and healthy student dining mess serving hot, freshly prepared rotis, dal tadka, steamed basmati rice, paneer sabzi, and seasonal vegetables in stainless steel segmented thalis. Popular among students from Indira College, JSPM, and Balaji University.',
      price: 3200,
      deposit: 500,
      currency: '₹',
      genderPreference: 'any',
      address: 'Shop 4-5, Crystal Heights, Opposite JSPM Tathawade Gate, Near Indira College road',
      locality: 'Tathawade',
      pincode: '411033',
      coordinates: { lat: 18.6198, lng: 73.7512 },
      nearestColleges: [
        { name: 'JSPM Imperial Tathawade', distanceKm: 0.2 },
        { name: 'Indira College of Engineering (ICEM)', distanceKm: 0.8 },
        { name: 'Indira Institute of Management (IIMP) Wakad', distanceKm: 1.1 },
        { name: 'Balaji Institute (BIMM)', distanceKm: 1.9 },
        { name: 'PCCOER Ravet', distanceKm: 3.1 },
      ],
      images: [
        '/src/assets/images/indian_mess_thali_food_1796308226373.jpg',
      ],
      amenities: [
        'Unlimited Hot Phulkas & Rice',
        'Pure Veg Menu Options',
        'Clean RO Drinking Water',
        'Hygienic Kitchen Facility',
        'Spacious Dining Hall',
        'Monthly Meal Card Pass',
        'Takeaway Tiffin Service',
        'Special Sunday Feasts (Gulab Jamun / Shrikhand)',
      ],
      roomTypes: [],
      messDetails: {
        mealTypes: ['Breakfast (8:00 AM - 10:00 AM)', 'Lunch (12:30 PM - 3:00 PM)', 'Dinner (7:30 PM - 10:30 PM)'],
        timings: 'Daily 8:00 AM - 10:30 PM',
        isPureVeg: true,
        weeklyMenuSummary: 'Daily 2 Sabzis (Paneer / Dal Tadka / Shev Bhaji), Fresh Phulkas, Steamed Rice, Salad, Pickle, Papadam + Sunday Special Sweet.',
        monthlyPlanPrice: 3200,
      },
      rules: [
        'Tiffin pickup available during lunch and dinner hours',
        'Student monthly mess pass is non-transferable',
      ],
      ownerId: ownerId2,
      ownerName: 'Sunita Patil',
      ownerPhone: '+91 97654 32109',
      ownerWhatsApp: '+919765432109',
      status: 'approved',
      isVerified: true,
      rating: 4.9,
      reviewCount: 48,
      featured: true,
      createdAt: '2026-01-25T14:30:00.000Z',
    },
    {
      id: 'prop-flat-001',
      title: 'Sunnyvale Shared 2BHK Student Flat (Wakad & PCMC)',
      category: 'flat',
      description: 'Fully furnished, airy 2BHK flat in a gated society in Wakad near Dutta Mandir Road and Hinjewadi flyover. Ideal for a group of 3 to 4 college students from Indira College or Symbiosis. Includes sofa, study desks, modular kitchen, refrigerator, washing machine, and high-speed Wi-Fi.',
      price: 24000,
      deposit: 40000,
      currency: '₹',
      genderPreference: 'any',
      address: 'Flat 502, Wing B, Sunnyvale Residences, Datta Mandir Road, Wakad, PCMC / Pune',
      locality: 'Wakad',
      pincode: '411057',
      coordinates: { lat: 18.5987, lng: 73.7654 },
      nearestColleges: [
        { name: 'Indira Group of Institutes Wakad', distanceKm: 1.2 },
        { name: 'JSPM Tathawade', distanceKm: 2.1 },
        { name: 'Dr. D.Y. Patil Institute of Tech Pimpri', distanceKm: 4.5 },
        { name: 'Symbiosis Infotech Campus Hinjewadi', distanceKm: 3.8 },
      ],
      images: [
        '/src/assets/images/indian_student_flat_pcmc_1796308227608.jpg',
        '/src/assets/images/indian_student_room_hero_1796308225489.jpg',
      ],
      amenities: [
        'Modular Kitchen & Gas Stove',
        'Refrigerator & Microwave',
        'Fully Automatic Washing Machine',
        'High-Speed Wi-Fi Router Installed',
        'Sofa & Shared Study Corner',
        'Balcony with Open City View',
        '24/7 Security & CCTV',
        'Elevator with Power Backup',
        'Covered Bike & Car Parking',
      ],
      roomTypes: [
        { type: 'Entire 2BHK Flat (for 3-4 students)', price: 24000, availableSeats: 1, totalSeats: 1 },
      ],
      rules: [
        'Direct owner agreement with zero brokerage',
        'Quiet hours after 11:00 PM for residential society comfort',
        'Electricity on actual meter reading',
      ],
      ownerId: ownerId,
      ownerName: 'Rajesh Sharma',
      ownerPhone: '+91 98230 45678',
      ownerWhatsApp: '+919823045678',
      status: 'approved',
      isVerified: true,
      rating: 4.6,
      reviewCount: 19,
      featured: true,
      createdAt: '2026-02-02T09:00:00.000Z',
    },
    {
      id: 'prop-pg-002',
      title: 'Sahyadri Student Residency (Near DY Patil Parandwadi)',
      category: 'pg',
      description: 'Quiet, clean student residency in Parandwadi, situated 800m from D.Y. Patil International University and near Talegaon colleges. Homely food, study desks, solar hot water, high-speed Wi-Fi, and spacious rooms.',
      price: 6800,
      deposit: 10000,
      currency: '₹',
      genderPreference: 'boys',
      address: 'Near Old Mumbai-Pune Highway, Parandwadi Village, Maval / Talegaon',
      locality: 'Parandwadi',
      pincode: '410506',
      coordinates: { lat: 18.7231, lng: 73.6845 },
      nearestColleges: [
        { name: 'Dr. D.Y. Patil International University Parandwadi', distanceKm: 0.8 },
        { name: 'Nutan Maharashtra Institute (NMIET) Talegaon', distanceKm: 3.2 },
        { name: 'MIMER Medical College Talegaon', distanceKm: 4.1 },
        { name: 'PCCOER Ravet, PCMC', distanceKm: 7.8 },
      ],
      images: [
        '/src/assets/images/indian_student_room_hero_1796308225489.jpg',
      ],
      amenities: [
        'Wi-Fi Access',
        'Breakfast & Dinner Included',
        'Attached Bathrooms with Geyser',
        'Study Table & Chair',
        'RO Water Filter',
        'Two-Wheeler Parking',
        'CCTV Security',
      ],
      roomTypes: [
        { type: '2 Sharing Room', price: 7200, availableSeats: 4, totalSeats: 12 },
        { type: '3 Sharing Room', price: 6200, availableSeats: 3, totalSeats: 18 },
      ],
      rules: [
        'Curfew: 10:30 PM',
        'College ID proof required during admission',
      ],
      ownerId: ownerId2,
      ownerName: 'Sunita Patil',
      ownerPhone: '+91 97654 32109',
      ownerWhatsApp: '+919765432109',
      status: 'approved',
      isVerified: true,
      rating: 4.5,
      reviewCount: 22,
      featured: false,
      createdAt: '2026-02-05T15:20:00.000Z',
    },
    {
      id: 'prop-hostel-002',
      title: 'Aura Executive Girls Hostel (Near Indira & JSPM)',
      category: 'hostel',
      description: 'Dedicated, ultra-safe premium girls hostel in Wakad near Indira College and Tathawade educational zone. Features 24/7 lady warden, biometric smart card access, CCTV coverage in all corridors, clean mess serving 3 meals daily, and doctor-on-call.',
      price: 8800,
      deposit: 15000,
      currency: '₹',
      genderPreference: 'girls',
      address: 'Bhumkar Chowk Road, Near Indira College, Wakad, PCMC',
      locality: 'Wakad',
      pincode: '411057',
      coordinates: { lat: 18.6012, lng: 73.7543 },
      nearestColleges: [
        { name: 'Indira College of Commerce & Science (ICCS)', distanceKm: 0.9 },
        { name: 'Indira College of Engineering (ICEM)', distanceKm: 1.2 },
        { name: 'JSPM Imperial Tathawade', distanceKm: 1.8 },
        { name: 'Dr. D.Y. Patil Institute of Tech Pimpri', distanceKm: 4.2 },
      ],
      images: [
        '/src/assets/images/indian_hostel_room_dorm_1796308227544.jpg',
      ],
      amenities: [
        '24/7 Lady Warden on Premises',
        'Biometric Smart Entry',
        '3 Nutritious Meals & Evening Chai',
        'High-Speed Wi-Fi',
        'Daily Room Housekeeping',
        'Power Backup & Solar Water',
        'Reading Room with AC',
        'Doctor on Call',
      ],
      roomTypes: [
        { type: '2 Sharing AC', price: 9800, availableSeats: 2, totalSeats: 16 },
        { type: '2 Sharing Non-AC', price: 8500, availableSeats: 4, totalSeats: 20 },
        { type: '3 Sharing Non-AC', price: 7500, availableSeats: 1, totalSeats: 15 },
      ],
      rules: [
        'Curfew: 9:30 PM (Parents notified for late gate entries)',
        'Visitors allowed in ground floor visitors lounge only',
      ],
      ownerId: ownerId2,
      ownerName: 'Sunita Patil',
      ownerPhone: '+91 97654 32109',
      ownerWhatsApp: '+919765432109',
      status: 'approved',
      isVerified: true,
      rating: 4.9,
      reviewCount: 44,
      featured: true,
      createdAt: '2026-02-10T08:45:00.000Z',
    },
    {
      id: 'prop-pg-003',
      title: 'Akurdi & Pimpri PCMC Student PG (Near PCCOE & DY Patil)',
      category: 'pg',
      description: 'Comfortable student PG in Akurdi PCMC, walking distance from PCCOE (Pimpri Chinchwad College of Engineering) and DY Patil College of Engineering Akurdi. High-speed 100Mbps Wi-Fi, laundry, and delicious breakfast and dinner.',
      price: 7600,
      deposit: 12000,
      currency: '₹',
      genderPreference: 'boys',
      address: 'Pradhikaran, Sector 26, Near PCCOE Campus & Akurdi Railway Station, PCMC',
      locality: 'Pimpri',
      pincode: '411044',
      coordinates: { lat: 18.6512, lng: 73.7612 },
      nearestColleges: [
        { name: 'PCCOE Akurdi, PCMC', distanceKm: 0.6 },
        { name: 'Dr. D.Y. Patil College of Engineering Akurdi', distanceKm: 0.8 },
        { name: 'Dr. D.Y. Patil Institute of Tech Pimpri', distanceKm: 2.8 },
        { name: 'PCCOER Ravet, PCMC', distanceKm: 2.5 },
      ],
      images: [
        '/src/assets/images/indian_pg_room_twin_1796308227497.jpg',
      ],
      amenities: [
        '100 Mbps Wi-Fi',
        'Food (Breakfast & Dinner)',
        'Attached Bath with Geyser',
        'Washing Machine Access',
        '24/7 CCTV & Security',
        'Bike Parking',
      ],
      roomTypes: [
        { type: '2 Sharing Room', price: 8200, availableSeats: 3, totalSeats: 12 },
        { type: '3 Sharing Room', price: 7200, availableSeats: 4, totalSeats: 15 },
      ],
      rules: [
        'Curfew: 10:30 PM',
        'College ID verification required',
      ],
      ownerId: ownerId,
      ownerName: 'Rajesh Sharma',
      ownerPhone: '+91 98230 45678',
      ownerWhatsApp: '+919823045678',
      status: 'approved',
      isVerified: true,
      rating: 4.7,
      reviewCount: 27,
      featured: true,
      createdAt: '2026-02-12T14:15:00.000Z',
    },
  ];

  const reviews: Review[] = [
    {
      id: 'rev-chanakya-001',
      propertyId: 'prop-hostel-chanakya-001',
      propertyTitle: 'Shri Chanakya Hostel',
      userId: studentId,
      userName: 'Atharva Kulkarni',
      userCollege: 'Engineering Student, Parandwadi / PCMC',
      ratings: {
        cleanliness: 5,
        foodQuality: 4,
        safety: 5,
        location: 5,
        facilities: 5,
        valueForMoney: 5,
        overall: 5,
      },
      comment: 'Excellent hostel in Parandwadi. The attached washroom is very clean, electricity and Wi-Fi are fully included in the ₹6,250 monthly rent with no hidden bills. Peaceful environment for studies.',
      pros: 'Attached washroom & bathroom, electricity & Wi-Fi included in rent, peaceful study atmosphere',
      cons: 'Sharing is 3 students per room, but rooms are spacious',
      status: 'approved',
      createdAt: '2026-03-02T12:00:00.000Z',
    },
    {
      id: 'rev-001',
      propertyId: 'prop-pg-001',
      propertyTitle: 'Vanguard Premium Student PG (Near Indira & JSPM)',
      userId: studentId,
      userName: 'Atharva Kulkarni',
      userCollege: 'PCCOER Ravet / Indira College, PCMC',
      ratings: {
        cleanliness: 5,
        foodQuality: 4,
        safety: 5,
        location: 5,
        facilities: 5,
        valueForMoney: 4,
        overall: 5,
      },
      comment: 'Stayed here during my 3rd year. Extremely convenient for Indira and JSPM students. Wi-Fi has zero downtime for online coding assignments, rooms are cleaned daily, and owner Mr. Rajesh is very supportive.',
      pros: 'Superb cleanliness, reliable 100Mbps Wi-Fi, strict 24/7 security with CCTV',
      cons: 'Food is wholesome homestyle Maharashtrian & North Indian, but can feel repetitive on weekdays',
      status: 'approved',
      createdAt: '2026-02-14T11:20:00.000Z',
    },
    {
      id: 'rev-002',
      propertyId: 'prop-hostel-001',
      propertyTitle: 'CampusNest Boys & Girls Hostel (Near PCCOER & PCCOE)',
      userId: 'user-sample-002',
      userName: 'Priya Deshmukh',
      userCollege: 'DY Patil Akurdi, PCMC',
      ratings: {
        cleanliness: 5,
        foodQuality: 4,
        safety: 5,
        location: 5,
        facilities: 5,
        valueForMoney: 5,
        overall: 5,
      },
      comment: 'Best hostel in the Ravet and Akurdi PCMC zone. The silent study library on the second floor saved me during university finals. Very secure with biometric check-in.',
      pros: 'Study library room, biometric entrance, plenty of hot water',
      cons: 'Strict 10 PM curfew, but ensures student safety',
      status: 'approved',
      createdAt: '2026-02-18T16:40:00.000Z',
    },
    {
      id: 'rev-003',
      propertyId: 'prop-mess-001',
      propertyTitle: 'Annapurna Student Mess & Unlimited Thali (Tathawade)',
      userId: studentId,
      userName: 'Atharva Kulkarni',
      userCollege: 'PCCOER Ravet / Indira College, PCMC',
      ratings: {
        cleanliness: 5,
        foodQuality: 5,
        safety: 5,
        location: 5,
        facilities: 4,
        valueForMoney: 5,
        overall: 5,
      },
      comment: 'Hands down the most hygienic mess near Tathawade colleges! The unlimited chapati and dal tadka taste just like home. Sunita Maam keeps the stainless steel counters spotless.',
      pros: 'Unmatched hygiene, hot fresh phulkas, Sunday sweet desserts',
      cons: 'Gets quite crowded between 1:00 PM and 1:45 PM on college lunch breaks',
      status: 'approved',
      createdAt: '2026-02-20T13:10:00.000Z',
    },
    {
      id: 'rev-004-pending',
      propertyId: 'prop-flat-001',
      propertyTitle: 'Sunnyvale Shared 2BHK Student Flat (Wakad & PCMC)',
      userId: 'user-sample-003',
      userName: 'Rohan Joshi',
      userCollege: 'Indira College Wakad',
      ratings: {
        cleanliness: 4,
        foodQuality: 4,
        safety: 5,
        location: 5,
        facilities: 5,
        valueForMoney: 4,
        overall: 4,
      },
      comment: 'We shared this 2BHK between 4 engineering friends. High quality gated society near Dutta Mandir with zero landlord interference as long as society noise guidelines are respected.',
      pros: 'Gated security, balcony view, fully modular kitchen with piped gas',
      cons: 'Deposit was 40k, but was refunded promptly upon vacating',
      status: 'pending',
      createdAt: '2026-03-01T10:15:00.000Z',
    },
  ];

  const inquiries: Inquiry[] = [
    {
      id: 'inq-001',
      propertyId: 'prop-pg-001',
      propertyTitle: 'Vanguard Premium Student PG (Near Indira & JSPM)',
      ownerId: ownerId,
      studentId: studentId,
      studentName: 'Atharva Kulkarni',
      studentEmail: 'atharva.student@gmail.com',
      studentPhone: '+91 94235 67890',
      message: 'Hello Mr. Sharma, I study near Indira College / PCCOER and am looking for a 2-sharing room. Could I visit this Saturday at 11 AM to see the room?',
      moveInDate: '2026-07-01',
      sharingPreference: '2 Sharing AC Room',
      status: 'contacted',
      createdAt: '2026-02-25T11:00:00.000Z',
    },
    {
      id: 'inq-002',
      propertyId: 'prop-hostel-001',
      propertyTitle: 'CampusNest Boys & Girls Hostel (Near PCCOER & PCCOE)',
      ownerId: ownerId,
      studentId: studentId,
      studentName: 'Atharva Kulkarni',
      studentEmail: 'atharva.student@gmail.com',
      studentPhone: '+91 94235 67890',
      message: 'Hi, does the hostel offer semester-wise payment or only monthly? Also wanted to confirm the library timings.',
      moveInDate: '2026-07-15',
      sharingPreference: '2 Sharing Room',
      status: 'pending',
      createdAt: '2026-03-02T14:30:00.000Z',
    },
  ];

  return { users, properties, reviews, inquiries };
}

// Database Manager
class DatabaseManager {
  private data: DatabaseSchema;

  constructor() {
    this.ensureDataDir();
    this.data = this.loadData();
  }

  private ensureDataDir() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  private loadData(): DatabaseSchema {
    try {
      // Force refresh with enriched PCMC colleges & authentic Indian photography
      const initial = getInitialSeedData();
      this.saveData(initial);
      return initial;
    } catch (err) {
      console.warn('Database initialization error:', err);
      const initial = getInitialSeedData();
      return initial;
    }
  }

  private saveData(dataToSave: DatabaseSchema) {
    try {
      this.ensureDataDir();
      fs.writeFileSync(DB_FILE, JSON.stringify(dataToSave, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to write database file:', err);
    }
  }

  // Users
  getUsers(): StoredUser[] {
    return this.data.users;
  }

  findUserById(id: string): StoredUser | undefined {
    return this.data.users.find((u) => u.id === id);
  }

  findUserByEmail(email: string): StoredUser | undefined {
    return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  createUser(user: StoredUser): StoredUser {
    this.data.users.push(user);
    this.saveData(this.data);
    return user;
  }

  updateUser(id: string, updates: Partial<StoredUser>): StoredUser | null {
    const index = this.data.users.findIndex((u) => u.id === id);
    if (index === -1) return null;
    this.data.users[index] = { ...this.data.users[index], ...updates };
    this.saveData(this.data);
    return this.data.users[index];
  }

  toggleSavedProperty(userId: string, propertyId: string): string[] {
    const user = this.findUserById(userId);
    if (!user) return [];
    const saved = user.savedPropertyIds || [];
    const exists = saved.includes(propertyId);
    const updated = exists ? saved.filter((id) => id !== propertyId) : [...saved, propertyId];
    user.savedPropertyIds = updated;
    this.saveData(this.data);
    return updated;
  }

  // Properties
  getProperties(includePending = false): Property[] {
    if (includePending) {
      return this.data.properties;
    }
    return this.data.properties.filter((p) => p.status === 'approved');
  }

  findPropertyById(id: string): Property | undefined {
    return this.data.properties.find((p) => p.id === id);
  }

  createProperty(prop: Property): Property {
    this.data.properties.unshift(prop);
    this.saveData(this.data);
    return prop;
  }

  updateProperty(id: string, updates: Partial<Property>): Property | null {
    const index = this.data.properties.findIndex((p) => p.id === id);
    if (index === -1) return null;
    this.data.properties[index] = { ...this.data.properties[index], ...updates };
    this.saveData(this.data);
    return this.data.properties[index];
  }

  deleteProperty(id: string): boolean {
    const initialLen = this.data.properties.length;
    this.data.properties = this.data.properties.filter((p) => p.id !== id);
    const deleted = this.data.properties.length < initialLen;
    if (deleted) this.saveData(this.data);
    return deleted;
  }

  // Reviews
  getReviews(propertyId?: string, includePending = false): Review[] {
    let list = this.data.reviews;
    if (!includePending) {
      list = list.filter((r) => r.status === 'approved');
    }
    if (propertyId) {
      list = list.filter((r) => r.propertyId === propertyId);
    }
    return list;
  }

  findReviewById(id: string): Review | undefined {
    return this.data.reviews.find((r) => r.id === id);
  }

  createReview(review: Review): Review {
    this.data.reviews.unshift(review);
    this.saveData(this.data);
    return review;
  }

  updateReview(id: string, updates: Partial<Review>): Review | null {
    const index = this.data.reviews.findIndex((r) => r.id === id);
    if (index === -1) return null;
    this.data.reviews[index] = { ...this.data.reviews[index], ...updates };
    this.saveData(this.data);

    // Re-calculate average rating for the property if status changed
    const propertyId = this.data.reviews[index].propertyId;
    this.recalculatePropertyRating(propertyId);

    return this.data.reviews[index];
  }

  private recalculatePropertyRating(propertyId: string) {
    const approvedReviews = this.data.reviews.filter(
      (r) => r.propertyId === propertyId && r.status === 'approved'
    );
    const prop = this.findPropertyById(propertyId);
    if (prop) {
      if (approvedReviews.length === 0) {
        prop.rating = 0;
        prop.reviewCount = 0;
      } else {
        const sum = approvedReviews.reduce((acc, r) => acc + r.ratings.overall, 0);
        prop.rating = Number((sum / approvedReviews.length).toFixed(1));
        prop.reviewCount = approvedReviews.length;
      }
      this.saveData(this.data);
    }
  }

  // Inquiries
  getInquiries(filter?: { ownerId?: string; studentId?: string }): Inquiry[] {
    let list = this.data.inquiries;
    if (filter?.ownerId) {
      list = list.filter((i) => i.ownerId === filter.ownerId);
    }
    if (filter?.studentId) {
      list = list.filter((i) => i.studentId === filter.studentId);
    }
    return list;
  }

  createInquiry(inquiry: Inquiry): Inquiry {
    this.data.inquiries.unshift(inquiry);
    this.saveData(this.data);
    return inquiry;
  }

  updateInquiryStatus(id: string, status: 'pending' | 'contacted' | 'resolved'): Inquiry | null {
    const inquiry = this.data.inquiries.find((i) => i.id === id);
    if (!inquiry) return null;
    inquiry.status = status;
    this.saveData(this.data);
    return inquiry;
  }

  // Admin stats
  getStats(): PlatformStats {
    const totalStudents = this.data.users.filter((u) => u.role === 'student').length;
    const totalOwners = this.data.users.filter((u) => u.role === 'owner').length;
    const totalProperties = this.data.properties.length;
    const approvedProperties = this.data.properties.filter((p) => p.status === 'approved').length;
    const pendingProperties = this.data.properties.filter((p) => p.status === 'pending').length;
    const totalReviews = this.data.reviews.length;
    const pendingReviews = this.data.reviews.filter((r) => r.status === 'pending').length;
    const totalInquiries = this.data.inquiries.length;

    return {
      totalStudents,
      totalOwners,
      totalProperties,
      approvedProperties,
      pendingProperties,
      totalReviews,
      pendingReviews,
      totalInquiries,
    };
  }
}

export const db = new DatabaseManager();
