import { db } from '../lib/firebase';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { ALL_HOSPITALS } from '../data/hospitals';

async function populateHospitals() {
  try {
    console.log('Starting to populate hospitals collection...');

    // Check if hospitals already exist
    const q = query(collection(db, 'hospitals'));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      console.log('Hospitals collection already has data. Skipping population.');
      return;
    }

    // Add each hospital
    for (const hospital of ALL_HOSPITALS) {
      try {
        await addDoc(collection(db, 'hospitals'), {
          ...hospital,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        console.log(`Added hospital: ${hospital.hospitalName}`);
      } catch (error) {
        console.error(`Error adding hospital ${hospital.hospitalName}:`, error);
      }
    }

    console.log('Successfully populated hospitals collection');
  } catch (error) {
    console.error('Error populating hospitals:', error);
  }
}

// Run the function
populateHospitals();
