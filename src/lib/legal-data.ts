export interface DecisionQuestion {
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
