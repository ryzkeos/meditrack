import { config } from '../config';

const DEMO_PASSWORD = 'demo12345';

type Med = { name: string; generic: string; form: string; strength: string; purpose: string; dosage: string; side: string; warn: string; storage: string };
type Cat = { name: string; tone: string; description: string; meds: Med[] };

const ROOM = 'Store below 30 C, away from moisture and direct light.';
const med = (name: string, generic: string, form: string, strength: string, purpose: string, dosage: string, side: string, warn: string, storage = ROOM): Med => ({ name, generic, form, strength, purpose, dosage, side, warn, storage });

const CATEGORIES: Cat[] = [
  {
    name: 'Pain Relief',
    tone: 'rose',
    description: 'Common medicines for pain, fever and inflammation.',
    meds: [
      med('Biogesic', 'Paracetamol', 'tablet', '500 mg', 'Relieves mild to moderate pain and lowers fever.', 'Adults: 1 to 2 tablets every 4 to 6 hours as needed. Do not take more than 4 g in 24 hours.', 'Rare at normal doses. Skin rash is possible.', 'An overdose can seriously harm the liver. Do not combine with other paracetamol products. Ask a doctor first if you have liver disease or drink alcohol often.'),
      med('Advil', 'Ibuprofen', 'tablet', '200 mg', 'Relieves pain, fever and inflammation such as headache, toothache and menstrual cramps.', 'Adults: 1 to 2 tablets every 4 to 6 hours with food. Do not exceed 1200 mg a day without medical advice.', 'Upset stomach, heartburn, nausea, dizziness.', 'Avoid with stomach ulcers, kidney disease or in late pregnancy. Do not combine with other anti inflammatory pain medicines.'),
      med('Aspirin', 'Acetylsalicylic acid', 'tablet', '325 mg', 'Relieves pain and fever. Low doses are used under medical advice to lower clot risk.', 'Adults: 1 to 2 tablets every 4 hours as needed with water and food.', 'Stomach upset, heartburn, easy bruising.', 'Not for children or teens with fever or viral illness because of the risk of Reye syndrome. Can raise bleeding risk.'),
      med('Ponstan', 'Mefenamic acid', 'capsule', '500 mg', 'Relieves pain from toothache, muscle aches and menstrual cramps.', 'Adults: 1 capsule three times a day with food for up to 7 days.', 'Nausea, stomach pain, diarrhea, drowsiness.', 'Stop and seek care if you get a rash or severe diarrhea. Avoid with ulcers or kidney problems.'),
    ],
  },
  {
    name: 'Antibiotics',
    tone: 'blue',
    description: 'Prescription medicines that treat bacterial infections.',
    meds: [
      med('Amoxil', 'Amoxicillin', 'capsule', '500 mg', 'Treats bacterial infections of the ear, throat, chest and urinary tract.', 'Take exactly as prescribed, usually 1 capsule every 8 hours.', 'Diarrhea, nausea, skin rash.', 'Do not use if you are allergic to penicillin. Finish the full course even if you feel better.'),
      med('Zithromax', 'Azithromycin', 'tablet', '500 mg', 'Treats certain chest, throat, skin and sexually transmitted infections.', 'Take as prescribed, commonly once daily for a short course.', 'Nausea, diarrhea, stomach pain.', 'Tell your doctor about heart rhythm problems or other medicines you take. Seek help for severe diarrhea or rash.'),
      med('Keflex', 'Cefalexin', 'capsule', '500 mg', 'Treats skin, bone, ear and urinary tract infections.', 'Take as prescribed, usually every 6 to 12 hours.', 'Diarrhea, nausea, vaginal yeast infection.', 'Tell your doctor about any penicillin allergy. Finish the full course.'),
      med('Augmentin', 'Amoxicillin and clavulanic acid', 'tablet', '625 mg', 'Treats infections that need wider coverage, such as sinus, chest and skin infections.', 'Take as prescribed, usually 1 tablet every 8 hours at the start of a meal.', 'Diarrhea, nausea, thrush.', 'Not for people allergic to penicillin. Contact a doctor for yellow skin or eyes.'),
      med('Cipro', 'Ciprofloxacin', 'tablet', '500 mg', 'Treats urinary, stomach and some chest infections.', 'Take as prescribed, usually every 12 hours.', 'Nausea, diarrhea, headache, dizziness.', 'Stop and call a doctor for tendon pain or swelling. Take two hours apart from antacids, calcium or iron.'),
    ],
  },
  {
    name: 'Allergy',
    tone: 'violet',
    description: 'Antihistamines for hay fever, hives and itching.',
    meds: [
      med('Zyrtec', 'Cetirizine', 'tablet', '10 mg', 'Relieves sneezing, runny nose, itchy eyes and hives.', 'Adults: 1 tablet once daily.', 'Drowsiness, dry mouth, tiredness.', 'Avoid driving if drowsy. Limit alcohol. Ask a doctor about use in kidney disease.'),
      med('Claritin', 'Loratadine', 'tablet', '10 mg', 'Relieves seasonal allergy symptoms and itchy skin with little drowsiness.', 'Adults: 1 tablet once daily.', 'Headache, dry mouth, mild tiredness.', 'Ask a doctor first if you have liver disease. Do not take more than one dose a day.'),
      med('Telfast', 'Fexofenadine', 'tablet', '120 mg', 'Relieves hay fever and chronic hives.', 'Adults: 1 tablet once daily with water.', 'Headache, nausea, dizziness.', 'Do not take with fruit juice, which can lower absorption. Space apart from antacids.'),
      med('Benadryl', 'Diphenhydramine', 'capsule', '25 mg', 'Relieves allergic reactions, itching and motion sickness.', 'Adults: 25 to 50 mg every 4 to 6 hours as needed.', 'Strong drowsiness, dry mouth, blurred vision.', 'Do not drive or use machines. Avoid alcohol. Not for young children without medical advice.'),
    ],
  },
  {
    name: 'Digestive Health',
    tone: 'green',
    description: 'Relief for heartburn, gas and diarrhea.',
    meds: [
      med('Losec', 'Omeprazole', 'capsule', '20 mg', 'Reduces stomach acid for heartburn and acid reflux.', 'Adults: 1 capsule once daily, 30 minutes before breakfast.', 'Headache, stomach pain, gas.', 'For ongoing use, talk to a doctor. Seek care for black stools or trouble swallowing.'),
      med('Imodium', 'Loperamide', 'capsule', '2 mg', 'Slows watery diarrhea.', 'Adults: 2 capsules first, then 1 after each loose stool. Do not exceed 4 capsules a day.', 'Constipation, bloating, dizziness.', 'Do not use with fever or bloody stools. Replace lost fluids. Not for young children.'),
      med('Kremil S', 'Aluminium and magnesium hydroxide with simethicone', 'tablet', 'Per tablet', 'Neutralizes stomach acid and eases gas and bloating.', 'Adults: 1 to 2 tablets chewed after meals and at bedtime.', 'Constipation or loose stools.', 'Take two hours apart from other medicines. Ask a doctor first if you have kidney disease.'),
      med('Hydrite', 'Oral rehydration salts', 'sachet', '1 sachet', 'Replaces water and salts lost during diarrhea or vomiting.', 'Dissolve 1 sachet in the amount of clean water shown on the pack. Sip often.', 'Nausea if taken too fast.', 'Use clean water only and discard mix after 24 hours. Seek care if the person cannot keep fluids down.'),
    ],
  },
  {
    name: 'Cold And Cough',
    tone: 'teal',
    description: 'Medicines for coughs, phlegm and breathing comfort.',
    meds: [
      med('Mucosolvan', 'Ambroxol', 'tablet', '30 mg', 'Thins phlegm so it is easier to cough up.', 'Adults: 1 tablet two to three times a day after meals.', 'Upset stomach, mild nausea.', 'Drink plenty of water. Seek care if cough lasts more than a week.'),
      med('Solmux', 'Carbocisteine', 'capsule', '500 mg', 'Loosens thick mucus in chesty coughs.', 'Take as directed on the label, usually three times a day.', 'Stomach upset, nausea.', 'Use with care if you have a stomach ulcer.'),
      med('Robitussin DM', 'Dextromethorphan', 'syrup', '15 mg per 5 mL', 'Calms a dry, irritating cough.', 'Use the measuring cup. Follow the label for your age.', 'Drowsiness, dizziness, upset stomach.', 'Do not use with certain antidepressants. Keep away from children and measure doses exactly.'),
      med('Ventolin', 'Salbutamol', 'inhaler', '100 mcg per puff', 'Quickly opens the airways during wheezing or asthma symptoms.', '1 to 2 puffs when needed. Shake first and rinse your mouth after.', 'Shaky hands, fast heartbeat, headache.', 'Seek urgent help if relief is short lived or you need it more often than usual.', 'Store below 25 C. Do not puncture or burn the canister.'),
    ],
  },
  {
    name: 'Vitamins And Supplements',
    tone: 'amber',
    description: 'Everyday support for immunity, bones and blood.',
    meds: [
      med('Ascorbic Acid', 'Vitamin C', 'tablet', '500 mg', 'Supports the immune system and general health.', 'Adults: 1 tablet once daily.', 'Loose stools or stomach upset at high doses.', 'Large doses can cause kidney stones in some people.'),
      med('Zinc Gluconate', 'Zinc', 'tablet', '20 mg', 'Supports immunity and skin health.', 'Adults: 1 tablet once daily with food.', 'Nausea, metallic taste.', 'Long term high doses can lower copper levels.'),
      med('Sunshine D3', 'Cholecalciferol', 'capsule', '1000 IU', 'Supports bone and muscle health.', 'Adults: 1 capsule once daily with a meal.', 'Rare at normal doses.', 'Too much can raise blood calcium. Check with a doctor before long term use.'),
      med('Ferrous Sulfate', 'Iron', 'tablet', '325 mg', 'Treats and prevents low iron.', 'Adults: 1 tablet once daily. Take with a little food if it upsets your stomach.', 'Dark stools, constipation, nausea.', 'Keep out of reach of children. An iron overdose is dangerous.'),
    ],
  },
];

const VIEWERS: Array<[string, string, string]> = [
  ['Angela Santos', 'angela@demo.local', '+63 917 555 0101'],
  ['Miguel Reyes', 'miguel@demo.local', '+63 917 555 0102'],
  ['Camille Cruz', 'camille@demo.local', '+63 917 555 0103'],
];

const main = async () => {
  await import('../db.js');
  const { seed } = await import('../seed.js');
  const { get, insert_row } = await import('../db.js');
  const { deck_link } = await import('../deck.js');
  const { hash_password } = await import('../auth.js');
  seed();

  for (const [name, email, phone] of VIEWERS) {
    if (!get('SELECT 1 FROM users WHERE email = ?', email)) insert_row('users', { email, display_name: name, phone, role: 'user', password_hash: hash_password(DEMO_PASSWORD) });
  }

  let slides = 0;
  for (const category of CATEGORIES) {
    if (get('SELECT 1 FROM categories WHERE name = ?', category.name)) continue;
    const id = insert_row('categories', { name: category.name, description: category.description, tone: category.tone });
    const ids = category.meds.map((item) =>
      insert_row('slides', { category_id: id, name: item.name, generic_name: item.generic, form: item.form, strength: item.strength, purpose: item.purpose, dosage: item.dosage, side_effects: item.side, warnings: item.warn, storage: item.storage }),
    );
    deck_link(id, ids);
    slides += ids.length;
  }
  console.log(`mock data ready: ${CATEGORIES.length} categories, ${slides} new slides, ${VIEWERS.length} viewers (password ${DEMO_PASSWORD}).`);
  console.log(`admin login: ${config.admin_email} / ${config.admin_password}`);
};

main();
