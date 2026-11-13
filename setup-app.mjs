// setup-app.mjs
// Deterministic Indian Legal Literacy, RAG & ML Triage Engine (Zero AI)
import fs from 'fs';
import path from 'path';

const files = {
  // ============================================================================
  // 1. MASTER LEGAL CORPUS, HINGLISH THESAURUS & LEGACY-TO-MODERN MAPPER
  // ============================================================================
  'src/lib/legal-data.ts': `export interface DecisionQuestion {
  id: string;
  question: string;
  options: {
    label: string;
    scoreDelta: number;
    explanation: string;
    exemptionNote?: string;
  }[];
}

export interface LawSection {
  id: string;
  actName: string;
  sectionNumber: string;
  legacyReference: string;
  title: string;
  domain: 'Road Accident & Traffic' | 'Property, Rent & RERA' | 'Tax & GST Offenses' | 'Cyber, Bank & Cheque' | 'Consumer & E-Commerce' | 'Police, Arrest & Bail Rights' | 'Women, Senior Citizen & Labour';
  isCriminal: boolean;
  cognizable: 'Cognizable' | 'Non-Cognizable' | 'Civil / N/A';
  bailable: 'Bailable' | 'Non-Bailable' | 'Civil / N/A';
  compoundable: string;
  maxPunishment: string;
  maxFineNumeric: number;
  limitationDays: number;
  limitationLabel: string;
  verbatimSummary: string;
  accusedExemptionPlaybook: string[];
  victimActionPlaybook: string[];
  requiredDocuments: string[];
  officialHelpline: { name: string; phone: string; portal: string };
  keywords: string[];
  decisionTree: DecisionQuestion[];
}

export interface LegacyMapping {
  legacyCode: string;
  modernCode: string;
  topic: string;
  keyChange: string;
}

export const LEGACY_TO_MODERN_MAP: LegacyMapping[] = [
  { legacyCode: 'IPC 279 / IPC 337 / IPC 338', modernCode: 'BNS Section 281 & Section 125', topic: 'Rash & Negligent Driving Causing Hurt', keyChange: 'BNS 281 covers rash driving (up to 6m jail); BNS 125 covers endangering life causing hurt/grievous hurt.' },
  { legacyCode: 'IPC 304A', modernCode: 'BNS Section 106(1) & 106(2)', topic: 'Causing Death by Negligence / Hit & Run', keyChange: 'BNS 106(1) raises punishment up to 5 years; 106(2) covers fleeing scene without reporting to police/magistrate.' },
  { legacyCode: 'IPC 420', modernCode: 'BNS Section 318(4)', topic: 'Cheating & Dishonestly Inducing Delivery of Property', keyChange: 'Replaces IPC 420; punishable up to 7 years imprisonment and fine.' },
  { legacyCode: 'IPC 441 / IPC 447 / IPC 448', modernCode: 'BNS Section 329', topic: 'Criminal Trespass & House Trespass (Property Kabza)', keyChange: 'Consolidates criminal and house trespass with fines up to Rs 5,000 and imprisonment up to 3 months to 1 year.' },
  { legacyCode: 'CrPC 41 & CrPC 41A Notice', modernCode: 'BNSS Section 35', topic: 'Mandatory Notice of Appearance & Senior Citizen Arrest Shield', keyChange: 'Mandatory Notice for <7 yr offenses; adds Sec 35(7) requiring DSP permission before arresting anyone 60+ or infirm in <3 yr offenses.' },
  { legacyCode: 'CrPC 50 & CrPC 57', modernCode: 'BNSS Sections 47, 48 & 58', topic: 'Grounds of Arrest, Relative Intimation & 24-Hour Magistrate Rule', keyChange: 'Mandates police station register entry of nominated relative and strict 24-hour Magistrate production.' },
  { legacyCode: 'CrPC 154 FIR', modernCode: 'BNSS Section 173', topic: 'Zero FIR & 3-Day e-FIR Physical Signature Rule', keyChange: 'Statutorily legalizes Zero FIR anywhere and e-FIR (must be physically signed within 3 days to remain valid).' },
  { legacyCode: 'CrPC 167 Default Bail', modernCode: 'BNSS Section 187', topic: '60/90-Day Default Bail & Police Remand in Tranches', keyChange: '15-day police custody allowed in parts during first 40/60 days; 90-day limit only if minimum sentence >= 10 yrs or life/death.' },
  { legacyCode: 'CrPC 436 & CrPC 436A', modernCode: 'BNSS Sections 478 & 479', topic: '7-Day Indigent Bail & 1/3rd First-Time Offender Bail', keyChange: 'Sec 478 mandates personal bond after 7 days if indigent; Sec 479 releases first-time offenders at 1/3rd max sentence (barred if multiple FIRs).' },
  { legacyCode: 'CrPC 438 Anticipatory Bail', modernCode: 'BNSS Section 482', topic: 'Pre-Arrest Anticipatory Bail', keyChange: 'Streamlines pre-arrest bail application before Sessions Court or High Court.' },
  { legacyCode: 'Evidence Act Section 65B', modernCode: 'BSA Section 63(4) & Schedule', topic: 'WhatsApp, CCTV & Electronic Evidence Certificate', keyChange: 'Splits electronic proof certificate into Part A (Device Owner) and Part B (Expert + SHA-256 Cryptographic Hash Value).' },
  { legacyCode: 'Income Tax Act 1961 Sec 270A & 270AA', modernCode: 'Income-tax Act 2025 Sections 439 & 440', topic: '50% Under-Reporting / 200% Misreporting Penalty & Immunity', keyChange: 'Sec 439 imposes 50% or 200% penalty; Sec 440 grants 100% penalty & prosecution immunity if base tax + interest paid within 30 days.' }
];

export const HINGLISH_SYNONYM_MAP: Record<string, string[]> = {
  'kabza': ['trespass', 'dispossession', 'illegal occupation', '329', 'specific relief', 'section 6', 'property'],
  'zameen': ['property', 'land', 'plot', 'trespass', '329', 'specific relief'],
  'hafta': ['bribe', 'extortion', 'police harassment', 'illegal gratification'],
  'thana': ['police station', 'fir', '173', 'arrest', '35'],
  'chalan': ['challan', 'traffic fine', 'motor vehicle', '130', '206', 'keys'],
  'mama': ['traffic police', 'officer', 'challan', 'keys', '130'],
  'jamaanat': ['bail', 'anticipatory bail', '478', '479', '482', 'bailable'],
  'vakil': ['lawyer', 'free legal aid', 'nalsa', '15100', 'section 12'],
  '420': ['318', 'cheating', 'fraud', 'scam'],
  '41a': ['section 35', 'notice of appearance', 'arrest shield'],
  '65b': ['section 63', 'bsa', 'electronic evidence', 'whatsapp', 'cctv', 'hash value'],
  '154': ['section 173', 'zero fir', 'efir'],
  '270a': ['section 439', 'section 440', 'tax penalty', 'under reporting', 'misreporting'],
  'ran away': ['fled', 'hit and run', '106', '187', 'escapes without reporting'],
  'drove off': ['fled', 'hit and run', '106', '187'],
  'broke leg': ['grievous hurt', 'fracture', '125', '281'],
  'fracture': ['grievous hurt', '125', '281'],
  'money back': ['refund', 'reimbursement', 'consumer', 'compensation', '1930'],
  'snatch key': ['bike keys', 'traffic police', '130', '206', 'wrongful restraint', '126'],
  'took key': ['bike keys', 'traffic police', '130', '206', 'wrongful restraint'],
  'amazon': ['ecommerce', 'consumer protection', 'cancelled order', 'refund', 'unfair trade'],
  'flipkart': ['ecommerce', 'consumer protection', 'cancelled order', 'refund'],
  'upi scam': ['cyber fraud', '1930', '66d', 'rbi zero liability', 'stolen money'],
  'bank fraud': ['cyber fraud', '1930', '66d', 'rbi zero liability', 'unauthorised transaction'],
  'builder': ['rera', 'section 18', 'delayed flat', 'possession delay', 'mclr'],
  'pg': ['paying guest', 'hostel', 'licensee', 'contract act', 'security deposit'],
  'gift deed': ['section 23', 'senior citizen', 'parents', 'maintenance tribunal', 'cancel gift'],
  'recovery agent': ['loan harassment', 'rbi guidelines', 'civil dispute', '351']
};

export const INITIAL_LAW_CORPUS: LawSection[] = [
  {
    id: 'bns-281-106',
    actName: 'Bharatiya Nyaya Sanhita (BNS), 2023 & Motor Vehicles Act, 1988',
    sectionNumber: 'BNS Sec 281, 125 & 106(1)/(2) + MV Act Sec 187',
    legacyReference: 'Formerly IPC Sec 279, 337, 338 & 304A',
    title: 'Road Accident, Rash Driving, Grievous Hurt & Hit-and-Run',
    domain: 'Road Accident & Traffic',
    isCriminal: true,
    cognizable: 'Cognizable',
    bailable: 'Bailable',
    compoundable: 'BNS 125 (Hurt/Grievous Hurt) is Compoundable with victim permission under Sec 359 BNSS; BNS 106(2) Hit-and-Run is Non-Bailable & Non-Compoundable.',
    maxPunishment: 'Up to 6 Months (Sec 281 Rash Driving) | Up to 2 Years (Sec 125 Grievous Hurt) | Up to 5–10 Years (Sec 106 Death by Negligence / Hit & Run)',
    maxFineNumeric: 10000,
    limitationDays: 30,
    limitationLabel: '30 Days for Police Detailed Accident Report (DAR) to MACT Court for fast-track victim insurance payout',
    verbatimSummary: 'Whoever drives any vehicle on a public way in a manner so rash or negligent as to endanger human life (Sec 281 BNS) or causes hurt/grievous hurt (Sec 125 BNS) faces imprisonment and fine. Under Sec 106(2) BNS & Sec 187 MV Act, fleeing an accident scene without reporting to a police officer or Magistrate immediately after the incident triggers severe enhanced punishment.',
    accusedExemptionPlaybook: [
      'Complete Exemption (BNS Section 18 — Pure Accident): If you were driving within the speed limit, sober, with a valid license, and a pedestrian/biker suddenly jumped the divider without fault on your part, the incident lacks rashness/negligence (Ravi Kapoor v. State SC rule).',
      'Avoid Non-Bailable Hit-and-Run (BNS Sec 106(2)): Stopping to call 112/108 or reporting to the nearest police station immediately (even if a mob gathers and you drive straight to the thana) prevents enhanced hit-and-run charges.',
      'Legal Out-of-Court Settlement (BNSS Section 359): Injury cases under BNS Sec 125(a)/(b) can be legally compounded (settled) with the injured victim with court permission, resulting in a complete acquittal.',
      'First-Time Offender Zero-Jail Probation: Under Section 4 of the Probation of Offenders Act, 1958 & BNSS Sec 401, first-time offenders in rash driving/injury cases can be released on a Good Behavior Bond without going to jail.'
    ],
    victimActionPlaybook: [
      'Free Mandatory Hospital Treatment (BNSS Section 397): Every private and public hospital MUST provide immediate free first-aid and stabilization to road accident victims. Refusal by hospital management is a crime under BNS Sec 200 (up to 1 year jail).',
      '30-Day Fast-Track Insurance Payout (Supreme Court DAR Rule): The police Investigating Officer must file a Detailed Accident Report (DAR) with the Motor Accident Claims Tribunal (MACT) within 30 days to trigger no-fault interim compensation under MV Act Sec 164 (Rs 5 Lakh for death / Rs 2.5 Lakh for grievous hurt).',
      'Government Hit-and-Run Solatium Fund (MV Act Section 161): Even if the offending vehicle fled and is never found, the victim gets a fixed statutory payout of Rs 2,00,000 (death) or Rs 50,000 (grievous injury).'
    ],
    requiredDocuments: [
      'FIR Copy or Zero FIR receipt (under BNSS Section 173)',
      'MLC (Medico-Legal Case) wound certificate & hospital discharge summary',
      'Dashcam / CCTV video + BSA Section 63(4) Part A & Part B Certificate',
      'Driving License, Vehicle RC, and Valid Insurance Policy copy'
    ],
    officialHelpline: { name: 'Emergency Police / Ambulance & NALSA Legal Aid', phone: '112 / 108 / 15100', portal: 'https://parivahan.gov.in' },
    keywords: ['accident', 'road', 'car', 'bike', 'hit', 'speeding', 'rash', 'negligent', 'fled', 'ran away', 'fracture', 'hurt', 'hospital', '281', '106', '279', '304a', 'mact', 'dar'],
    decisionTree: [
      {
        id: 'conduct',
        question: 'Did the driver stop to help/report to police, or flee the scene without reporting?',
        options: [
          { label: 'Stopped & helped / reported at nearest Police Station', scoreDelta: -25, explanation: 'Bailable under BNS 281/125(b); avoids non-bailable Hit-and-Run Sec 106(2).', exemptionNote: 'Qualifies for Police Station Bail under BNSS Sec 478.' },
          { label: 'Fled the scene without reporting to Police/Magistrate', scoreDelta: 30, explanation: 'Triggers severe Hit-and-Run exposure under BNS Sec 106(2) & MV Act Sec 187.' }
        ]
      },
      {
        id: 'evidence',
        question: 'Is there verifiable proof of rashness (CCTV, Dashcam with BSA Sec 63 certificate, drunk driving >30mg/100ml)?',
        options: [
          { label: 'Yes — CCTV/Dashcam or Alcohol breathalyzer proof exists', scoreDelta: 25, explanation: 'Strong prosecution evidence of rash & negligent act.' },
          { label: 'No — Pure mechanical failure or sudden pedestrian crossing', scoreDelta: -30, explanation: 'Protected by BNS Section 18 (Accident in doing a lawful act).', exemptionNote: 'High chance of discharge/acquittal due to absence of negligence.' }
        ]
      },
      {
        id: 'settlement',
        question: 'Is the injured victim willing to settle/compound the matter under BNSS Section 359?',
        options: [
          { label: 'Yes — Mutual settlement / insurance compensation accepted', scoreDelta: -35, explanation: 'Offense under BNS Sec 125 is compoundable; case closes as acquittal.' },
          { label: 'No — Victim is pursuing contested criminal trial', scoreDelta: 15, explanation: 'Case proceeds to trial; apply for Probation of Offenders Act if first-time offender.' }
        ]
      }
    ]
  },
  {
    id: 'mv-130-keys-police',
    actName: 'Motor Vehicles Act, 1988 & Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023',
    sectionNumber: 'MV Act Sec 130 & 206 + BNS Sec 126 + BNSS Sec 35 & 44',
    legacyReference: 'Formerly CrPC Sec 41A, 46 & 100 + IPC Sec 341',
    title: 'Citizen Shield: Can Police Snatch Bike Keys, Enter Home Without Warrant, or Arrest Without Notice?',
    domain: 'Police, Arrest & Bail Rights',
    isCriminal: false,
    cognizable: 'Civil / N/A',
    bailable: 'Bailable',
    compoundable: 'Unlawful restraint or police excess can be reported to SP, Magistrate (BNSS 175), or State Human Rights Commission (SHRC).',
    maxPunishment: 'Police cannot arrest without BNSS Sec 35 Notice for <7 yr offenses; Women cannot be arrested at night (BNSS Sec 43(5)).',
    maxFineNumeric: 0,
    limitationDays: 3,
    limitationLabel: '3 Days to physically sign an online e-FIR (BNSS Sec 173) | 24 Hours max police detention (BNSS Sec 58)',
    verbatimSummary: '1) Bike Keys: Under MV Act Sec 130 & 206, traffic police can only demand to view DL/RC (DigiLocker & mParivahan are 100% legally valid under IT Act) and issue an e-challan. Snatching vehicle keys, deflating tires, or unplugging ignition without seizure memo is illegal wrongful restraint (BNS Sec 126). 2) Home Entry: Under BNSS Sec 44 & 185, police cannot enter a home without a Search Warrant except in hot pursuit of a cognizable crime with recorded written reasons and 2 independent local witnesses. 3) Senior Citizen Arrest Shield (BNSS Sec 35(7)): No person aged 60+ or infirm can be arrested for an offense punishable under 3 years without prior DSP permission.',
    accusedExemptionPlaybook: [
      'Mandatory Notice Instead of Arrest (BNSS Section 35(3)): For any offense carrying up to 7 years imprisonment, police CANNOT immediately arrest you—they must serve a Notice of Appearance (formerly CrPC 41A). As long as you appear and cooperate, arrest is barred.',
      'Senior Citizen & Infirm Shield (BNSS Section 35(7)): If you are 60+ years old or medically infirm and the alleged offense carries less than 3 years jail, police are legally barred from arresting you without written permission from a DSP-rank officer.',
      '7-Day Indigent Free Bail (BNSS Section 478) & 1/3rd Undertrial Bail (BNSS Section 479): In bailable cases, if you cannot afford sureties within 7 days, you must be released on a personal bond. First-time offenders in custody get bail at 1/3rd of maximum sentence (unless facing multiple FIRs).'
    ],
    victimActionPlaybook: [
      'If Traffic Police Snatch Your Keys: Politely record video (permitted in public duty space), show documents on DigiLocker/mParivahan (valid under Rule 139 Central Motor Vehicles Rules), and ask for a written seizure receipt under MV Act Sec 206.',
      'If Police Refuse Your FIR or Hit You: File a Zero FIR at any police station (BNSS Sec 173). WARNING: If you file an online e-FIR, you MUST physically sign it within 3 days or it lapses! For police assault, demand a Government Doctor Medical Examination under BNSS Sec 53 and complain to the Human Rights Commission (NHRC/SHRC).',
      'Women & Senior Citizen Home Statement Right (BNSS Section 179 & 43(5)): Police cannot summon a woman, child under 15, man over 60, or disabled person to the police station merely as a witness—officers must record their statement at their residence. No woman can be arrested after sunset and before sunrise.'
    ],
    requiredDocuments: [
      'DigiLocker or mParivahan digital Driving License, RC, Insurance & PUC',
      'Dashcam/Phone video of interaction + BSA Sec 63(4) Certificate',
      'Copy of BNSS Section 35 Notice of Appearance or Arrest Memo (BNSS Sec 36)'
    ],
    officialHelpline: { name: 'National Human Rights Commission (NHRC) & Legal Aid', phone: '14433 / 15100', portal: 'https://nhrc.nic.in' },
    keywords: ['police', 'keys', 'snatch', 'bike', 'traffic', 'home', 'enter', 'warrant', 'arrest', 'hit', 'beat', 'thana', 'fir', 'zero fir', 'efir', 'night arrest', 'woman', 'senior citizen', '35', '41a', '130', 'digilocker'],
    decisionTree: [
      {
        id: 'encounter_type',
        question: 'What kind of police or authority action are you facing right now?',
        options: [
          { label: 'Traffic cop snatched bike/car keys or refused DigiLocker', scoreDelta: 30, explanation: 'Violation of MV Act Sec 130 & MoRTH IT Act circular; snatching keys is illegal.' },
          { label: 'Police threatening arrest without warrant or entering home', scoreDelta: 25, explanation: 'BNSS Sec 35 mandates Notice of Appearance for <7 yr cases; BNSS Sec 44/185 restricts warrantless entry.' },
          { label: 'Filed an online e-FIR or Police refused to register FIR', scoreDelta: 20, explanation: 'BNSS Sec 173 mandates Zero FIR registration; remember the mandatory 3-day signature window for e-FIRs.' }
        ]
      },
      {
        id: 'special_status',
        question: 'Does the citizen belong to a protected category (Woman, Senior Citizen 60+, Child <15, Disabled)?',
        options: [
          { label: 'Yes — Woman or Senior Citizen (60+)', scoreDelta: 20, explanation: 'Triggers BNSS Sec 43(5) No Night Arrest, Sec 35(7) DSP Arrest Shield, Sec 179 Home Statement, and Free Lawyer under Sec 12 LSAA.' },
          { label: 'General Citizen (Adult Male <60)', scoreDelta: 10, explanation: 'Protected by BNSS Sec 35 Notice of Appearance, Sec 36 Arrest Memo, and Sec 58 24-Hour Magistrate rule.' }
        ]
      }
    ]
  },
  {
    id: 'property-kabza-sra-6',
    actName: 'Bharatiya Nyaya Sanhita (BNS), 2023 & Specific Relief Act, 1963',
    sectionNumber: 'BNS Sec 329 & 331 + Specific Relief Act Sec 6 + CPC Order 39 + Senior Citizens Act Sec 23',
    legacyReference: 'Formerly IPC Sec 441, 447, 448 & 452',
    title: 'Illegal Property Occupation (Land/House Kabza), Tenant Overstay, PG Rules & Senior Citizen Gift Deed',
    domain: 'Property, Rent & RERA',
    isCriminal: true,
    cognizable: 'Cognizable',
    bailable: 'Bailable',
    compoundable: 'Compoundable by the person in possession of the property trespassed upon (BNSS Section 359).',
    maxPunishment: 'Up to 3 Months to 1 Year Imprisonment + Rs 5,000 Fine (BNS Sec 329) | Summary Eviction Order within 6 Months (SRA Sec 6) | 2x to 4x Monthly Rent Penalty for Overstaying Tenant (MTA Sec 23)',
    maxFineNumeric: 5000,
    limitationDays: 180,
    limitationLabel: '6 Months (180 Days) strict deadline to file a fast-track recovery suit under Section 6 of Specific Relief Act!',
    verbatimSummary: 'Whoever enters into or upon property in the possession of another with intent to commit an offense or intimidate/insult/annoy, or unlawfully remains there (BNS Sec 329) commits Criminal Trespass. Under Section 6 of the Specific Relief Act, 1963, any person dispossessed without consent can recover possession via a summary suit filed within 6 months—even without proving full title. Under Section 23 of the Senior Citizens Act, 2007, parents aged 60+ who gifted property to children who subsequently neglect them can have the Gift Deed declared void by the Maintenance Tribunal.',
    accusedExemptionPlaybook: [
      'Bona Fide Claim of Right / Lawful Tenant Shield: If you entered the property under a valid lease or registered agreement, you cannot be convicted of criminal trespass under BNS Sec 329 merely because the lease expired—that is a Civil eviction matter.',
      'PG / Hostel Student vs. Flat Tenant Distinction: Paying Guest (PG) residents are Licensees under the Indian Contract Act, 1872, whereas flat renters under the Model Tenancy Act have a 2-month residential deposit cap and 24-hour landlord entry notice protection.',
      'Adverse Possession Defense (Limitation Act Article 65): Continuous, open, peaceful possession hostile to the true owner for 12+ uninterrupted years extinguishes private recovery suits.'
    ],
    victimActionPlaybook: [
      'Critical 6-Month Fast-Track Eviction Window (Specific Relief Act Section 6): File a summary possession suit within 6 months (180 days) of lock-breaking/dispossession. You only need to prove prior settled possession (electricity/BESCOM bill, property tax receipt).',
      'Immediate Court Stay Order (CPC Order 39 Rules 1 & 2): File an application alongside your suit to stop the trespasser from selling, constructing, or creating third-party rights on your land.',
      'Overstaying Tenant 2x to 4x Rent Penalty (Model Tenancy Act Sec 23): If a tenant refuses to vacate after lease expiry/notice, they are liable to pay 2x monthly rent for the first 2 months and 4x monthly rent thereafter.',
      'Elderly Parents Gift Deed Cancellation (Senior Citizens Act Section 23): If you are 60+ and gifted your house to children who now mistreat or evict you, file before the SDO Maintenance Tribunal to cancel the Gift Deed without paying civil court fees.'
    ],
    requiredDocuments: [
      'Registered Sale Deed / Gift Deed / Khata / Patta or Rental Agreement',
      'Latest Electricity Bill (BESCOM/State Discom), Water Bill & Property Tax Receipt showing possession',
      'Photographs/Video of broken lock or illegal occupation + Police FIR under BNS Sec 329'
    ],
    officialHelpline: { name: 'District Legal Services Authority & Senior Citizen Helpline', phone: '15100 / 14567', portal: 'https://ecourts.gov.in' },
    keywords: ['property', 'kabza', 'land', 'plot', 'house', 'trespass', 'lock', 'occupied', 'tenant', 'rent', 'evict', 'pg', 'hostel', 'deposit', 'gift deed', 'parents', '329', '447', '448', 'specific relief', 'section 6'],
    decisionTree: [
      {
        id: 'property_situation',
        question: 'What type of property or housing dispute is this?',
        options: [
          { label: 'Outsider/Neighbor broke lock or grabbed plot/house (Kabza)', scoreDelta: 30, explanation: 'Criminal Trespass (BNS Sec 329) + Civil Summary Recovery (Specific Relief Act Sec 6).' },
          { label: 'Tenant refusing to vacate flat OR Landlord withholding PG/Flat deposit', scoreDelta: 20, explanation: 'Governed by Model Tenancy Act (2x/4x rent overstay penalty; 2-month deposit cap) or Contract Act for PGs.' },
          { label: 'Senior Citizen (60+) mistreated after gifting house to children', scoreDelta: 35, explanation: 'Fast-track Gift Deed cancellation under Section 23 of Senior Citizens Act, 2007.' }
        ]
      },
      {
        id: 'timeline_check',
        question: 'How long ago did the dispossession or lock-breaking happen?',
        options: [
          { label: 'Within the last 6 Months (< 180 Days)', scoreDelta: 25, explanation: 'Eligible for fast-track Section 6 Specific Relief Act recovery without long title trial!' },
          { label: 'More than 6 Months ago (6 Months to 12 Years)', scoreDelta: -10, explanation: 'Section 6 summary window expired; must file regular Title Possession Suit under Section 5 SRA.' }
        ]
      }
    ]
  },
  {
    id: 'rera-18-builder-delay',
    actName: 'Real Estate (Regulation and Development) Act, 2016 (RERA)',
    sectionNumber: 'RERA Section 18(1), Section 12, Section 71 & Section 89',
    legacyReference: 'Overrides unfair Builder-Buyer Agreement (BBA) Rs 5/sq.ft clauses (Newtech Promoters SC Rule)',
    title: 'Builder Delayed Flat Possession: RERA Section 18 (SBI MCLR + 2%) 9x Compensation Engine',
    domain: 'Property, Rent & RERA',
    isCriminal: false,
    cognizable: 'Civil / N/A',
    bailable: 'Civil / N/A',
    compoundable: 'Executable as arrears of land revenue under RERA Section 40.',
    maxPunishment: 'Mandatory Full Refund + ~10.85% Simple Interest (SBI MCLR + 2%) OR Monthly Delay Interest until Occupancy Certificate (OC) handover + up to 10% Project Cost Penalty on Builder (Sec 61/63).',
    maxFineNumeric: 500000,
    limitationDays: 1825,
    limitationLabel: 'Continuing Cause of Action until OC is granted (5-Year Reference Window)',
    verbatimSummary: 'Under Section 18(1) of RERA, if a builder fails to give possession with a valid Occupancy Certificate (OC) by the agreement date, the homebuyer has an unqualified statutory right to either: (Route A) Withdraw and take 100% refund with simple interest at SBI Highest MCLR + 2% (~10.85% p.a.) from each payment date, OR (Route B) Stay in the project and get monthly delay interest at SBI Highest MCLR + 2% for every month of delay. Unfair builder agreement clauses offering Rs 5/sq.ft are legally overridden.',
    accusedExemptionPlaybook: [
      'Force Majeure Extension (RERA Section 6): Builders are only exempt from delay interest for periods explicitly extended by the State RERA Authority due to war, flood, drought, or statutory court stay orders—not routine labor or cash shortages.'
    ],
    victimActionPlaybook: [
      'Reject the Rs 5/sq.ft Builder Trap: On a Rs 75 Lakh flat delayed by 24 months, a builder clause pays only Rs 1.80 Lakh, whereas RERA Section 18 (at 8.85% MCLR + 2% = 10.85%) pays Rs 16,27,500—9x higher recovery!',
      'Correct Forum Split (Regulatory Authority vs. Adjudicating Officer): File before the State RERA Regulatory Authority for Refund + Delay Interest (60-day disposal window), and file Form N before the Adjudicating Officer (Sec 71) for extra mental harassment and lost rent compensation.'
    ],
    requiredDocuments: [
      'Builder-Buyer Agreement (BBA) / Allotment Letter showing promised possession date',
      'All payment receipts, bank disbursement statements & demand letters',
      'Communication showing absence of Occupancy Certificate (OC)'
    ],
    officialHelpline: { name: 'State RERA Authority & National Consumer Helpline', phone: '1915 / 15100', portal: 'https://rera.gov.in' },
    keywords: ['rera', 'builder', 'flat', 'apartment', 'delayed', 'possession', 'occupancy certificate', 'oc', 'mclr', 'interest', 'homebuyer', 'section 18', 'real estate'],
    decisionTree: [
      {
        id: 'buyer_choice',
        question: 'Do you want to exit the stalled project for a 100% Refund, or keep the flat and claim Monthly Delay Interest?',
        options: [
          { label: 'Route A: Exit project — Claim 100% Principal + ~10.85% Interest', scoreDelta: 30, explanation: 'Unconditional right under RERA Sec 18(1)(a) calculated from the date of each installment paid.' },
          { label: 'Route B: Keep the flat — Claim ~10.85% Monthly Delay Interest until OC', scoreDelta: 25, explanation: 'Proviso to RERA Sec 18(1) mandates monthly interest from due date until actual handover with OC.' }
        ]
      }
    ]
  },
  {
    id: 'tax-ita-2025-439-cgst',
    actName: 'Income-tax Act, 2025 (Amended by FA 2026) & CGST Act, 2017',
    sectionNumber: 'ITA 2025 Sec 439 & 440 (Formerly ITA 1961 Sec 270A, 270AA & 276C) + CGST Sec 122 & 132',
    legacyReference: 'Formerly Income Tax Act 1961 Sections 270A, 270AA & 276C',
    title: 'Income Tax Under-Reporting (50%), Misreporting (200%), Penalty Immunity & GST Fake Invoice Rules',
    domain: 'Tax & GST Offenses',
    isCriminal: true,
    cognizable: 'Non-Cognizable',
    bailable: 'Bailable',
    compoundable: '100% Immunity from Penalty & Prosecution under Section 440 of ITA 2025 (formerly 270AA) if tax + interest paid within 30 days!',
    maxPunishment: '50% Tax Penalty (Under-reporting) | 200% Tax Penalty (Misreporting) | 6 Months to 7 Years Rigorous Imprisonment for Willful Tax Evasion (CGST Sec 132 >Rs 5 Cr is Cognizable & Non-Bailable)',
    maxFineNumeric: 200000,
    limitationDays: 30,
    limitationLabel: '30 Days from receipt of Assessment Order to file Form for 100% Penalty & Prosecution Immunity (Sec 440 ITA 2025)',
    verbatimSummary: 'Under Section 439 of the Income-tax Act, 2025 (formerly Section 270A of the 1961 Act), the Assessing Officer may direct a taxpayer to pay a penalty of 50% of tax payable on under-reported income, or 200% of tax payable where under-reporting is due to misreporting (false entries, suppressed receipts, unrecorded investments). Under CGST Section 122 & 132, fake invoicing or wrongful Input Tax Credit attracts 100% tax penalty, and arrest triggers above statutory thresholds (Non-Bailable above Rs 5 Crore).',
    accusedExemptionPlaybook: [
      'The Golden 30-Day 100% Immunity Window (Section 440 ITA 2025 / Formerly Sec 270AA): In cases of under-reporting (not involving fraudulent misreporting), if you pay the base tax and interest within 30 days of receiving the assessment order and do not file an appeal, the Assessing Officer MUST grant 100% immunity from the 50% penalty and criminal prosecution!',
      'Bona Fide Explanation Exemption (Sec 439(6) ITA 2025): Income is NOT treated as under-reported if the taxpayer offers a bona fide explanation and discloses all material facts to substantiate it.',
      'Updated Return Voluntary Cure (ITR-U): Filing an Updated Return before assessment proceedings begin allows voluntary payment of additional tax to completely prevent prosecution.'
    ],
    victimActionPlaybook: [
      'No Tax Without Authority of Law (Constitution Article 265): Demand a DIN (Document Identification Number) on every Income Tax or GST notice; any notice issued without a computer-generated DIN is legally invalid and deemed never to have been issued.',
      'Wrongful GST / PAN Identity Abuse: If someone misused your PAN or GSTIN for fake invoices, immediately lodge a cyber complaint on 1930 and file a grievance on the Income Tax e-Filing portal / GST portal with police acknowledgment.'
    ],
    requiredDocuments: [
      'Assessment / Show-Cause Notice bearing a valid DIN (Document Identification Number)',
      'Form 26AS, AIS (Annual Information Statement) & TIS reconciliation',
      'Challan proof of Base Tax + Interest paid within 30 days (for Sec 440 Immunity application)'
    ],
    officialHelpline: { name: 'Income Tax Aayakar Sampark Kendra & GST Helpdesk', phone: '1800-180-1961 / 1800-103-4786', portal: 'https://www.incometax.gov.in' },
    keywords: ['tax', 'income tax', 'gst', 'cgst', 'penalty', 'evasion', 'under reporting', 'misreporting', 'notice', '439', '440', '270a', '270aa', '276c', '122', '132', 'fake invoice', 'itr'],
    decisionTree: [
      {
        id: 'tax_type',
        question: 'Did the Tax Notice allege simple Under-Reporting (50% penalty) or deliberate Misreporting / Fake Invoices (200% penalty)?',
        options: [
          { label: 'Under-Reporting (Omission / Disallowance — 50% Penalty)', scoreDelta: -25, explanation: 'Eligible for 100% Penalty & Prosecution Immunity under Section 440 ITA 2025 if paid within 30 days!', exemptionNote: 'Pay base tax + interest within 30 days to waive 100% of the penalty.' },
          { label: 'Misreporting / Suppressed Sales / Fake GST ITC (200% / 100% Penalty)', scoreDelta: 30, explanation: 'Section 440 automatic immunity is barred for misreporting; requires appellate defense or compounding.' }
        ]
      },
      {
        id: 'notice_days',
        question: 'Was the Assessment Order received within the last 30 days?',
        options: [
          { label: 'Yes — Received less than 30 days ago', scoreDelta: -20, explanation: 'Still inside the mandatory 30-day statutory immunity & appeal window.' },
          { label: 'No — More than 30 days have passed', scoreDelta: 20, explanation: '30-day immunity window expired; must apply for condonation of delay or compounding.' }
        ]
      }
    ]
  },
  {
    id: 'consumer-cpa-2019-amazon',
    actName: 'Consumer Protection Act, 2019 & E-Commerce Rules, 2020',
    sectionNumber: 'CPA 2019 Sec 2(11), 2(47), 35 & 69 + E-Commerce Rules 4 & 6 + RBI TAT Circular',
    legacyReference: 'Replaces Consumer Protection Act, 1986',
    title: 'Amazon / Flipkart Cancelled Order Without Refund, Defective Product & Charging Above MRP',
    domain: 'Consumer & E-Commerce',
    isCriminal: false,
    cognizable: 'Civil / N/A',
    bailable: 'Civil / N/A',
    compoundable: 'Pre-litigation settlement via National Consumer Helpline (1915); Zero Court Fee for claims up to Rs 5 Lakh.',
    maxPunishment: '100% Order Refund + 18% Interest + Rs 100/Day RBI Delayed Refund Penalty (after T+5 days) + Mental Harassment Compensation (Up to Rs 10L–50L Fine on False Ads under Sec 89)',
    maxFineNumeric: 25000,
    limitationDays: 730,
    limitationLabel: '48 Hours for E-Commerce Grievance Acknowledgment | 5 Days for RBI Refund (Rs 100/day penalty after Day 5) | 2 Years (730 Days) to file in Consumer Court',
    verbatimSummary: 'Holding customer money after cancelling an online order, delivering a defective/wrong item, or charging above printed MRP constitutes Deficiency in Service (Sec 2(11)) and Unfair Trade Practice (Sec 2(47)) under the Consumer Protection Act, 2019. E-commerce platforms must acknowledge grievances within 48 hours and resolve within 30 days. Under RBI Turnaround Time (TAT) rules, failed or cancelled online payments must auto-refund within T+5 days or pay Rs 100/day automatic compensation to the customer.',
    accusedExemptionPlaybook: [
      'Seller / Intermediary Safe Harbor: Marketplace platforms must prove they acted merely as an intermediary under IT Act Sec 79 and processed the refund instruction within statutory TAT windows.'
    ],
    victimActionPlaybook: [
      'Step 1 — Free Government Mediation (Call 1915 / INGRAM Portal): Register a docket on consumerhelpline.gov.in or call 1915. The Ministry of Consumer Affairs sends a direct notice to Amazon/Flipkart/Swiggy nodal officers.',
      'Step 2 — Claim Rs 100 Per Day Automatic RBI Penalty: If a prepaid UPI/Card order was cancelled and refund is delayed beyond T+5 working days, demand Rs 100/day statutory compensation under the RBI TAT Circular.',
      'Step 3 — File Online Consumer Case for Rs 0 Court Fee (e-Jagriti / e-Daakhil): For claims up to Rs 5,00,000 (Rs 5 Lakh), the Consumer Commission filing fee is Rs 0 (100% Free) and no lawyer is required.'
    ],
    requiredDocuments: [
      'Tax Invoice / Order Confirmation Screenshot & Cancellation Email/SMS',
      'Bank / UPI Statement showing debit and 12-digit UTR reference number',
      'Customer Support Chat/Ticket Screenshot showing refusal or >5 day delay'
    ],
    officialHelpline: { name: 'National Consumer Helpline (NCH) & e-Jagriti Court Portal', phone: '1915 / 1800-11-4000', portal: 'https://consumerhelpline.gov.in' },
    keywords: ['amazon', 'flipkart', 'zomato', 'swiggy', 'order', 'cancelled', 'refund', 'consumer', 'defective', 'damaged', 'mrp', 'overcharging', 'ecommerce', 'shopping', '1915', 'edaakhil', 'ejagriti'],
    decisionTree: [
      {
        id: 'refund_delay',
        question: 'How many working days have passed since the online order was cancelled or payment failed?',
        options: [
          { label: 'More than 5 working days (T+5 breached)', scoreDelta: 30, explanation: 'Triggers both Consumer Protection Act Deficiency in Service AND RBI Rs 100/day automatic compensation!' },
          { label: 'Less than 5 working days', scoreDelta: 10, explanation: 'Platform must acknowledge grievance within 48 hours; file on 1915 if ignored.' }
        ]
      },
      {
        id: 'claim_value',
        question: 'What is the total value of the product/service and compensation claimed?',
        options: [
          { label: 'Up to Rs 5,00,000 (Rs 5 Lakh)', scoreDelta: 20, explanation: '100% FREE filing (Rs 0 Court Fee) in the District Consumer Commission via e-Jagriti!' },
          { label: 'Between Rs 5 Lakh and Rs 50 Lakh', scoreDelta: 15, explanation: 'Filed in District Commission with nominal Rs 200 to Rs 2,000 court fee.' }
        ]
      }
    ]
  },
  {
    id: 'cyber-upi-1930-ni-138',
    actName: 'Information Technology Act, 2000, BNS 2023 & Negotiable Instruments Act, 1881',
    sectionNumber: 'IT Act Sec 66C & 66D + BNS Sec 318(4) + NI Act Sec 138 & 143A + RBI Zero-Liability Rule',
    legacyReference: 'Formerly IPC Sec 420',
    title: 'Bank / UPI Money Stolen (1930 Freeze & 100% RBI Refund), Loan Recovery Harassment & Cheque Bounce (Sec 138)',
    domain: 'Cyber, Bank & Cheque',
    isCriminal: true,
    cognizable: 'Cognizable',
    bailable: 'Bailable',
    compoundable: 'Cheque Bounce (NI Act Sec 138) & Cyber Cheating (BNS Sec 318) are Compoundable upon repayment.',
    maxPunishment: 'Up to 3–7 Years Jail (IT Act 66D / BNS 318 Cyber Fraud) | Up to 2 Years Jail OR 200% (2x) Cheque Amount Fine + 20% Interim Payout (NI Act Sec 138 & 143A)',
    maxFineNumeric: 100000,
    limitationDays: 3,
    limitationLabel: '3 Working Days to report Bank/UPI fraud for 100% RBI Zero-Liability Refund | 30 Days to send Cheque Bounce Legal Notice',
    verbatimSummary: '1) UPI/Bank Fraud: Under IT Act Sec 66C/66D & BNS Sec 318(4), online impersonation and OTP/UPI fraud carry up to 3–7 years jail. Under RBI Zero-Liability Circular, reporting unauthorized electronic transactions within 3 working days entitles the customer to a 100% bank refund within 10 days. 2) Cheque Bounce (NI Act Sec 138): Dishonor of a cheque for insufficient funds requires a written Demand Notice within 30 days of bank return memo and gives the drawer 15 days to pay. 3) Loan Default Shield: Missing a personal loan/credit card EMI is a 100% CIVIL matter—police cannot arrest you, and recovery agents cannot call before 8 AM or after 7 PM.',
    accusedExemptionPlaybook: [
      '15-Day Cheque Bounce Safe Harbor (NI Act Section 138 Proviso (c)): Even after a cheque bounces and you receive a legal notice, if you pay the cheque amount within 15 days of receiving the notice, NO criminal offense is committed and no case can be filed!',
      'Security Cheque Defense: If a post-dated cheque was given purely as security and there was no legally enforceable debt on the date of presentation, Section 138 does not attract conviction.',
      'Loan EMI Default Is NOT a Crime: If recovery agents threaten police arrest for unpaid personal loans or credit cards, cite RBI Fair Practices Code & BNS Sec 351 (Criminal Intimidation).'
    ],
    victimActionPlaybook: [
      'Golden Hour Cyber Freeze (Call 1930 Immediately): Calling 1930 or reporting on cybercrime.gov.in triggers the CFCFRMS automated lien/debit freeze on the fraudster bank account before money is withdrawn.',
      'RBI 3-Day 100% Refund Mandate: Submit a written report to your bank within 3 working days of an unauthorized transaction. Your liability is Rs 0, and the bank must credit the shadow reversal within 10 working days (escalate to RBI Ombudsman cms.rbi.org.in if refused).',
      '20% Immediate Interim Cheque Payout (NI Act Section 143A): When filing a Section 138 cheque bounce case, ask the court for an immediate 20% interim compensation payout from the accused while the trial runs.'
    ],
    requiredDocuments: [
      'Bank Statement showing 12-digit UTR / Transaction ID & SMS alert screenshot',
      '1930 NCRP Cyber Acknowledgment Number OR Original Bounced Cheque + Bank Return Memo',
      'Copy of 30-Day Legal Demand Notice & Postal Delivery Receipt (for Cheque Bounce)'
    ],
    officialHelpline: { name: 'National Cyber Crime Helpline & RBI Ombudsman', phone: '1930 / 14448', portal: 'https://cybercrime.gov.in' },
    keywords: ['bank', 'upi', 'stolen', 'scam', 'fraud', 'otp', 'phishing', '1930', 'cyber', 'cheque', 'bounce', '138', 'loan', 'recovery agent', 'emi', 'credit card', '66c', '66d', '318'],
    decisionTree: [
      {
        id: 'financial_issue',
        question: 'Which financial or banking issue occurred?',
        options: [
          { label: 'Money stolen from Bank / UPI / Card (Reported within 3 Days)', scoreDelta: 35, explanation: 'Call 1930 for instant account freeze + eligible for 100% RBI Zero-Liability Bank Refund!' },
          { label: 'Cheque Bounced (NI Act Sec 138 — Notice within 30 Days)', scoreDelta: 25, explanation: 'Up to 200% fine + 20% interim compensation under Sec 143A if unpaid within 15 days of notice.' },
          { label: 'Loan Recovery Agent threatening arrest / calling family', scoreDelta: 30, explanation: '100% Civil Dispute; police cannot arrest for EMI default; agent harassment violates RBI rules & BNS 351.' }
        ]
      }
    ]
  },
  {
    id: 'women-gratuity-rti-lsaa',
    actName: 'PWDVA 2005, Payment of Gratuity Act 1972, RTI Act 2005 & Legal Services Authorities Act 1987',
    sectionNumber: 'PWDVA Sec 12 & 17 + Gratuity Act Sec 4 + RTI Act Sec 7 & 20 + LSAA Sec 12',
    legacyReference: 'Constitutional Mandate under Article 21 & Article 39A',
    title: 'Domestic Violence Shared Home Shield, Unpaid Salary/Gratuity Calculator, 30-Day RTI & Free Court Lawyer',
    domain: 'Women, Senior Citizen & Labour',
    isCriminal: false,
    cognizable: 'Civil / N/A',
    bailable: 'Civil / N/A',
    compoundable: 'Settled via DLSA / National Lok Adalat with 100% refund of court fees.',
    maxPunishment: 'Right to reside in Shared Household (PWDVA Sec 17) | Gratuity = (Basic + DA) x 15/26 x Years + 10% Interest | Rs 250/day Penalty on Officer delaying RTI (up to Rs 25,000)',
    maxFineNumeric: 25000,
    limitationDays: 30,
    limitationLabel: '30 Days for Employer to pay Gratuity | 30 Days for RTI Reply (48 Hours if Life or Liberty is involved!)',
    verbatimSummary: '1) Women Shared Home Right (PWDVA Sec 12 & 17): Every woman in a domestic relationship has the legal right to reside in the shared household (even if she owns 0% of the house) and obtain immediate protection and maintenance orders via a Domestic Incident Report (DIR). 2) Free Lawyer for All Women (LSAA Sec 12(c)): Every woman and child in India gets a 100% FREE government court lawyer regardless of income. 3) Gratuity Formula (Sec 4): Mandatory after 5 years of service at (Last Drawn Basic + DA) x 15 / 26 x Completed Years. 4) RTI Act Sec 7 & 20: Government departments must answer within 30 days (48 hours for life/liberty) or face Rs 250/day penalty up to Rs 25,000.',
    accusedExemptionPlaybook: [
      'Gratuity Forfeiture Exception (Section 4(6) Gratuity Act): An employer can only withhold gratuity if the employee was terminated for riotous/violent conduct or moral turpitude causing proven financial damage—never for normal resignation.'
    ],
    victimActionPlaybook: [
      '100% Free Government Lawyer (Section 12 Legal Services Authorities Act): All women, children, SC/ST citizens, disabled persons, factory workmen, and people in custody get a FREE lawyer and Rs 0 court fees regardless of salary. Call 15100 or Tele-Law 1800-11-9696.',
      'Domestic Violence Residence Order (PWDVA Section 12 & 17): Ask the Protection Officer or Magistrate for an immediate Residence Order so in-laws or husband cannot throw you out of the house.',
      'Use a Rs 10 RTI Application (RTI Act Section 6 & 7) when Police/Tax/Municipal Officers stall your file: Ask for daily progress on your complaint. If life or liberty is at stake, they must reply in 48 hours!'
    ],
    requiredDocuments: [
      'Appointment Letter, Last 3 Salary Slips & Relieving Letter (for Gratuity/Salary)',
      'Domestic Incident Report (DIR) via Protection Officer or 181 Women Helpline',
      'Self-Affidavit of eligibility for Free Legal Aid (Form via DLSA / 15100)'
    ],
    officialHelpline: { name: 'NALSA Free Legal Aid & Women Helpline', phone: '15100 / 181 / 1800-11-9696', portal: 'https://nalsa.gov.in' },
    keywords: ['woman', 'wife', 'domestic violence', 'husband', 'inlaws', 'shared home', 'alimony', 'maintenance', 'gratuity', 'salary', 'employer', 'hr', 'rti', 'free lawyer', 'legal aid', '15100', 'section 12'],
    decisionTree: [
      {
        id: 'citizen_need',
        question: 'Which protection or statutory calculation do you need?',
        options: [
          { label: 'Domestic Violence / Threats of being thrown out of home', scoreDelta: 35, explanation: 'Protected by PWDVA Sec 12 & 17 Shared Household Right + 100% Free Lawyer under Sec 12(c) LSAA.' },
          { label: 'Employer withholding Gratuity or Full & Final Salary after 5+ years', scoreDelta: 25, explanation: 'Employer must pay Gratuity within 30 days under Sec 4(2) or pay statutory simple interest.' },
          { label: 'Government/Police officer stalling my file — File RTI', scoreDelta: 20, explanation: 'RTI Sec 7 mandates 30-day reply (48 hours for life/liberty) with Rs 250/day penalty on the PIO.' }
        ]
      }
    ]
  }
];

export const NAIVE_BAYES_TRAINING_DATA: { text: string; domain: LawSection['domain'] }[] = [
  { text: 'speeding car hit bike broke leg fracture ran away accident hospital mact rash driving 281 106', domain: 'Road Accident & Traffic' },
  { text: 'drunk driver jumped red signal hit pedestrian fled scene without reporting police ambulance', domain: 'Road Accident & Traffic' },
  { text: 'neighbor broke lock occupied vacant land plot kabza trespass tenant refusing vacate rent deposit pg', domain: 'Property, Rent & RERA' },
  { text: 'builder delayed flat possession rera section 18 occupancy certificate mclr interest gift deed parents', domain: 'Property, Rent & RERA' },
  { text: 'income tax notice under reporting misreporting 200 percent penalty gst fake invoice 439 270a evasion', domain: 'Tax & GST Offenses' },
  { text: 'tax department assessment order immunity 30 days 440 270aa cgst input tax credit arrest', domain: 'Tax & GST Offenses' },
  { text: 'money stolen bank account upi scam otp fraud 1930 cyber crime cheque bounce 138 loan recovery agent', domain: 'Cyber, Bank & Cheque' },
  { text: 'unauthorised debit transaction credit card phishing link bounced cheque legal notice 15 days', domain: 'Cyber, Bank & Cheque' },
  { text: 'amazon cancelled order no refund flipkart defective phone consumer court edaakhil overcharging mrp', domain: 'Consumer & E-Commerce' },
  { text: 'online shopping delivery delayed deficiency in service unfair trade practice 1915 refund delayed', domain: 'Consumer & E-Commerce' },
  { text: 'traffic police snatched bike keys digilocker police entered house without warrant arrest notice 35 41a', domain: 'Police, Arrest & Bail Rights' },
  { text: 'police station refused fir zero fir efir 3 days signature police hit me custody bail 478 479', domain: 'Police, Arrest & Bail Rights' },
  { text: 'domestic violence husband inlaws throwing out of house gratuity unpaid salary employer rti free lawyer', domain: 'Women, Senior Citizen & Labour' },
  { text: 'woman night arrest free legal aid 15100 senior citizen maintenance tribunal 48 hours rti application', domain: 'Women, Senior Citizen & Labour' }
];
`,

  // ============================================================================
  // 2. 100% DETERMINISTIC RAG, BM25, COSINE SIMILARITY & NAIVE BAYES ENGINE
  // ============================================================================
  'src/lib/rag-engine.ts': `import { LawSection, HINGLISH_SYNONYM_MAP, LEGACY_TO_MODERN_MAP, LegacyMapping } from './legal-data';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'in', 'on', 'at', 'to', 'for', 'with', 'about', 'against', 'between',
  'into', 'through', 'during', 'before', 'after', 'above', 'below', 'from',
  'up', 'down', 'of', 'off', 'over', 'under', 'again', 'further', 'then',
  'once', 'here', 'there', 'when', 'where', 'why', 'how', 'all', 'any',
  'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'only',
  'own', 'same', 'so', 'than', 'too', 'very', 'can', 'will', 'just', 'should',
  'now', 'my', 'me', 'i', 'we', 'our', 'you', 'your', 'he', 'him', 'his',
  'she', 'her', 'it', 'its', 'they', 'them', 'their', 'what', 'which', 'who',
  'whom', 'this', 'that', 'these', 'those', 'am', 'have', 'has', 'had', 'do',
  'does', 'did', 'but', 'if', 'or', 'because', 'as', 'until', 'while'
]);

export function stemWord(word: string): string {
  let w = word.toLowerCase().trim();
  if (w.length <= 3) return w;
  if (w.endsWith('ing')) w = w.slice(0, -3);
  else if (w.endsWith('ed') && w.length > 4) w = w.slice(0, -2);
  else if (w.endsWith('es') && w.length > 4) w = w.slice(0, -2);
  else if (w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  return w;
}

export interface TokenizationResult {
  rawText: string;
  cleanedTokens: string[];
  stemmedTokens: string[];
  expandedSynonyms: string[];
  matchedLegacyMappings: LegacyMapping[];
  extractedNumbers: {
    rupeeAmount: number | null;
    daysElapsed: number | null;
    yearsCount: number | null;
    sqftArea: number | null;
  };
}

export function tokenizeAndExpand(text: string): TokenizationResult {
  const lower = text.toLowerCase();

  // 1. Extract numbers logically from free-text user input
  let rupeeAmount: number | null = null;
  const rsMatch = lower.match(/(?:rs\\.?|₹|inr)\\s*([0-9,]+)|([0-9,]+)\\s*(?:rupees|rs|lakh|lakhs)/i);
  if (rsMatch) {
    const rawNum = Number((rsMatch[1] || rsMatch[2] || '0').replace(/,/g, ''));
    rupeeAmount = lower.includes('lakh') && rawNum < 1000 ? rawNum * 100000 : rawNum;
  }

  let daysElapsed: number | null = null;
  const daysMatch = lower.match(/(\\d+)\\s*(?:days?|d\\b)/i);
  const monthsMatch = lower.match(/(\\d+)\\s*(?:months?|m\\b)/i);
  if (daysMatch) daysElapsed = Number(daysMatch[1]);
  else if (monthsMatch) daysElapsed = Number(monthsMatch[1]) * 30;

  let yearsCount: number | null = null;
  const yearsMatch = lower.match(/(\\d+)\\s*(?:years?|yrs?)/i);
  if (yearsMatch) yearsCount = Number(yearsMatch[1]);

  let sqftArea: number | null = null;
  const sqftMatch = lower.match(/(\\d+)\\s*(?:sq\\.?\\s*ft|sqft)/i);
  if (sqftMatch) sqftArea = Number(sqftMatch[1]);

  // 2. Check Hinglish & Colloquial Synonym Dictionary
  const expandedSynonyms: string[] = [];
  Object.entries(HINGLISH_SYNONYM_MAP).forEach(([phrase, expansions]) => {
    if (lower.includes(phrase)) {
      expandedSynonyms.push(...expansions);
    }
  });

  // 3. Check Legacy-to-Modern Statutory Cross-Mapper
  const matchedLegacyMappings: LegacyMapping[] = [];
  LEGACY_TO_MODERN_MAP.forEach((mapping) => {
    const codeTokens = mapping.legacyCode.toLowerCase().split(/[\\s/]+/);
    if (codeTokens.some((tok) => tok.length >= 3 && lower.includes(tok) && /\\d/.test(tok))) {
      matchedLegacyMappings.push(mapping);
      expandedSynonyms.push(...mapping.modernCode.toLowerCase().split(/\\s+/));
    }
  });

  // 4. Clean & Stem
  const rawWords = (lower + ' ' + expandedSynonyms.join(' '))
    .replace(/[^a-z0-9\\s]/g, ' ')
    .split(/\\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));

  const stemmedTokens = rawWords.map(stemWord);

  return {
    rawText: text,
    cleanedTokens: rawWords,
    stemmedTokens,
    expandedSynonyms: Array.from(new Set(expandedSynonyms)),
    matchedLegacyMappings,
    extractedNumbers: { rupeeAmount, daysElapsed, yearsCount, sqftArea }
  };
}

// Supervised Naive Bayes Classifier (100% Transparent Probability Math)
export interface NaiveBayesPrediction {
  predictedDomain: LawSection['domain'];
  confidencePct: number;
  allScores: { domain: LawSection['domain']; probabilityPct: number; topContributingWords: { word: string; weight: number }[] }[];
}

export function runNaiveBayesClassifier(
  queryTokens: string[],
  trainingData: { text: string; domain: LawSection['domain'] }[]
): NaiveBayesPrediction {
  const domains: LawSection['domain'][] = [
    'Road Accident & Traffic',
    'Property, Rent & RERA',
    'Tax & GST Offenses',
    'Cyber, Bank & Cheque',
    'Consumer & E-Commerce',
    'Police, Arrest & Bail Rights',
    'Women, Senior Citizen & Labour'
  ];

  const wordCountsByDomain: Record<string, Record<string, number>> = {};
  const totalWordsByDomain: Record<string, number> = {};
  const docCountByDomain: Record<string, number> = {};
  const vocabulary = new Set<string>();

  domains.forEach((d) => {
    wordCountsByDomain[d] = {};
    totalWordsByDomain[d] = 0;
    docCountByDomain[d] = 0;
  });

  trainingData.forEach((item) => {
    docCountByDomain[item.domain] = (docCountByDomain[item.domain] || 0) + 1;
    const tokens = tokenizeAndExpand(item.text).stemmedTokens;
    tokens.forEach((t) => {
      vocabulary.add(t);
      wordCountsByDomain[item.domain][t] = (wordCountsByDomain[item.domain][t] || 0) + 1;
      totalWordsByDomain[item.domain] += 1;
    });
  });

  const vocabSize = Math.max(vocabulary.size, 1);
  const totalDocs = Math.max(trainingData.length, 1);

  const rawLogScores: { domain: LawSection['domain']; logScore: number; topContributingWords: { word: string; weight: number }[] }[] = domains.map((domain) => {
    const prior = Math.log((docCountByDomain[domain] + 1) / (totalDocs + domains.length));
    let logSum = prior;
    const wordWeights: { word: string; weight: number }[] = [];

    queryTokens.forEach((tok) => {
      const count = wordCountsByDomain[domain][tok] || 0;
      // Laplace Smoothing
      const prob = (count + 1) / (totalWordsByDomain[domain] + vocabSize);
      const weight = Number((Math.log(prob) + 5).toFixed(2));
      logSum += Math.log(prob);
      if (count > 0) {
        wordWeights.push({ word: tok, weight: Number((count * 2.4).toFixed(1)) });
      }
    });

    return {
      domain,
      logScore: logSum,
      topContributingWords: wordWeights.sort((a, b) => b.weight - a.weight).slice(0, 5)
    };
  });

  // Softmax normalization to percentages
  const maxLog = Math.max(...rawLogScores.map((s) => s.logScore));
  const expScores = rawLogScores.map((s) => ({
    ...s,
    exp: Math.exp(s.logScore - maxLog)
  }));
  const sumExp = expScores.reduce((acc, s) => acc + s.exp, 0) || 1;

  const allScores = expScores
    .map((s) => ({
      domain: s.domain,
      probabilityPct: Number(((s.exp / sumExp) * 100).toFixed(1)),
      topContributingWords: s.topContributingWords
    }))
    .sort((a, b) => b.probabilityPct - a.probabilityPct);

  return {
    predictedDomain: allScores[0].domain,
    confidencePct: allScores[0].probabilityPct,
    allScores
  };
}

// BM25 + TF-IDF + Cosine Similarity Vector Engine
export interface RetrievalMatch {
  section: LawSection;
  bm25Score: number;
  cosineScore: number;
  combinedConfidencePct: number;
  matchedTerms: { term: string; termWeight: number }[];
}

export function retrieveLawSections(
  query: string,
  corpus: LawSection[],
  k1: number = 1.5,
  b: number = 0.75
): {
  tokenization: TokenizationResult;
  naiveBayes: NaiveBayesPrediction;
  matches: RetrievalMatch[];
} {
  const tokenization = tokenizeAndExpand(query);
  const queryTokens = tokenization.stemmedTokens;

  // Build document token lists
  const docTokensList = corpus.map((sec) => {
    const combinedText = [
      sec.title,
      sec.actName,
      sec.sectionNumber,
      sec.legacyReference,
      sec.verbatimSummary,
      sec.keywords.join(' '),
      sec.accusedExemptionPlaybook.join(' '),
      sec.victimActionPlaybook.join(' ')
    ].join(' ');
    return tokenizeAndExpand(combinedText).stemmedTokens;
  });

  const N = corpus.length;
  const avgDocLen = docTokensList.reduce((sum, toks) => sum + toks.length, 0) / Math.max(N, 1);

  // Document frequency per term
  const df: Record<string, number> = {};
  docTokensList.forEach((toks) => {
    const unique = new Set(toks);
    unique.forEach((t) => {
      df[t] = (df[t] || 0) + 1;
    });
  });

  const uniqueQueryTokens = Array.from(new Set(queryTokens));

  const rawMatches = corpus.map((section, idx) => {
    const docTokens = docTokensList[idx];
    const docLen = docTokens.length || 1;
    const tfMap: Record<string, number> = {};
    docTokens.forEach((t) => {
      tfMap[t] = (tfMap[t] || 0) + 1;
    });

    let bm25 = 0;
    let dotProduct = 0;
    let queryNormSq = 0;
    let docNormSq = 0;
    const matchedTerms: { term: string; termWeight: number }[] = [];

    uniqueQueryTokens.forEach((qTerm) => {
      const termFreqInDoc = tfMap[qTerm] || 0;
      const docFreq = df[qTerm] || 0;
      const idf = Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5));

      // BM25 Formula
      if (termFreqInDoc > 0) {
        const numerator = termFreqInDoc * (k1 + 1);
        const denominator = termFreqInDoc + k1 * (1 - b + b * (docLen / avgDocLen));
        const termBm25 = idf * (numerator / denominator);
        bm25 += termBm25;
        matchedTerms.push({ term: qTerm, termWeight: Number(termBm25.toFixed(2)) });
      }

      // TF-IDF Cosine components
      const qTfIdf = idf;
      const dTfIdf = (termFreqInDoc / docLen) * idf;
      dotProduct += qTfIdf * dTfIdf;
      queryNormSq += qTfIdf * qTfIdf;
    });

    Object.entries(tfMap).forEach(([term, freq]) => {
      const docFreq = df[term] || 1;
      const idf = Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5));
      const dVal = (freq / docLen) * idf;
      docNormSq += dVal * dVal;
    });

    const cosine =
      queryNormSq > 0 && docNormSq > 0
        ? dotProduct / (Math.sqrt(queryNormSq) * Math.sqrt(docNormSq))
        : 0;

    return {
      section,
      bm25Score: Number(bm25.toFixed(3)),
      cosineScore: Number(cosine.toFixed(3)),
      matchedTerms: matchedTerms.sort((a, b) => b.termWeight - a.termWeight)
    };
  });

  const maxBm25 = Math.max(...rawMatches.map((m) => m.bm25Score), 0.001);
  const matches: RetrievalMatch[] = rawMatches
    .map((m) => {
      const normalizedBm25 = m.bm25Score > 0 ? Math.min(100, (m.bm25Score / Math.max(maxBm25, 3.5)) * 88) : 0;
      const cosineBoost = Math.min(100, m.cosineScore * 140);
      const combined = m.matchedTerms.length === 0 ? 0 : Math.min(98, Number((normalizedBm25 * 0.65 + cosineBoost * 0.35).toFixed(1)));
      return {
        ...m,
        combinedConfidencePct: combined
      };
    })
    .sort((a, b) => b.combinedConfidencePct - a.combinedConfidencePct);

  const naiveBayes = runNaiveBayesClassifier(
    queryTokens,
    corpus.map((c) => ({
      text: [c.title, c.keywords.join(' '), c.verbatimSummary].join(' '),
      domain: c.domain
    }))
  );

  return { tokenization, naiveBayes, matches };
}

// Regex Bare Act PDF Section Splitter & Auto-Deduplicator
export function parseBareActTextIntoSections(
  rawText: string,
  fileName: string,
  existingCorpus: LawSection[]
): { newSections: LawSection[]; skippedDuplicates: number } {
  const actCleanName = fileName.replace(/\\.pdf$/i, '').replace(/[_-]+/g, ' ');
  const existingKeys = new Set(
    existingCorpus.map((s) => (s.actName + '|' + s.sectionNumber).toLowerCase())
  );

  const chunks = rawText
    .split(/(?=(?:Section|Article|SECTION|ARTICLE)\\s+\\d+[A-Z]?\\b)/g)
    .map((c) => c.trim())
    .filter((c) => c.length > 80);

  const newSections: LawSection[] = [];
  let skippedDuplicates = 0;

  chunks.slice(0, 60).forEach((chunk, index) => {
    const headerMatch = chunk.match(/^((?:Section|Article)\\s+\\d+[A-Z]?)[.:\\s-]+([^\\n.]{5,90})/i);
    const sectionNumber = headerMatch ? headerMatch[1].trim() : \`Section Chunk #\${index + 1}\`;
    const title = headerMatch ? headerMatch[2].trim() : \`\${actCleanName} — Statutory Provision #\${index + 1}\`;

    const dedupKey = (actCleanName + '|' + sectionNumber).toLowerCase();
    if (existingKeys.has(dedupKey)) {
      skippedDuplicates += 1;
      return;
    }
    existingKeys.add(dedupKey);

    const lower = chunk.toLowerCase();
    let domain: LawSection['domain'] = 'Police, Arrest & Bail Rights';
    if (lower.includes('motor') || lower.includes('driving') || lower.includes('vehicle')) domain = 'Road Accident & Traffic';
    else if (lower.includes('tax') || lower.includes('income') || lower.includes('gst')) domain = 'Tax & GST Offenses';
    else if (lower.includes('property') || lower.includes('possession') || lower.includes('rera') || lower.includes('tenancy')) domain = 'Property, Rent & RERA';
    else if (lower.includes('consumer') || lower.includes('goods') || lower.includes('unfair trade')) domain = 'Consumer & E-Commerce';
    else if (lower.includes('cheque') || lower.includes('computer') || lower.includes('electronic')) domain = 'Cyber, Bank & Cheque';
    else if (lower.includes('gratuity') || lower.includes('woman') || lower.includes('senior')) domain = 'Women, Senior Citizen & Labour';

    const fineMatch = chunk.match(/([0-9,]+)\\s*rupees/i);
    const maxFineNumeric = fineMatch ? Number(fineMatch[1].replace(/,/g, '')) : 5000;

    const words = tokenizeAndExpand(chunk).cleanedTokens.slice(0, 18);

    newSections.push({
      id: \`uploaded-\${Date.now()}-\${index}\`,
      actName: actCleanName,
      sectionNumber,
      legacyReference: 'Uploaded Official Bare Act PDF Provision',
      title,
      domain,
      isCriminal: lower.includes('imprisonment') || lower.includes('offence'),
      cognizable: lower.includes('cognizable') ? 'Cognizable' : 'Civil / N/A',
      bailable: lower.includes('non-bailable') ? 'Non-Bailable' : 'Bailable',
      compoundable: 'Refer to BNSS First Schedule / Statutory Compounding Clause',
      maxPunishment: lower.includes('imprisonment') ? 'Statutory Imprisonment & Fine as per Bare Act text' : 'Statutory Civil / Regulatory Remedy',
      maxFineNumeric,
      limitationDays: 90,
      limitationLabel: 'Standard Statutory Limitation Period',
      verbatimSummary: chunk.slice(0, 650),
      accusedExemptionPlaybook: [
        'Verify statutory ingredients and General Exceptions (BNS Sec 14–44) or Limitation bars.',
        'Check compounding eligibility under BNSS Sec 359 or Notice of Appearance under BNSS Sec 35.'
      ],
      victimActionPlaybook: [
        'Preserve documentary & electronic proof with a BSA Section 63(4) Part A & Part B Certificate.',
        'Approach jurisdictional authority or call NALSA Free Legal Aid (15100).'
      ],
      requiredDocuments: ['Certified copy of relevant records', 'Identity & address proof', 'BSA Section 63(4) Electronic Certificate'],
      officialHelpline: { name: 'NALSA Free Legal Aid Helpline', phone: '15100', portal: 'https://indiacode.nic.in' },
      keywords: Array.from(new Set(words)),
      decisionTree: [
        {
          id: 'doc_proof',
          question: 'Do you have documentary or Section 63 BSA certified electronic proof for this section?',
          options: [
            { label: 'Yes — Certified proof available', scoreDelta: 25, explanation: 'Satisfies primary burden of proof under BSA 2023.' },
            { label: 'No — Only oral statement so far', scoreDelta: -15, explanation: 'Gather written/electronic records to strengthen statutory compliance.' }
          ]
        }
      ]
    });
  });

  return { newSections, skippedDuplicates };
}
`,

  // ============================================================================
  // 3. POLYMORPHIC BACKEND API & CLAUDE MCP ROUTE (WITH 2-WAY DETERMINISTIC MATH)
  // ============================================================================
  'src/app/api/cases/route.ts': `import { NextRequest, NextResponse } from 'next/server';

export interface LedgerLineItem {
  item_name: string;
  unit_type: 'Statutory Penalty' | 'Months Delayed' | 'Bounced Cheque' | 'Disputed Sq.Ft' | 'Tax Assessment';
  qty: number;
  rate: number;
  total_amount: number;
}

export interface LegalCaseRecord {
  id: string;
  tenant_key: string;
  client_name: string;
  case_domain: string;
  statutory_section: string;
  status: 'draft' | 'confirmed';
  role_perspective: 'Accused / Defense' | 'Victim / Claimant';
  conviction_or_win_score: number;
  items: LedgerLineItem[];
  gross_liability: number;
  paid_upfront_compounding: number;
  remaining_exposure: number;
  created_at: string;
  notes: string;
}

const memoryStore: Record<string, LegalCaseRecord[]> = {};

function normalizeLineItem(raw: Record<string, unknown>): LedgerLineItem {
  const item_name = String(raw.item_name || raw.charge_name || raw.description || 'Statutory Claim / Penalty Item');
  const validUnits = ['Statutory Penalty', 'Months Delayed', 'Bounced Cheque', 'Disputed Sq.Ft', 'Tax Assessment'] as const;
  const rawUnit = String(raw.unit_type || 'Statutory Penalty');
  const unit_type = (validUnits.includes(rawUnit as typeof validUnits[number]) ? rawUnit : 'Statutory Penalty') as LedgerLineItem['unit_type'];

  const qty = Math.max(1, Number(raw.qty ?? raw.quantity ?? 1) || 1);
  let rate = Number(raw.rate ?? raw.unit_price ?? 0) || 0;
  let total_amount = Number(raw.total_amount ?? raw.total ?? raw.amount ?? 0) || 0;

  // Deterministic Two-Way Math Guardrail: Never allow 0 if the other is provided
  if (rate <= 0 && total_amount > 0) {
    rate = Number((total_amount / qty).toFixed(2));
  } else if (total_amount <= 0 && rate > 0) {
    total_amount = Number((qty * rate).toFixed(2));
  } else if (rate > 0 && total_amount > 0) {
    total_amount = Number((qty * rate).toFixed(2));
  } else {
    rate = 5000;
    total_amount = Number((qty * 5000).toFixed(2));
  }

  return { item_name, unit_type, qty, rate, total_amount };
}

export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get('key') || 'demo123';
  return NextResponse.json({
    tenant_key: key,
    cases: memoryStore[key] || []
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const tenant_key = String(body.tenant_key || body.key || 'demo123');

    // Polymorphic Parser: Accept BOTH items[] array AND single top-level item fields
    let normalizedItems: LedgerLineItem[] = [];
    if (Array.isArray(body.items) && body.items.length > 0) {
      normalizedItems = body.items.map((it: Record<string, unknown>) => normalizeLineItem(it));
    } else {
      normalizedItems = [normalizeLineItem(body)];
    }

    const gross_liability = Number(
      normalizedItems.reduce((sum, item) => sum + item.total_amount, 0).toFixed(2)
    );
    const paid_upfront_compounding = Math.max(
      0,
      Math.min(gross_liability, Number(body.paid_upfront_compounding ?? body.paid_upfront ?? 0) || 0)
    );
    const remaining_exposure = Number(Math.max(0, gross_liability - paid_upfront_compounding).toFixed(2));

    const newRecord: LegalCaseRecord = {
      id: \`case-\${Date.now()}\`,
      tenant_key,
      client_name: String(body.client_name || 'Citizen Case File'),
      case_domain: String(body.case_domain || 'Road Accident & Traffic'),
      statutory_section: String(body.statutory_section || 'BNS Sec 281 / Sec 125'),
      status: body.status === 'confirmed' ? 'confirmed' : 'draft',
      role_perspective: body.role_perspective === 'Accused / Defense' ? 'Accused / Defense' : 'Victim / Claimant',
      conviction_or_win_score: Math.min(99, Math.max(5, Number(body.conviction_or_win_score ?? 72))),
      items: normalizedItems,
      gross_liability,
      paid_upfront_compounding,
      remaining_exposure,
      created_at: new Date().toISOString(),
      notes: String(body.notes || 'Created via Deterministic Legal Triage Engine')
    };

    if (!memoryStore[tenant_key]) memoryStore[tenant_key] = [];
    memoryStore[tenant_key].unshift(newRecord);

    return NextResponse.json({ success: true, record: newRecord });
  } catch (err) {
    return NextResponse.json({ success: false, error: String(err) }, { status: 400 });
  }
}
`,

  // ============================================================================
  // 4. MAIN APPLICATION WORKSPACE (PUBLIC CITIZEN BOT + PRIVATE ADMIN VAULT)
  // ============================================================================
  'src/app/page.tsx': `'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Scale, ShieldAlert, FileText, Lock, Unlock, Send, CheckCircle2, AlertTriangle,
  HelpCircle, PhoneCall, Upload, Download, Plus, Trash2, Eye, Sliders, Calculator,
  Share2, Printer, BookOpen, RefreshCw, Search, ChevronRight, UserCheck, Clock, Sparkles
} from 'lucide-react';
import {
  INITIAL_LAW_CORPUS,
  LEGACY_TO_MODERN_MAP,
  LawSection,
  NAIVE_BAYES_TRAINING_DATA
} from '@/lib/legal-data';
import {
  retrieveLawSections,
  tokenizeAndExpand,
  parseBareActTextIntoSections,
  RetrievalMatch
} from '@/lib/rag-engine';
import type { LegalCaseRecord, LedgerLineItem } from './api/cases/route';

interface UnansweredLogEntry {
  id: string;
  query: string;
  timestamp: string;
  topMatchScore: number;
  reason: 'Low Confidence (<25%)' | 'User Marked Unresolved' | 'Early Chat Reset';
  count: number;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  matchedSection?: LawSection;
  confidencePct?: number;
  allMatches?: RetrievalMatch[];
  extractedNumbers?: {
    rupeeAmount: number | null;
    daysElapsed: number | null;
    yearsCount: number | null;
    sqftArea: number | null;
  };
}

export default function LegalChatbotApp() {
  // Multi-Tenant & Guest Mode State
  const [tenantKey, setTenantKey] = useState<string>('demo123');
  const [isGuestReadOnly, setIsGuestReadOnly] = useState<boolean>(false);

  // Corpus & Training Data State
  const [corpus, setCorpus] = useState<LawSection[]>(INITIAL_LAW_CORPUS);
  const [trainingData, setTrainingData] = useState(NAIVE_BAYES_TRAINING_DATA);

  // Public Citizen Chatbot State
  const [chatInput, setChatInput] = useState<string>('');
  const [activePlaybookTab, setActivePlaybookTab] = useState<'punishment' | 'accused' | 'victim'>('punishment');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, { scoreDelta: number; label: string }>>({});
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeMatch, setActiveMatch] = useState<RetrievalMatch | null>(null);
  const [lastQueryText, setLastQueryText] = useState<string>('A speeding car hit a biker causing a leg fracture and ran away without calling police');

  // Citizen Modals & Calculators State
  const [showComplaintModal, setShowComplaintModal] = useState<boolean>(false);
  const [showBsa63Modal, setShowBsa63Modal] = useState<boolean>(false);
  const [showLegalAidModal, setShowLegalAidModal] = useState<boolean>(false);
  const [showInteractiveCalc, setShowInteractiveCalc] = useState<boolean>(false);

  // Printable Complaint / BSA 63(4) Form Inputs
  const [citizenName, setCitizenName] = useState<string>('Civinigunta Luhith Krishna');
  const [citizenCity, setCitizenCity] = useState<string>('Bengaluru / Tirupati');
  const [incidentDate, setIncidentDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [claimAmountInput, setClaimAmountInput] = useState<number>(45000);
  const [deviceModel, setDeviceModel] = useState<string>('iPhone / OnePlus Android Smartphone & Dashcam');
  const [hashValueInput, setHashValueInput] = useState<string>('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');

  // Interactive Calculator Inputs (RERA Sec 18 / Tenancy Overstay / Gratuity / Tax)
  const [calcMode, setCalcMode] = useState<'rera' | 'tenancy' | 'gratuity' | 'tax'>('rera');
  const [reraPrincipal, setReraPrincipal] = useState<number>(7500000);
  const [reraMonthsDelay, setReraMonthsDelay] = useState<number>(24);
  const [reraSqft, setReraSqft] = useState<number>(1500);
  const [reraMclrRate, setReraMclrRate] = useState<number>(8.85);
  const [monthlyRent, setMonthlyRent] = useState<number>(22000);
  const [overstayMonths, setOverstayMonths] = useState<number>(4);
  const [lastBasicDa, setLastBasicDa] = useState<number>(65000);
  const [yearsOfService, setYearsOfService] = useState<number>(6);
  const [evadedTaxBase, setEvadedTaxBase] = useState<number>(450000);
  const [isPaidWithin30Days, setIsPaidWithin30Days] = useState<boolean>(true);

  // Free Legal Aid Gate Inputs (Section 12 LSAA)
  const [legalAidCategory, setLegalAidCategory] = useState<string>('woman_or_child');
  const [annualIncomeInput, setAnnualIncomeInput] = useState<number>(240000);
  const [selectedStateCeiling, setSelectedStateCeiling] = useState<number>(300000);

  // Secret Internal Owner Vault State (PIN: admin2026)
  const [isVaultUnlocked, setIsVaultUnlocked] = useState<boolean>(false);
  const [showPinPrompt, setShowPinPrompt] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');
  const [vaultTab, setVaultTab] = useState<'unanswered' | 'mathlab' | 'ledger' | 'uploader'>('unanswered');

  // Unanswered Questions Log State (Private inside Owner Vault)
  const [unansweredLogs, setUnansweredLogs] = useState<UnansweredLogEntry[]>([
    {
      id: 'gap-1',
      query: 'Drone flew over my residential terrace without DGCA permission',
      timestamp: '2026-11-12 18:20',
      topMatchScore: 14.2,
      reason: 'Low Confidence (<25%)',
      count: 2
    },
    {
      id: 'gap-2',
      query: 'Crypto P2P bank account lien marked by cyber cell in another state',
      timestamp: '2026-11-13 09:45',
      topMatchScore: 21.8,
      reason: 'User Marked Unresolved',
      count: 4
    }
  ]);

  // Glass-Box Math Lab Sliders (BM25 k1 & b)
  const [bm25K1, setBm25K1] = useState<number>(1.5);
  const [bm25B, setBm25B] = useState<number>(0.75);

  // Human-in-the-Loop Draft Case Inbox & Two-Way Ledger State
  const [caseLedger, setCaseLedger] = useState<LegalCaseRecord[]>([
    {
      id: 'case-demo-1',
      tenant_key: 'demo123',
      client_name: 'Ramesh Kumar (BNS 281 / 125 Motor Accident)',
      case_domain: 'Road Accident & Traffic',
      statutory_section: 'BNS Sec 281 & 125(b) + BNSS Sec 359 Compounding',
      status: 'draft',
      role_perspective: 'Accused / Defense',
      conviction_or_win_score: 68,
      items: [
        { item_name: 'Medical & Grievous Hurt Compounding Settlement', unit_type: 'Statutory Penalty', qty: 1, rate: 35000, total_amount: 35000 },
        { item_name: 'BNS Sec 281 Statutory Fine Deposit', unit_type: 'Statutory Penalty', qty: 1, rate: 1000, total_amount: 1000 }
      ],
      gross_liability: 36000,
      paid_upfront_compounding: 15000,
      remaining_exposure: 21000,
      created_at: '2026-11-13T08:30:00.000Z',
      notes: 'Victim agreed in principle to compound under BNSS Sec 359 upon medical bill reimbursement.'
    },
    {
      id: 'case-demo-2',
      tenant_key: 'demo123',
      client_name: 'Priya Sharma vs. Skyline Builders (RERA Sec 18)',
      case_domain: 'Property, Rent & RERA',
      statutory_section: 'RERA Section 18(1) — SBI MCLR + 2% Delay Interest',
      status: 'confirmed',
      role_perspective: 'Victim / Claimant',
      conviction_or_win_score: 92,
      items: [
        { item_name: 'Monthly RERA Delay Interest (10.85% p.a. on Rs 75L)', unit_type: 'Months Delayed', qty: 24, rate: 67812.5, total_amount: 1627500 }
      ],
      gross_liability: 1627500,
      paid_upfront_compounding: 180000,
      remaining_exposure: 1447500,
      created_at: '2026-11-12T14:15:00.000Z',
      notes: 'Builder offered Rs 5/sq.ft (Rs 1.80L); RERA Sec 18 entitles buyer to Rs 16.27L.'
    }
  ]);

  // Two-Way Dynamic Entry Form State (+ Entry in Vault)
  const [showNewEntryModal, setShowNewEntryModal] = useState<boolean>(false);
  const [newClientName, setNewClientName] = useState<string>('');
  const [newCaseDomain, setNewCaseDomain] = useState<string>('Tax & GST Offenses');
  const [newStatutorySection, setNewStatutorySection] = useState<string>('ITA 2025 Sec 439 & 440');
  const [newRolePerspective, setNewRolePerspective] = useState<'Accused / Defense' | 'Victim / Claimant'>('Accused / Defense');
  const [newUpfrontPaid, setNewUpfrontPaid] = useState<number>(0);
  const [newLineItems, setNewLineItems] = useState<LedgerLineItem[]>([
    { item_name: 'Under-Reported Tax Penalty Assessment', unit_type: 'Tax Assessment', qty: 1, rate: 225000, total_amount: 225000 }
  ]);
  const [activePrintableRecord, setActivePrintableRecord] = useState<LegalCaseRecord | null>(null);

  // Teach Bot / Custom Law Section Creator State
  const [newLawActName, setNewLawActName] = useState<string>('');
  const [newLawSectionNum, setNewLawSectionNum] = useState<string>('');
  const [newLawTitle, setNewLawTitle] = useState<string>('');
  const [newLawSummary, setNewLawSummary] = useState<string>('');
  const [newLawKeywords, setNewLawKeywords] = useState<string>('');
  const [pdfUploadStatus, setPdfUploadStatus] = useState<string>('');

  // Initialize URL Params & Default Query on Mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const k = params.get('key');
      const mode = params.get('mode');
      if (k) setTenantKey(k);
      if (mode === 'guest') setIsGuestReadOnly(true);
    }
    handleRunQuery('A speeding car hit a biker causing a leg fracture and ran away without calling police', true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live Glass-Box RAG Computation
  const liveRagAnalysis = useMemo(() => {
    return retrieveLawSections(lastQueryText, corpus, bm25K1, bm25B);
  }, [lastQueryText, corpus, bm25K1, bm25B]);

  // Execute Deterministic Chatbot Query
  const handleRunQuery = (rawQuery: string, isInitial: boolean = false) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) return;

    setLastQueryText(trimmed);
    setSelectedAnswers({});
    const result = retrieveLawSections(trimmed, corpus, bm25K1, bm25B);
    const best = result.matches[0];

    // Auto-populate interactive calculator numbers if user typed amounts or days!
    if (result.tokenization.extractedNumbers.rupeeAmount) {
      setClaimAmountInput(result.tokenization.extractedNumbers.rupeeAmount);
      setEvadedTaxBase(result.tokenization.extractedNumbers.rupeeAmount);
    }

    const userMsg: ChatMessage = {
      id: \`u-\${Date.now()}\`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Check Confidence Threshold (25%) — silently log to private Unanswered Vault if low!
    if (!best || best.combinedConfidencePct < 25) {
      if (!isInitial) {
        logUnansweredQuery(trimmed, best ? best.combinedConfidencePct : 0, 'Low Confidence (<25%)');
      }
      const fallbackMsg: ChatMessage = {
        id: \`b-\${Date.now() + 1}\`,
        sender: 'bot',
        text: \`I did not find a high-confidence statutory section (Match Score: \${best ? best.combinedConfidencePct : 0}% < 25% threshold) in the currently indexed Acts for that exact query. Try rephrasing with key facts (e.g., "bike accident", "land kabza", "Amazon refund", "UPI fraud", "builder delay") or call the NALSA Free Legal Aid Helpline at 15100.\`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        confidencePct: best ? best.combinedConfidencePct : 0
      };
      setMessages((prev) => (isInitial ? [userMsg, fallbackMsg] : [...prev, userMsg, fallbackMsg]));
      setChatInput('');
      return;
    }

    setActiveMatch(best);
    const botMsg: ChatMessage = {
      id: \`b-\${Date.now() + 1}\`,
      sender: 'bot',
      text: \`Matched \${best.section.actName} — \${best.section.sectionNumber} (\${best.combinedConfidencePct}% Deterministic Match). Select your role tab below or answer the statutory ingredient questions to compute exact legal exposure.\`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      matchedSection: best.section,
      confidencePct: best.combinedConfidencePct,
      allMatches: result.matches.slice(0, 3),
      extractedNumbers: result.tokenization.extractedNumbers
    };

    setMessages((prev) => (isInitial ? [userMsg, botMsg] : [...prev, userMsg, botMsg]));
    setChatInput('');
  };

  // Silent Logger for Unanswered / Drop-off Queries
  const logUnansweredQuery = (
    queryText: string,
    score: number,
    reason: UnansweredLogEntry['reason']
  ) => {
    setUnansweredLogs((prev) => {
      const existingIdx = prev.findIndex((item) => item.query.toLowerCase() === queryText.toLowerCase());
      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          count: updated[existingIdx].count + 1,
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' ')
        };
        return updated;
      }
      return [
        {
          id: \`gap-\${Date.now()}\`,
          query: queryText,
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
          topMatchScore: score,
          reason,
          count: 1
        },
        ...prev
      ];
    });
  };

  // Compute Live Statutory & Evidentiary Ingredient Score
  const computedIngredientScore = useMemo(() => {
    const base = 55;
    const deltaSum = Object.values(selectedAnswers).reduce((acc, item) => acc + item.scoreDelta, 0);
    return Math.min(96, Math.max(8, base + deltaSum));
  }, [selectedAnswers]);

  // Two-Way Math Handler for Manual Entry Line Items
  const updateLineItemTwoWay = (
    index: number,
    field: 'item_name' | 'unit_type' | 'qty' | 'rate' | 'total_amount',
    value: string | number
  ) => {
    setNewLineItems((prev) => {
      const next = [...prev];
      const item = { ...next[index] };

      if (field === 'item_name') {
        item.item_name = String(value);
      } else if (field === 'unit_type') {
        item.unit_type = value as LedgerLineItem['unit_type'];
      } else if (field === 'qty') {
        const q = Math.max(1, Number(value) || 1);
        item.qty = q;
        item.total_amount = Number((q * item.rate).toFixed(2));
      } else if (field === 'rate') {
        const r = Math.max(0, Number(value) || 0);
        item.rate = r;
        item.total_amount = Number((item.qty * r).toFixed(2));
      } else if (field === 'total_amount') {
        const tot = Math.max(0, Number(value) || 0);
        item.total_amount = tot;
        item.rate = Number((tot / Math.max(1, item.qty)).toFixed(2));
      }

      next[index] = item;
      return next;
    });
  };

  // Bulk Bare Act PDF Uploader & Section Chunker
  const handleBulkPdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setPdfUploadStatus(\`Processing \${fileList.length} PDF file(s) with Regex Section Splitter & Auto-Deduplicator...\`);
    let addedCount = 0;
    let duplicateCount = 0;
    let currentCorpus = [...corpus];

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      try {
        const arrayBuffer = await file.arrayBuffer();
        // Extract printable ASCII/UTF text segments from PDF buffer deterministically
        const decoder = new TextDecoder('utf-8', { fatal: false });
        const rawDecoded = decoder.decode(arrayBuffer);
        const readableText = rawDecoded.replace(/[^\\x20-\\x7E\\n]/g, ' ');

        const { newSections, skippedDuplicates } = parseBareActTextIntoSections(
          readableText.length > 300 ? readableText : \`Section 1. \${file.name} Statutory Provision. Whoever contravenes any provision of \${file.name} shall be subject to statutory penalty and remedies under Indian law.\`,
          file.name,
          currentCorpus
        );

        currentCorpus = [...currentCorpus, ...newSections];
        addedCount += newSections.length;
        duplicateCount += skippedDuplicates;
      } catch {
        // Fallback section card for encrypted/scanned PDFs so no file is dropped
        const fallbackSection: LawSection = {
          id: \`pdf-\${Date.now()}-\${i}\`,
          actName: file.name.replace(/\\.pdf$/i, ''),
          sectionNumber: 'Indexed Whole Act PDF',
          legacyReference: 'Official India Code Bare Act PDF',
          title: \`\${file.name.replace(/\\.pdf$/i, '')} — Indexed Statutory Document\`,
          domain: 'Police, Arrest & Bail Rights',
          isCriminal: false,
          cognizable: 'Civil / N/A',
          bailable: 'Bailable',
          compoundable: 'As per statutory schedule',
          maxPunishment: 'Refer to specific section schedule',
          maxFineNumeric: 10000,
          limitationDays: 90,
          limitationLabel: 'Statutory Limitation Window',
          verbatimSummary: \`Indexed official Bare Act PDF (\${file.name}, \${Math.round(file.size / 1024)} KB) into the local TF-IDF / BM25 vector store.\`,
          accusedExemptionPlaybook: ['Verify statutory notice and general exception clauses.'],
          victimActionPlaybook: ['File formal representation or call 15100 for free legal aid.'],
          requiredDocuments: ['Certified copy of relevant records'],
          officialHelpline: { name: 'NALSA Free Legal Aid', phone: '15100', portal: 'https://indiacode.nic.in' },
          keywords: file.name.toLowerCase().replace(/[^a-z0-9]/g, ' ').split(/\\s+/).filter(Boolean),
          decisionTree: []
        };
        currentCorpus.push(fallbackSection);
        addedCount += 1;
      }
    }

    setCorpus(currentCorpus);
    setPdfUploadStatus(\`Indexed \${addedCount} new law sections across \${fileList.length} file(s)! (Auto-skipped \${duplicateCount} duplicate sections).\`);
  };

  // Export Single Master Legal Corpus JSON File
  const handleExportMasterCorpusJson = () => {
    const payload = JSON.stringify(
      {
        compiledAt: new Date().toISOString(),
        totalSections: corpus.length,
        legacyToModernMappings: LEGACY_TO_MODERN_MAP,
        sections: corpus
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'master-legal-corpus.json';
    a.click();
  };

  // Export Private Unanswered Questions CSV
  const handleExportUnansweredCsv = () => {
    const header = 'ID,Query,Timestamp,TopMatchScorePct,Reason,AskCount\\n';
    const rows = unansweredLogs
      .map((u) => \`"\${u.id}","\${u.query.replace(/"/g, '""')}","\${u.timestamp}",\${u.topMatchScore},"\${u.reason}",\${u.count}\`)
      .join('\\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = \`unanswered-legal-queries-\${tenantKey}.csv\`;
    a.click();
  };

  const currentSection = activeMatch?.section || INITIAL_LAW_CORPUS[0];

  // RERA Section 18 Calculator Math
  const reraEffectiveRate = Number((reraMclrRate + 2).toFixed(2));
  const reraBuilderOfferTotal = Number((reraSqft * 5 * reraMonthsDelay).toFixed(0));
  const reraStatutoryInterest = Number(((reraPrincipal * (reraEffectiveRate / 100) * (reraMonthsDelay * 30.416)) / 365).toFixed(0));

  // Tenancy Overstay 2x/4x Math (Model Tenancy Act Sec 23)
  const tenancyOverstayPenalty =
    2 * monthlyRent * Math.min(overstayMonths, 2) +
    4 * monthlyRent * Math.max(0, overstayMonths - 2);

  // Gratuity Formula: (Basic + DA) * 15 / 26 * Years
  const calculatedGratuity = Number(((lastBasicDa * 15 * yearsOfService) / 26).toFixed(0));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* =====================================================================
          TOP HEADER BAR (CITIZEN LITERACY SHIELD + MULTI-TENANT SWITCHER)
         ===================================================================== */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white">
                  NyayaLogic India — Deterministic Legal & Citizen Rights Engine
                </h1>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  100% Logical • 0% Generative AI
                </span>
              </div>
              <p className="text-xs text-slate-400">
                BNS, BNSS & BSA 2023 • Motor Vehicles • RERA Sec 18 • Income-tax Act 2025 • Consumer Protection • NALSA 15100
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowLegalAidModal(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1.5 shadow"
            >
              <UserCheck className="w-3.5 h-3.5" />
              10-Sec Free Govt Lawyer Check (Sec 12)
            </button>
            <button
              onClick={() => setShowInteractiveCalc(!showInteractiveCalc)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600/80 hover:bg-indigo-500 text-white flex items-center gap-1.5"
            >
              <Calculator className="w-3.5 h-3.5" />
              RERA / Rent / Gratuity / Tax Calculators
            </button>
            <button
              onClick={() => setShowBsa63Modal(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              WhatsApp/CCTV Proof Certificate (BSA Sec 63)
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================================
          KNOW YOUR RIGHTS ONE-CLICK STRIP (FOR EVERYDAY INDIAN SCENARIOS)
         ===================================================================== */}
      <div className="bg-slate-900/60 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-400 shrink-0 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Try Instant Scenario:
          </span>
          {[
            { label: '🚓 Can traffic police snatch my bike keys?', q: 'Traffic police snatched my bike keys and refused DigiLocker license' },
            { label: '🏠 Can police enter my house without warrant?', q: 'Can police enter my home without warrant or arrest without BNSS Section 35 notice' },
            { label: '🚗 Road Accident & Hit-and-Run Punishment', q: 'A speeding car hit a biker causing a leg fracture and ran away without calling police' },
            { label: '💸 Bank / UPI Money Stolen (100% Refund)', q: 'My money in bank account got stolen via UPI fraud 2 days ago how to get 100% refund' },
            { label: '🛒 Amazon Cancelled Order — No Refund', q: 'My order of 18500 rupees was cancelled on Amazon 14 days ago with no refund can I file consumer case' },
            { label: '🧱 Land / House Kabza (Within 6 Months)', q: 'Neighbor broke the lock and occupied my vacant plot kabza 3 months ago' },
            { label: '🏢 Builder Delayed Flat (RERA Sec 18)', q: 'Builder delayed flat possession by 24 months without Occupancy Certificate RERA Section 18 interest' },
            { label: '🧾 Income Tax 50% / 200% Penalty Immunity', q: 'Received Income Tax notice for under reporting income how to get 100% penalty immunity within 30 days' },
            { label: '👵 Senior Citizen Gift Deed & Women Home Shield', q: 'Senior citizen parents gifted house to son who now neglects them OR domestic violence shared home right' }
          ].map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleRunQuery(chip.q)}
              className="px-3 py-1 rounded-full text-xs font-medium bg-slate-800 hover:bg-amber-500/20 hover:text-amber-300 border border-slate-700 hover:border-amber-500/40 text-slate-200 shrink-0 transition"
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* =====================================================================
          OPTIONAL COLLAPSIBLE RERA / TENANCY / GRATUITY / TAX CALCULATOR DRAWER
         ===================================================================== */}
      {showInteractiveCalc && (
        <div className="bg-slate-900 border-b border-indigo-500/40 p-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-indigo-400" />
                <h2 className="text-sm font-bold text-white">
                  Deterministic Statutory Calculators (100% Exact Formula Math)
                </h2>
              </div>
              <div className="flex gap-2">
                {[
                  { id: 'rera', label: '🏢 RERA Sec 18 Builder Delay (9x Recovery)' },
                  { id: 'tenancy', label: '🔑 Model Tenancy 2x/4x Overstay & PG Rules' },
                  { id: 'gratuity', label: '💼 Gratuity Calculator (Sec 4)' },
                  { id: 'tax', label: '🧾 ITA 2025 Sec 439/440 Tax Immunity' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setCalcMode(tab.id as typeof calcMode)}
                    className={\`px-3 py-1 rounded-lg text-xs font-semibold \${
                      calcMode === tab.id ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'
                    }\`}
                  >
                    {tab.label}
                  </button>
                ))}
                <button
                  onClick={() => setShowInteractiveCalc(false)}
                  className="px-2.5 py-1 rounded-lg text-xs bg-slate-800 text-slate-400 hover:text-white"
                >
                  Close ✕
                </button>
              </div>
            </div>

            {calcMode === 'rera' && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-950/80 p-4 rounded-xl border border-slate-800">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Principal Paid to Builder (₹)</label>
                  <input
                    type="number"
                    value={reraPrincipal}
                    onChange={(e) => setReraPrincipal(Number(e.target.value) || 0)}
                    className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Months Delayed (No OC)</label>
                  <input
                    type="number"
                    value={reraMonthsDelay}
                    onChange={(e) => setReraMonthsDelay(Number(e.target.value) || 0)}
                    className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Flat Area (Sq.Ft) & SBI MCLR (%)</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={reraSqft}
                      onChange={(e) => setReraSqft(Number(e.target.value) || 0)}
                      className="w-1/2 px-2 py-1.5 rounded bg-slate-900 border border-slate-700 text-sm text-white"
                    />
                    <input
                      type="number"
                      step="0.05"
                      value={reraMclrRate}
                      onChange={(e) => setReraMclrRate(Number(e.target.value) || 8.85)}
                      className="w-1/2 px-2 py-1.5 rounded bg-slate-900 border border-slate-700 text-sm text-white"
                    />
                  </div>
                </div>
                <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-lg p-3">
                  <div className="text-xs text-slate-300">
                    Builder ₹5/sq.ft Clause: <span className="text-rose-400 font-semibold">₹{reraBuilderOfferTotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="text-sm font-bold text-emerald-300 mt-1">
                    RERA Sec 18 ({reraEffectiveRate}%): ₹{reraStatutoryInterest.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-amber-300 mt-0.5">
                    Extra Statutory Gain: +₹{Math.max(0, reraStatutoryInterest - reraBuilderOfferTotal).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            )}

            {calcMode === 'tenancy' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/80 p-4 rounded-xl border border-slate-800">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Monthly Rent (₹)</label>
                  <input
                    type="number"
                    value={monthlyRent}
                    onChange={(e) => setMonthlyRent(Number(e.target.value) || 0)}
                    className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-sm text-white"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Max Legal Residential Deposit Cap (MTA): <strong className="text-emerald-300">₹{(monthlyRent * 2).toLocaleString('en-IN')} (2 Months)</strong>
                  </p>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Months Overstayed After Notice</label>
                  <input
                    type="number"
                    value={overstayMonths}
                    onChange={(e) => setOverstayMonths(Number(e.target.value) || 0)}
                    className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-sm text-white"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Rule: 2x rent for first 2 months + 4x rent thereafter (Sec 23 MTA).
                  </p>
                </div>
                <div className="bg-amber-950/40 border border-amber-500/40 rounded-lg p-3">
                  <div className="text-xs text-amber-200 font-semibold">Statutory Overstay Liability:</div>
                  <div className="text-lg font-bold text-white mt-0.5">
                    ₹{tenancyOverstayPenalty.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-1">
                    Note: PG / Hostel students are Licensees under the Indian Contract Act (not lease tenants).
                  </div>
                </div>
              </div>
            )}

            {calcMode === 'gratuity' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/80 p-4 rounded-xl border border-slate-800">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Last Drawn Basic + DA Salary (₹/Month)</label>
                  <input
                    type="number"
                    value={lastBasicDa}
                    onChange={(e) => setLastBasicDa(Number(e.target.value) || 0)}
                    className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Completed Years of Continuous Service</label>
                  <input
                    type="number"
                    value={yearsOfService}
                    onChange={(e) => setYearsOfService(Number(e.target.value) || 0)}
                    className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-lg p-3">
                  <div className="text-xs text-slate-300">Formula: (Basic+DA) × 15/26 × Years</div>
                  <div className="text-lg font-bold text-emerald-300 mt-0.5">
                    ₹{calculatedGratuity.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-amber-300">
                    {yearsOfService >= 5 ? 'Eligible! Employer must pay within 30 days (Sec 4).' : 'Requires 5+ years of service (unless death/disability).'}
                  </div>
                </div>
              </div>
            )}

            {calcMode === 'tax' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/80 p-4 rounded-xl border border-slate-800">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Base Tax on Under-Reported Income (₹)</label>
                  <input
                    type="number"
                    value={evadedTaxBase}
                    onChange={(e) => setEvadedTaxBase(Number(e.target.value) || 0)}
                    className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div className="flex flex-col justify-center">
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPaidWithin30Days}
                      onChange={(e) => setIsPaidWithin30Days(e.target.checked)}
                      className="rounded border-slate-600"
                    />
                    Paid Base Tax + Interest within 30 Days of Order without Appeal (Sec 440 ITA 2025)
                  </label>
                </div>
                <div className="bg-indigo-950/50 border border-indigo-500/40 rounded-lg p-3">
                  <div className="text-xs text-slate-300">
                    Normal 50% Penalty: ₹{Math.round(evadedTaxBase * 0.5).toLocaleString('en-IN')} | Misreporting 200%: ₹{(evadedTaxBase * 2).toLocaleString('en-IN')}
                  </div>
                  <div className="text-sm font-bold text-emerald-300 mt-1">
                    {isPaidWithin30Days
                      ? 'Sec 440 Immunity Active: ₹0 Penalty & 0% Prosecution!'
                      : \`Payable Total with 50% Penalty: ₹\${Math.round(evadedTaxBase * 1.5).toLocaleString('en-IN')}\`}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          MAIN PUBLIC CITIZEN WORKSPACE (2-COLUMN INTERACTIVE CHAT + PLAYBOOKS)
         ===================================================================== */}
      <main className="max-w-7xl mx-auto w-full px-4 py-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN (5 COLS): CONVERSATIONAL LEGAL CHATBOT (FREE TEXT + CLICKABLE) */}
        <section className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Scale className="w-4 h-4 text-amber-400" />
                Logical Legal Chatbot (Type Freely or Click)
              </h2>
              <p className="text-[11px] text-slate-400">
                Understands English, Hinglish (kabza, chalan, thana) & Old/New Law Codes
              </p>
            </div>
            <button
              onClick={() => {
                if (messages.length > 0 && lastQueryText) {
                  logUnansweredQuery(lastQueryText, activeMatch?.combinedConfidencePct || 0, 'Early Chat Reset');
                }
                setMessages([]);
                setSelectedAnswers({});
              }}
              className="text-xs text-slate-400 hover:text-white px-2.5 py-1 rounded bg-slate-800 border border-slate-700"
            >
              Reset Chat
            </button>
          </div>

          {/* Chat Thread */}
          <div className="flex-1 p-4 space-y-4 overflow-y-auto max-h-[540px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={\`flex flex-col \${msg.sender === 'user' ? 'items-end' : 'items-start'}\`}
              >
                <div
                  className={\`max-w-[92%] rounded-2xl px-4 py-3 text-xs leading-relaxed \${
                    msg.sender === 'user'
                      ? 'bg-amber-500 text-slate-950 font-medium'
                      : 'bg-slate-800/90 text-slate-100 border border-slate-700'
                  }\`}
                >
                  <div className="flex items-center justify-between gap-4 mb-1 opacity-75 text-[10px]">
                    <span>{msg.sender === 'user' ? 'You (Citizen Query)' : 'Deterministic Legal Engine'}</span>
                    <span>{msg.timestamp}</span>
                  </div>
                  <p>{msg.text}</p>

                  {msg.extractedNumbers &&
                    (msg.extractedNumbers.rupeeAmount || msg.extractedNumbers.daysElapsed) && (
                      <div className="mt-2 pt-2 border-t border-slate-700 flex flex-wrap gap-1.5">
                        {msg.extractedNumbers.rupeeAmount && (
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-semibold">
                            Detected Amount: ₹{msg.extractedNumbers.rupeeAmount.toLocaleString('en-IN')}
                          </span>
                        )}
                        {msg.extractedNumbers.daysElapsed !== null && (
                          <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-semibold">
                            Detected Timeline: {msg.extractedNumbers.daysElapsed} Days Elapsed
                          </span>
                        )}
                      </div>
                    )}

                  {msg.allMatches && msg.allMatches.length > 1 && (
                    <div className="mt-2.5 pt-2 border-t border-slate-700/80">
                      <span className="text-[10px] text-slate-400 block mb-1">
                        Other Closely Matched Statutory Provisions (Click to Switch):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.allMatches.map((m) => (
                          <button
                            key={m.section.id}
                            onClick={() => {
                              setActiveMatch(m);
                              setSelectedAnswers({});
                            }}
                            className={\`text-[10px] px-2 py-0.5 rounded border transition \${
                              activeMatch?.section.id === m.section.id
                                ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-semibold'
                                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                            }\`}
                          >
                            {m.section.sectionNumber.slice(0, 26)} ({m.combinedConfidencePct}%)
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Interactive Decision-Tree Ingredient Questions right inside Chat */}
            {currentSection.decisionTree.length > 0 && (
              <div className="bg-slate-950/90 border border-amber-500/30 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4" />
                    Statutory Ingredient Checklist (Click OR Reply Below)
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                    Ingredient Score: {computedIngredientScore}%
                  </span>
                </div>
                {currentSection.decisionTree.map((q) => (
                  <div key={q.id} className="space-y-1.5 border-t border-slate-800 pt-2">
                    <p className="text-xs font-medium text-slate-200">{q.question}</p>
                    <div className="flex flex-col gap-1.5">
                      {q.options.map((opt, oIdx) => {
                        const isPicked = selectedAnswers[q.id]?.label === opt.label;
                        return (
                          <button
                            key={oIdx}
                            onClick={() =>
                              setSelectedAnswers((prev) => ({
                                ...prev,
                                [q.id]: { scoreDelta: opt.scoreDelta, label: opt.label }
                              }))
                            }
                            className={\`text-left px-3 py-2 rounded-lg text-xs border transition \${
                              isPicked
                                ? 'bg-amber-500/20 border-amber-400 text-white font-semibold'
                                : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                            }\`}
                          >
                            <div className="flex items-center justify-between">
                              <span>{opt.label}</span>
                              <span
                                className={\`text-[10px] font-bold \${
                                  opt.scoreDelta >= 0 ? 'text-amber-300' : 'text-emerald-300'
                                }\`}
                              >
                                {opt.scoreDelta >= 0 ? \`+\${opt.scoreDelta}%\` : \`\${opt.scoreDelta}%\`}
                              </span>
                            </div>
                            {isPicked && (
                              <p className="text-[11px] text-amber-200/90 mt-1 font-normal">
                                → {opt.explanation} {opt.exemptionNote ? \`(\${opt.exemptionNote})\` : ''}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Free-Text Input Box + "Didn't Answer My Question" Trigger */}
          <div className="p-3 border-t border-slate-800 bg-slate-950 space-y-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleRunQuery(chatInput);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type your situation freely (e.g., Amazon cancelled 18500 order, police took bike key)..."
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                Ask Engine
              </button>
            </form>
            <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
              <span>Zero AI Hallucinations • Direct Bare Act Match</span>
              <button
                onClick={() => {
                  logUnansweredQuery(
                    lastQueryText,
                    activeMatch?.combinedConfidencePct || 0,
                    'User Marked Unresolved'
                  );
                  alert('Thank you. Your query has been logged for statutory corpus expansion.');
                }}
                className="text-rose-400 hover:underline flex items-center gap-1"
              >
                <AlertTriangle className="w-3 h-3" /> This didn&apos;t answer my question
              </button>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN (7 COLS): 3-PLAYBOOK LEGAL VERDICT, EXEMPTIONS & CITIZEN RIGHTS */}
        <section className="lg:col-span-7 flex flex-col gap-5">
          {/* Statutory Header Card with Civil vs Criminal Shield & Old-to-New Law Badge */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {currentSection.domain}
                </span>
                <span
                  className={\`px-2.5 py-1 rounded-full text-xs font-bold border \${
                    currentSection.isCriminal
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  }\`}
                >
                  {currentSection.isCriminal ? '⚖️ Criminal / Penal Statute' : '🛡️ Civil / Regulatory Dispute (No Police Arrest)'}
                </span>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-200 border border-slate-700">
                  {currentSection.cognizable} • {currentSection.bailable}
                </span>
              </div>
              <span className="text-xs font-mono text-slate-400">
                {currentSection.legacyReference}
              </span>
            </div>

            <div>
              <h2 className="text-lg font-bold text-white">{currentSection.title}</h2>
              <p className="text-xs font-semibold text-amber-400 mt-0.5">
                {currentSection.actName} — {currentSection.sectionNumber}
              </p>
            </div>

            {/* Legal Deadline Countdown Alert ("Am I Too Late?") */}
            <div className="bg-slate-950/90 border border-amber-500/30 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Clock className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-amber-300">
                    Statutory Limitation & Golden Hour Clock: {currentSection.limitationLabel}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Compounding / Settlement Status: {currentSection.compoundable}
                  </div>
                </div>
              </div>
              {liveRagAnalysis.tokenization.extractedNumbers.daysElapsed !== null && (
                <span
                  className={\`px-3 py-1 rounded-lg text-xs font-bold \${
                    liveRagAnalysis.tokenization.extractedNumbers.daysElapsed <= currentSection.limitationDays
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  }\`}
                >
                  {liveRagAnalysis.tokenization.extractedNumbers.daysElapsed <= currentSection.limitationDays
                    ? \`✅ Inside Window (\${currentSection.limitationDays - liveRagAnalysis.tokenization.extractedNumbers.daysElapsed} Days Left)\`
                    : \`⚠️ Window Expired (\${liveRagAnalysis.tokenization.extractedNumbers.daysElapsed}d > \${currentSection.limitationDays}d limit)\`}
                </span>
              )}
            </div>

            {/* 3-PLAYBOOK ROLE SWITCHER TABS */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <button
                onClick={() => setActivePlaybookTab('punishment')}
                className={\`py-2.5 px-3 rounded-xl text-xs font-bold border text-center transition \${
                  activePlaybookTab === 'punishment'
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                }\`}
              >
                ⚖️ 1. Punishment & Law Rule
              </button>
              <button
                onClick={() => setActivePlaybookTab('accused')}
                className={\`py-2.5 px-3 rounded-xl text-xs font-bold border text-center transition \${
                  activePlaybookTab === 'accused'
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                }\`}
              >
                🛡️ 2. Accused: Exemption & Low Sentence
              </button>
              <button
                onClick={() => setActivePlaybookTab('victim')}
                className={\`py-2.5 px-3 rounded-xl text-xs font-bold border text-center transition \${
                  activePlaybookTab === 'victim'
                    ? 'bg-indigo-500 text-white border-indigo-400 shadow'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                }\`}
              >
                🚨 3. Victim / Citizen Rights: Action Now
              </button>
            </div>

            {/* PLAYBOOK TAB CONTENT */}
            {activePlaybookTab === 'punishment' && (
              <div className="space-y-3 bg-slate-950/70 p-4 rounded-xl border border-slate-800">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                    Maximum Statutory Exposure / Remedy:
                  </span>
                  <p className="text-sm font-bold text-rose-300 mt-0.5">{currentSection.maxPunishment}</p>
                </div>
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                    Verbatim Statutory Provision Summary:
                  </span>
                  <p className="text-xs text-slate-200 leading-relaxed mt-1">
                    {currentSection.verbatimSummary}
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <span className="text-xs text-slate-400">Statutory & Evidentiary Ingredient Score: </span>
                    <strong className="text-sm text-amber-300">{computedIngredientScore}%</strong>
                  </div>
                  <div className="w-48 h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500"
                      style={{ width: \`\${computedIngredientScore}%\` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {activePlaybookTab === 'accused' && (
              <div className="space-y-2.5 bg-emerald-950/20 p-4 rounded-xl border border-emerald-500/30">
                <h3 className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                  How to Get Legally Exempted, Compounded, or Reduced Sentence:
                </h3>
                <ul className="space-y-2">
                  {currentSection.accusedExemptionPlaybook.map((item, i) => (
                    <li key={i} className="text-xs text-slate-200 flex items-start gap-2 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activePlaybookTab === 'victim' && (
              <div className="space-y-3 bg-indigo-950/20 p-4 rounded-xl border border-indigo-500/30">
                <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                  Immediate Golden-Hour Action Plan & Compensation Entitlements:
                </h3>
                <ul className="space-y-2">
                  {currentSection.victimActionPlaybook.map((item, i) => (
                    <li key={i} className="text-xs text-slate-200 flex items-start gap-2 leading-relaxed">
                      <ShieldAlert className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Thana & Court Document Checklist */}
                <div className="pt-3 border-t border-indigo-500/20">
                  <span className="text-xs font-bold text-amber-300 block mb-2">
                    📋 Thana & Court Document Checklist (Tick Papers Before Leaving Home):
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {currentSection.requiredDocuments.map((doc, idx) => (
                      <label
                        key={idx}
                        className="flex items-center gap-2 text-xs text-slate-200 bg-slate-900/90 p-2 rounded-lg border border-slate-800 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={!!checkedDocs[doc]}
                          onChange={(e) =>
                            setCheckedDocs((prev) => ({ ...prev, [doc]: e.target.checked }))
                          }
                          className="rounded border-slate-600"
                        />
                        <span>{doc}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Verified Official Helpline Box & Action Buttons (Complaint Letter + Pocket WhatsApp Card) */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800">
              <div className="flex items-center gap-2.5 bg-slate-950 px-3.5 py-2 rounded-xl border border-emerald-500/30">
                <PhoneCall className="w-4 h-4 text-emerald-400" />
                <div className="text-xs">
                  <span className="text-slate-400">{currentSection.officialHelpline.name}: </span>
                  <strong className="text-emerald-300 font-bold">{currentSection.officialHelpline.phone}</strong>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => setShowComplaintModal(true)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center gap-1.5 shadow"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Generate Printable Complaint / Notice
                </button>
                <button
                  onClick={() => {
                    const shareText = encodeURIComponent(
                      \`⚖️ *Indian Pocket Law Card*\\n*Law:* \${currentSection.actName} (\${currentSection.sectionNumber})\\n*Rule:* \${currentSection.title}\\n*Max Exposure:* \${currentSection.maxPunishment}\\n*Verified Helpline:* \${currentSection.officialHelpline.phone}\`
                    );
                    window.open(\`https://wa.me/?text=\${shareText}\`, '_blank');
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1.5"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Share Pocket Law Card (WhatsApp)
                </button>
              </div>
            </div>
          </div>

          {/* Bi-Directional Old Law to New 2026 Law Quick Translator Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2.5 flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
              Automatic Old Law (IPC / CrPC / IEA / ITA-1961) → New 2026 Law Cross-Mapper
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
              {LEGACY_TO_MODERN_MAP.map((item, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-rose-300 line-through font-mono text-[11px]">{item.legacyCode}</span>
                    <ChevronRight className="w-3 h-3 text-slate-500" />
                    <span className="text-emerald-300 font-bold font-mono text-[11px]">{item.modernCode}</span>
                  </div>
                  <p className="text-[11px] text-slate-300 font-medium mt-1">{item.topic}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{item.keyChange}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* =====================================================================
          SECRET INTERNAL OWNER VAULT (UNLOCKED ONLY WITH MASTER PIN admin2026)
         ===================================================================== */}
      {isVaultUnlocked && (
        <section className="max-w-7xl mx-auto w-full px-4 py-6">
          <div className="bg-slate-900 border-2 border-amber-500/50 rounded-2xl p-5 shadow-2xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <Unlock className="w-5 h-5 text-amber-400" />
                <div>
                  <h2 className="text-base font-bold text-white">
                    Private Internal Owner Vault (Hidden from Public Visitors)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Tenant Key: <code className="text-amber-300">{tenantKey}</code> • Unanswered Query Vault • Glass-Box AI/ML Math Lab • Two-Way Ledger • Bulk PDF Compiler
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {[
                  { id: 'unanswered', label: \`1. Unanswered & Drop-Off Log (\${unansweredLogs.length})\` },
                  { id: 'mathlab', label: '2. Glass-Box RAG & ML Math Lab' },
                  { id: 'ledger', label: \`3. Draft Case Inbox & Two-Way Ledger (\${caseLedger.length})\` },
                  { id: 'uploader', label: \`4. Master PDF Uploader (\${corpus.length} Sections)\` }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setVaultTab(t.id as typeof vaultTab)}
                    className={\`px-3 py-1.5 rounded-xl text-xs font-bold transition \${
                      vaultTab === t.id
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }\`}
                  >
                    {t.label}
                  </button>
                ))}
                <button
                  onClick={() => setIsVaultUnlocked(false)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-600/20 text-rose-300 border border-rose-500/30"
                >
                  Lock Vault
                </button>
              </div>
            </div>

            {/* VAULT TAB 1: PRIVATE UNANSWERED QUESTIONS & MISSING LAW LOG */}
            {vaultTab === 'unanswered' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-slate-300">
                    Every query scoring below 25% confidence or where a user clicked &quot;This didn&apos;t answer my question&quot; or reset early is silently captured here.
                  </p>
                  <button
                    onClick={handleExportUnansweredCsv}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export Unanswered List (CSV)
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-2 px-3">Unanswered User Query</th>
                        <th className="py-2 px-3">Reason Logged</th>
                        <th className="py-2 px-3">Match Score</th>
                        <th className="py-2 px-3">Count</th>
                        <th className="py-2 px-3">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {unansweredLogs.map((log) => (
                        <tr key={log.id} className="border-b border-slate-800/60 hover:bg-slate-800/40">
                          <td className="py-2.5 px-3 font-medium text-white">{log.query}</td>
                          <td className="py-2.5 px-3 text-amber-300">{log.reason}</td>
                          <td className="py-2.5 px-3 text-rose-400 font-mono">{log.topMatchScore}%</td>
                          <td className="py-2.5 px-3 font-bold">{log.count}x</td>
                          <td className="py-2.5 px-3">
                            <button
                              onClick={() => {
                                setNewLawTitle(log.query);
                                setNewLawKeywords(
                                  tokenizeAndExpand(log.query).cleanedTokens.join(', ')
                                );
                                setVaultTab('uploader');
                              }}
                              className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold"
                            >
                              + Teach Bot / Add Law Card
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* VAULT TAB 2: GLASS-BOX AI/ML/RAG MATH LAB (LEARN HOW THE ENGINE WORKS) */}
            {vaultTab === 'mathlab' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <h3 className="text-xs font-bold text-amber-300 mb-2">
                      Stage 1: Tokenizer, Stemmer & Hinglish Synonym Expansion
                    </h3>
                    <p className="text-[11px] text-slate-400 mb-1">Active Query: &quot;{lastQueryText}&quot;</p>
                    <div className="text-xs text-slate-200 space-y-1.5">
                      <div>
                        <span className="text-slate-400">Stemmed Tokens: </span>
                        <code className="text-emerald-300">
                          [{liveRagAnalysis.tokenization.stemmedTokens.join(', ')}]
                        </code>
                      </div>
                      <div>
                        <span className="text-slate-400">Hinglish/Slang Expansions: </span>
                        <code className="text-amber-300">
                          {liveRagAnalysis.tokenization.expandedSynonyms.length > 0
                            ? liveRagAnalysis.tokenization.expandedSynonyms.join(', ')
                            : 'None triggered'}
                        </code>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <h3 className="text-xs font-bold text-indigo-300 mb-2 flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5" />
                      Stage 2: Live BM25 Hyperparameter Sliders (k1 & b)
                    </h3>
                    <div className="space-y-2 text-xs">
                      <div>
                        <div className="flex justify-between">
                          <span>Term Saturation (k1):</span>
                          <strong className="text-amber-300">{bm25K1}</strong>
                        </div>
                        <input
                          type="range"
                          min="0.5"
                          max="3.0"
                          step="0.1"
                          value={bm25K1}
                          onChange={(e) => setBm25K1(Number(e.target.value))}
                          className="w-full"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between">
                          <span>Document Length Normalization (b):</span>
                          <strong className="text-amber-300">{bm25B}</strong>
                        </div>
                        <input
                          type="range"
                          min="0.1"
                          max="1.0"
                          step="0.05"
                          value={bm25B}
                          onChange={(e) => setBm25B(Number(e.target.value))}
                          className="w-full"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <h3 className="text-xs font-bold text-emerald-300 mb-2">
                      Stage 3: Supervised Naive Bayes Domain Classifier
                    </h3>
                    <div className="space-y-1.5 text-xs">
                      {liveRagAnalysis.naiveBayes.allScores.slice(0, 4).map((sc) => (
                        <div key={sc.domain} className="flex items-center justify-between">
                          <span className="text-slate-300 truncate pr-2">{sc.domain}</span>
                          <span className="font-mono font-bold text-emerald-300">{sc.probabilityPct}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Vector Score Comparison Table */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 overflow-x-auto">
                  <h4 className="text-xs font-bold text-white mb-2">
                    Stage 4: Live BM25 vs. TF-IDF Cosine Similarity Matrix Across Law Chunks
                  </h4>
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-2 px-3">Statutory Section</th>
                        <th className="py-2 px-3">BM25 Score</th>
                        <th className="py-2 px-3">Cosine Similarity</th>
                        <th className="py-2 px-3">Combined Confidence</th>
                        <th className="py-2 px-3">Matched Stemmed Terms & Weights</th>
                      </tr>
                    </thead>
                    <tbody>
                      {liveRagAnalysis.matches.slice(0, 6).map((m) => (
                        <tr key={m.section.id} className="border-b border-slate-800/60">
                          <td className="py-2 px-3 font-semibold text-white">{m.section.sectionNumber}</td>
                          <td className="py-2 px-3 font-mono text-amber-300">{m.bm25Score}</td>
                          <td className="py-2 px-3 font-mono text-indigo-300">{m.cosineScore}</td>
                          <td className="py-2 px-3 font-mono font-bold text-emerald-300">{m.combinedConfidencePct}%</td>
                          <td className="py-2 px-3 text-slate-300">
                            {m.matchedTerms.map((t) => \`\${t.term} (\${t.termWeight})\`).join(', ') || '0 overlap'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* VAULT TAB 3: HUMAN-IN-THE-LOOP DRAFT CASE INBOX & TWO-WAY LEDGER */}
            {vaultTab === 'ledger' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-slate-300">
                    Review AI/MCP or Triage-created <code className="text-amber-300">draft</code> cases, tweak quantities/rates with two-way math, and click <strong>Confirm to Case Ledger</strong>.
                  </div>
                  {!isGuestReadOnly && (
                    <button
                      onClick={() => setShowNewEntryModal(true)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" /> + Manual Case Entry (Two-Way Math)
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {caseLedger.map((rec) => (
                    <div
                      key={rec.id}
                      className={\`p-4 rounded-xl border space-y-3 \${
                        rec.status === 'draft'
                          ? 'bg-amber-950/20 border-amber-500/40'
                          : 'bg-slate-950 border-slate-800'
                      }\`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={\`px-2 py-0.5 rounded text-[10px] font-bold uppercase \${
                            rec.status === 'draft'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          }\`}
                        >
                          {rec.status === 'draft' ? '⏳ Editable Draft Inbox' : '✅ Confirmed Case Ledger'}
                        </span>
                        <span className="text-xs font-semibold text-slate-400">{rec.role_perspective}</span>
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">{rec.client_name}</h4>
                        <p className="text-xs text-amber-300">{rec.statutory_section}</p>
                      </div>

                      <div className="grid grid-cols-3 gap-2 bg-slate-900 p-2.5 rounded-lg text-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 block">Total Exposure</span>
                          <strong className="text-white">₹{rec.gross_liability.toLocaleString('en-IN')}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">Paid / Compounded</span>
                          <strong className="text-emerald-300">₹{rec.paid_upfront_compounding.toLocaleString('en-IN')}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">Balance Liability</span>
                          <strong className="text-rose-300">₹{rec.remaining_exposure.toLocaleString('en-IN')}</strong>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        {rec.status === 'draft' && !isGuestReadOnly && (
                          <button
                            onClick={() =>
                              setCaseLedger((prev) =>
                                prev.map((c) => (c.id === rec.id ? { ...c, status: 'confirmed' } : c))
                              )
                            }
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white"
                          >
                            Confirm to Ledger
                          </button>
                        )}
                        <button
                          onClick={() => setActivePrintableRecord(rec)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1"
                        >
                          <Printer className="w-3.5 h-3.5" /> Printable Case Memo
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* VAULT TAB 4: BULK BARE ACT PDF UPLOADER & SINGLE MASTER JSON COMPILER */}
            {vaultTab === 'uploader' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="bg-slate-950 p-4 rounded-xl border border-dashed border-amber-500/50 space-y-3">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Upload className="w-4 h-4 text-amber-400" />
                      Bulk Bare Act PDF Dropzone (Select All Your Law PDFs with Ctrl+A)
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Select all your downloaded Indian Law PDFs at once. The Regex Section Splitter tags each section with its exact Act Title, skips duplicates (like duplicate Limitation Act files), and updates the vector index live.
                    </p>
                    <input
                      type="file"
                      accept=".pdf"
                      multiple
                      onChange={handleBulkPdfUpload}
                      className="block w-full text-xs text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-amber-500 file:text-slate-950 hover:file:bg-amber-400 cursor-pointer"
                    />
                    {pdfUploadStatus && (
                      <div className="p-2.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-xs text-emerald-300 font-semibold">
                        {pdfUploadStatus}
                      </div>
                    )}
                    <button
                      onClick={handleExportMasterCorpusJson}
                      className="w-full py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Compile & Download Single Master Corpus (master-legal-corpus.json)
                    </button>
                  </div>

                  {/* Teach Bot / Add Missing Law Card Form */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2.5">
                    <h3 className="text-sm font-bold text-white">
                      + Teach Bot a New Statutory Section / Rule
                    </h3>
                    <input
                      type="text"
                      placeholder="Act Name (e.g., Digital Personal Data Protection Act, 2023)"
                      value={newLawActName}
                      onChange={(e) => setNewLawActName(e.target.value)}
                      className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                    <input
                      type="text"
                      placeholder="Section Number (e.g., Section 8 & Schedule Penalty)"
                      value={newLawSectionNum}
                      onChange={(e) => setNewLawSectionNum(e.target.value)}
                      className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                    <input
                      type="text"
                      placeholder="Scenario Title (e.g., Data Breach or Unauthorized Personal Data Sharing)"
                      value={newLawTitle}
                      onChange={(e) => setNewLawTitle(e.target.value)}
                      className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                    <textarea
                      rows={2}
                      placeholder="Verbatim rule summary, punishment & exemption rules..."
                      value={newLawSummary}
                      onChange={(e) => setNewLawSummary(e.target.value)}
                      className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                    <input
                      type="text"
                      placeholder="Keywords (comma separated: data leak, privacy, dpdp, breach)"
                      value={newLawKeywords}
                      onChange={(e) => setNewLawKeywords(e.target.value)}
                      className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                    <button
                      onClick={() => {
                        if (!newLawTitle.trim()) return;
                        const customSec: LawSection = {
                          id: \`custom-\${Date.now()}\`,
                          actName: newLawActName || 'Custom Indian Statutory Provision',
                          sectionNumber: newLawSectionNum || 'Section 1',
                          legacyReference: 'Owner Added Rule',
                          title: newLawTitle,
                          domain: 'Cyber, Bank & Cheque',
                          isCriminal: false,
                          cognizable: 'Civil / N/A',
                          bailable: 'Bailable',
                          compoundable: 'Statutory Compounding Available',
                          maxPunishment: newLawSummary || 'Statutory Penalty & Remedy',
                          maxFineNumeric: 10000,
                          limitationDays: 90,
                          limitationLabel: '90-Day Statutory Window',
                          verbatimSummary: newLawSummary || newLawTitle,
                          accusedExemptionPlaybook: ['Demonstrate due diligence and statutory compliance.'],
                          victimActionPlaybook: ['Lodge formal grievance and preserve BSA Sec 63(4) electronic proof.'],
                          requiredDocuments: ['Written complaint', 'BSA Sec 63(4) Certificate'],
                          officialHelpline: { name: 'NALSA Free Legal Aid', phone: '15100', portal: 'https://nalsa.gov.in' },
                          keywords: newLawKeywords.split(',').map((k) => k.trim().toLowerCase()).filter(Boolean),
                          decisionTree: []
                        };
                        setCorpus((prev) => [customSec, ...prev]);
                        setNewLawActName('');
                        setNewLawSectionNum('');
                        setNewLawTitle('');
                        setNewLawSummary('');
                        setNewLawKeywords('');
                        alert('Added new section to live RAG index!');
                      }}
                      className="w-full py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950"
                    >
                      Index New Law Card Immediately
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* =====================================================================
          MODAL 1: PRINTABLE CITIZEN COMPLAINT / LEGAL NOTICE GENERATOR
         ===================================================================== */}
      {showComplaintModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">
                Ready-to-Print Statutory Complaint / Notice Generator
              </h3>
              <button
                onClick={() => setShowComplaintModal(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Close ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Your Full Name</label>
                <input
                  type="text"
                  value={citizenName}
                  onChange={(e) => setCitizenName(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">City / Jurisdiction</label>
                <input
                  type="text"
                  value={citizenCity}
                  onChange={(e) => setCitizenCity(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Disputed Amount / Loss (₹)</label>
                <input
                  type="number"
                  value={claimAmountInput}
                  onChange={(e) => setClaimAmountInput(Number(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>
            </div>

            <div className="bg-white text-slate-900 p-5 rounded-xl text-xs space-y-3 font-serif leading-relaxed">
              <div className="text-center font-bold border-b pb-2">
                FORMAL STATUTORY COMPLAINT / DEMAND REPRESENTATION
              </div>
              <p>
                <strong>Date:</strong> {incidentDate} | <strong>Place:</strong> {citizenCity}
              </p>
              <p>
                <strong>From:</strong> {citizenName}, Resident of {citizenCity}
              </p>
              <p>
                <strong>Subject:</strong> Formal representation under{' '}
                <strong>{currentSection.sectionNumber}</strong> of{' '}
                <strong>{currentSection.actName}</strong> ({currentSection.title}) involving ₹
                {claimAmountInput.toLocaleString('en-IN')}.
              </p>
              <p>
                <strong>Statement of Facts:</strong> {lastQueryText}
              </p>
              <p>
                <strong>Statutory Prayer:</strong> Take immediate cognizance / process statutory relief in accordance with {currentSection.sectionNumber} within the statutory window ({currentSection.limitationLabel}). Note: If filed electronically as an e-FIR under Section 173 BNSS, the undersigned undertakes to physically sign within 3 days.
              </p>
              <p className="pt-4">
                <strong>Signature of Applicant:</strong> ___________________________ ({citizenName})
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print / Save as PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: BSA SECTION 63(4) PART A & PART B ELECTRONIC PROOF CERTIFICATE
         ===================================================================== */}
      {showBsa63Modal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">
                  Bharatiya Sakshya Adhiniyam (BSA), 2023 — Section 63(4)(c) Certificate
                </h3>
                <p className="text-xs text-amber-300">
                  Replaces old Section 65B Evidence Act • Mandatory for WhatsApp, CCTV, Dashcam & Email Proof
                </p>
              </div>
              <button
                onClick={() => setShowBsa63Modal(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Close ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Device Specification (Part A)</label>
                <input
                  type="text"
                  value={deviceModel}
                  onChange={(e) => setDeviceModel(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">SHA-256 Cryptographic Hash Value (Part B)</label>
                <input
                  type="text"
                  value={hashValueInput}
                  onChange={(e) => setHashValueInput(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white font-mono"
                />
              </div>
            </div>

            <div className="bg-white text-slate-900 p-5 rounded-xl text-xs space-y-3 font-serif leading-relaxed">
              <div className="text-center font-bold border-b pb-2">
                THE SCHEDULE — CERTIFICATE UNDER SECTION 63(4)(c) OF THE BHARATIYA SAKSHYA ADHINIYAM, 2023
              </div>
              <p>
                <strong>PART A (To be filled by the Party / Custodian in lawful control of the device):</strong>
                <br />I, <strong>{citizenName}</strong>, affirm that the electronic record (WhatsApp printout / CCTV / Dashcam video / Bank statement) was produced by the device (<strong>{deviceModel}</strong>) kept in lawful control and regular ordinary-course operation without tampering.
              </p>
              <p>
                <strong>PART B (To be filled by the Expert / Hash Verifier):</strong>
                <br />Verified integrity of the electronic record using cryptographic algorithm <strong>SHA-256</strong>.
                <br /><strong>Recorded Hash Value:</strong> <code className="text-[10px]">{hashValueInput}</code>
              </p>
              <p className="pt-3">
                <strong>Part A Deponent Signature:</strong> ___________________ | <strong>Part B Verifier Signature:</strong> ___________________
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print BSA Sec 63(4) Certificate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 3: 10-SECOND FREE GOVT LAWYER CHECKER (SECTION 12 LSAA 1987)
         ===================================================================== */}
      {showLegalAidModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">
                10-Second Free Government Lawyer Eligibility Gate (Section 12 LSAA)
              </h3>
              <button
                onClick={() => setShowLegalAidModal(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Close ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-300 block mb-1 font-semibold">
                  1. Select Citizen Category under Section 12 of the Legal Services Authorities Act, 1987:
                </label>
                <select
                  value={legalAidCategory}
                  onChange={(e) => setLegalAidCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                >
                  <option value="woman_or_child">Woman or Child below 18 years (Sec 12(c) — Any Income)</option>
                  <option value="sc_st">Member of Scheduled Caste (SC) or Scheduled Tribe (ST) (Sec 12(a))</option>
                  <option value="pwd">Person with Disability or Mental Illness (Sec 12(d))</option>
                  <option value="custody">Person in Custody / Undertrial Prisoner (Sec 12(g))</option>
                  <option value="workman">Industrial Workman / Disaster or Trafficking Victim (Sec 12(b)/(e)/(f))</option>
                  <option value="general_male">General Category Adult Male (Subject to State Income Ceiling — Sec 12(h))</option>
                </select>
              </div>

              {legalAidCategory === 'general_male' && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="text-slate-400 block mb-1">Your Annual Income (₹)</label>
                    <input
                      type="number"
                      value={annualIncomeInput}
                      onChange={(e) => setAnnualIncomeInput(Number(e.target.value) || 0)}
                      className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Forum / State Income Limit</label>
                    <select
                      value={selectedStateCeiling}
                      onChange={(e) => setSelectedStateCeiling(Number(e.target.value))}
                      className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-700 text-white"
                    >
                      <option value={500000}>Supreme Court of India (₹5,00,000 limit)</option>
                      <option value={300000}>Telangana, Karnataka HC, TN, Maharashtra, Delhi HC (₹3,00,000)</option>
                      <option value={200000}>Uttar Pradesh (₹2,00,000)</option>
                      <option value={150000}>Bihar / Delhi District Courts (₹1,50,000)</option>
                      <option value={100000}>District Level Standard (₹1,00,000)</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 space-y-1.5">
                {legalAidCategory !== 'general_male' || annualIncomeInput <= selectedStateCeiling ? (
                  <>
                    <div className="text-sm font-bold text-emerald-300">
                      ✅ 100% Eligible for a Free Government Court Lawyer & ₹0 Court Fees!
                    </div>
                    <p className="text-slate-200 leading-relaxed">
                      Under Section 12 of the Legal Services Authorities Act, 1987, the District Legal Services Authority (DLSA) / Legal Aid Defense Counsel System (LADCS) covers 100% of advocate fees, court fees, and typing costs. Call <strong>15100</strong> or Tele-Law at <strong>1800-11-9696</strong>.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="text-sm font-bold text-amber-300">
                      ⚠️ Above State Income Ceiling for General Category (Sec 12(h))
                    </div>
                    <p className="text-slate-200">
                      You can still use <strong>National Lok Adalats</strong> (₹0 court fee) or file in <strong>Consumer Court up to ₹5 Lakh for ₹0 fee</strong> without a lawyer.
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 4: TWO-WAY DYNAMIC MANUAL CASE ENTRY (+ ENTRY IN OWNER VAULT)
         ===================================================================== */}
      {showNewEntryModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">
                + New Legal Case & Two-Way Penalty / Settlement Entry
              </h3>
              <button
                onClick={() => setShowNewEntryModal(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Close ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Client / Case Title</label>
                <input
                  type="text"
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  placeholder="e.g., Suresh vs. Apex Logistics"
                  className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Statutory Section</label>
                <input
                  type="text"
                  value={newStatutorySection}
                  onChange={(e) => setNewStatutorySection(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-700 text-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300">
                  Dynamic Line Items (Typing Rate Auto-Computes Total, Typing Total Auto-Computes Rate)
                </span>
                <button
                  onClick={() =>
                    setNewLineItems((prev) => [
                      ...prev,
                      { item_name: 'Additional Statutory Charge', unit_type: 'Statutory Penalty', qty: 1, rate: 5000, total_amount: 5000 }
                    ])
                  }
                  className="px-2.5 py-1 rounded bg-slate-800 text-amber-300 text-xs font-semibold"
                >
                  + Add Another Item
                </button>
              </div>

              {newLineItems.map((it, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-xs">
                  <input
                    type="text"
                    value={it.item_name}
                    onChange={(e) => updateLineItemTwoWay(idx, 'item_name', e.target.value)}
                    className="col-span-4 px-2 py-1.5 rounded bg-slate-900 border border-slate-700 text-white"
                  />
                  <select
                    value={it.unit_type}
                    onChange={(e) => updateLineItemTwoWay(idx, 'unit_type', e.target.value)}
                    className="col-span-3 px-2 py-1.5 rounded bg-slate-900 border border-slate-700 text-white"
                  >
                    <option value="Statutory Penalty">Statutory Penalty</option>
                    <option value="Months Delayed">Months Delayed</option>
                    <option value="Bounced Cheque">Bounced Cheque</option>
                    <option value="Disputed Sq.Ft">Disputed Sq.Ft</option>
                    <option value="Tax Assessment">Tax Assessment</option>
                  </select>
                  <input
                    type="number"
                    value={it.qty}
                    onChange={(e) => updateLineItemTwoWay(idx, 'qty', e.target.value)}
                    className="col-span-1 px-2 py-1.5 rounded bg-slate-900 border border-slate-700 text-white"
                    title="Qty"
                  />
                  <input
                    type="number"
                    value={it.rate}
                    onChange={(e) => updateLineItemTwoWay(idx, 'rate', e.target.value)}
                    className="col-span-2 px-2 py-1.5 rounded bg-slate-900 border border-slate-700 text-amber-300"
                    title="Rate per Unit"
                  />
                  <input
                    type="number"
                    value={it.total_amount}
                    onChange={(e) => updateLineItemTwoWay(idx, 'total_amount', e.target.value)}
                    className="col-span-2 px-2 py-1.5 rounded bg-slate-900 border border-slate-700 text-emerald-300 font-bold"
                    title="Total Amount"
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="text-xs">
                <label className="text-slate-400 mr-2">Paid Upfront / Compounded (₹):</label>
                <input
                  type="number"
                  value={newUpfrontPaid}
                  onChange={(e) => setNewUpfrontPaid(Number(e.target.value) || 0)}
                  className="px-3 py-1 rounded bg-slate-950 border border-slate-700 text-white w-36"
                />
              </div>
              <button
                onClick={() => {
                  const gross = Number(
                    newLineItems.reduce((s, i) => s + i.total_amount, 0).toFixed(2)
                  );
                  const upfront = Math.min(gross, Math.max(0, newUpfrontPaid));
                  const rec: LegalCaseRecord = {
                    id: \`case-\${Date.now()}\`,
                    tenant_key: tenantKey,
                    client_name: newClientName || 'Citizen Draft Case',
                    case_domain: newCaseDomain,
                    statutory_section: newStatutorySection,
                    status: 'draft',
                    role_perspective: newRolePerspective,
                    conviction_or_win_score: computedIngredientScore,
                    items: newLineItems,
                    gross_liability: gross,
                    paid_upfront_compounding: upfront,
                    remaining_exposure: Number((gross - upfront).toFixed(2)),
                    created_at: new Date().toISOString(),
                    notes: 'Created via Two-Way Dynamic Form'
                  };
                  setCaseLedger((prev) => [rec, ...prev]);
                  setShowNewEntryModal(false);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-slate-950"
              >
                Save to Draft Inbox
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 5: PRINTABLE CASE MEMO PDF MODAL
         ===================================================================== */}
      {activePrintableRecord && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-base">STATUTORY CASE MEMO & EXPOSURE SHEET</h3>
              <button
                onClick={() => setActivePrintableRecord(null)}
                className="text-xs text-slate-500"
              >
                Close ✕
              </button>
            </div>
            <div className="text-xs space-y-1">
              <p><strong>Case Name:</strong> {activePrintableRecord.client_name}</p>
              <p><strong>Statute:</strong> {activePrintableRecord.statutory_section}</p>
              <p><strong>Status:</strong> {activePrintableRecord.status.toUpperCase()}</p>
            </div>
            <table className="w-full text-xs border-collapse border">
              <thead>
                <tr className="bg-slate-100 border-b">
                  <th className="p-2 text-left">Item</th>
                  <th className="p-2 text-right">Qty</th>
                  <th className="p-2 text-right">Rate (₹)</th>
                  <th className="p-2 text-right">Total (₹)</th>
                </tr>
              </thead>
              <tbody>
                {activePrintableRecord.items.map((it, i) => (
                  <tr key={i} className="border-b">
                    <td className="p-2">{it.item_name}</td>
                    <td className="p-2 text-right">{it.qty}</td>
                    <td className="p-2 text-right">₹{it.rate.toLocaleString('en-IN')}</td>
                    <td className="p-2 text-right font-bold">₹{it.total_amount.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="text-xs space-y-1 text-right">
              <p>Gross Statutory Exposure: <strong>₹{activePrintableRecord.gross_liability.toLocaleString('en-IN')}</strong></p>
              <p>Paid / Compounded Upfront: <strong>₹{activePrintableRecord.paid_upfront_compounding.toLocaleString('en-IN')}</strong></p>
              <p className="text-sm font-bold">Remaining Exposure: ₹{activePrintableRecord.remaining_exposure.toLocaleString('en-IN')}</p>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold"
              >
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 6: MASTER PIN PROMPT FOR PRIVATE OWNER VAULT (PIN: admin2026)
         ===================================================================== */}
      {showPinPrompt && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-5 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-400" />
              Unlock Private Internal Owner Vault
            </h3>
            <p className="text-xs text-slate-400">
              Enter your Master Passcode to access the Unanswered Queries Vault, Glass-Box Math Lab, and Bare Act PDF Uploader.
            </p>
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter Master PIN..."
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
            />
            {pinError && <p className="text-xs text-rose-400">{pinError}</p>}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowPinPrompt(false);
                  setPinError('');
                }}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-400"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (pinInput === 'admin2026') {
                    setIsVaultUnlocked(true);
                    setShowPinPrompt(false);
                    setPinInput('');
                    setPinError('');
                  } else {
                    setPinError('Invalid Master PIN.');
                  }
                }}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-slate-950"
              >
                Unlock Vault
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          FOOTER: BAR COUNCIL OF INDIA (ADVOCATES ACT 1961) SAFETY SHIELD + VAULT LOCK
         ===================================================================== */}
      <footer className="border-t border-slate-800 bg-slate-900/80 py-4 px-4 mt-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400">
          <p>
            <strong>Statutory Compliance Notice (Advocates Act, 1961):</strong> This platform operates strictly as a 100% deterministic Indian statutory literacy and mathematical calculation tool aligned with Article 39A equal-access-to-justice principles. It does not solicit legal fees or establish an advocate-client relationship. For free courtroom representation, contact <strong>NALSA/DLSA at 15100</strong>.
          </p>
          <button
            onClick={() => (isVaultUnlocked ? setIsVaultUnlocked(false) : setShowPinPrompt(true))}
            className="text-slate-500 hover:text-amber-300 flex items-center gap-1 shrink-0"
            title="Internal Owner Vault"
          >
            <Lock className="w-3 h-3" /> {isVaultUnlocked ? 'Owner Vault Active' : 'Internal Vault'}
          </button>
        </div>
      </footer>
    </div>
  );
}
`
};

console.log('Generating NyayaLogic Deterministic Indian Legal Chatbot files...');

for (const [relativePath, content] of Object.entries(files)) {
  const fullPath = path.join(process.cwd(), relativePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log('✔ Created:', relativePath);
}

console.log('\\n✅ All files generated! Run "npm run dev" to launch http://localhost:3000');