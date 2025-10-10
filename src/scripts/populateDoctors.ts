import { config } from 'dotenv';
config(); // Load environment variables from .env file

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { collection, addDoc, query, getDocs } from 'firebase/firestore';
import { SAMPLE_DOCTORS } from '../data/doctors';

// Initialize Firebase for script use
const firebaseConfig = {
  apiKey: process.env.VITE_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.VITE_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.VITE_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function populateDoctors() {
  try {
    console.log('🔄 Starting to populate doctors collection...');

    // Check if doctors already exist
    const doctorsRef = collection(db, 'doctors');
    const q = query(doctorsRef);
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      console.log('⚠️  Doctors collection already has data. Skipping population.');
      return;
    }

    console.log(`📝 Adding ${SAMPLE_DOCTORS.length} doctors to Firestore...`);

    let successCount = 0;
    let errorCount = 0;

    for (const doctor of SAMPLE_DOCTORS) {
      try {
        // Convert Date objects to Firestore timestamps
        const doctorData = {
          ...doctor,
          createdAt: new Date(),
          updatedAt: new Date()
        };

        await addDoc(collection(db, 'doctors'), doctorData);
        successCount++;
        console.log(`✅ Added doctor: ${doctor.doctorName} (${doctor.id})`);
      } catch (error) {
        console.error(`❌ Error adding doctor ${doctor.doctorName}:`, error);
        errorCount++;
      }
    }

    console.log('\n📊 Population Summary:');
    console.log(`✅ Successfully added: ${successCount} doctors`);
    console.log(`❌ Errors: ${errorCount}`);
    console.log(`🏥 Total hospitals covered: ${new Set(SAMPLE_DOCTORS.map(d => d.hospitalId)).size}`);
    console.log(`🏥 Total departments covered: ${new Set(SAMPLE_DOCTORS.map(d => d.department)).size}`);

  } catch (error) {
    console.error('❌ Error populating doctors collection:', error);
  }
}

// Run the population script
populateDoctors().then(() => {
  console.log('🏁 Doctors population script completed.');
  process.exit(0);
}).catch((error) => {
  console.error('💥 Script failed:', error);
  process.exit(1);
});
