export interface IngredientCheckbox {
  id: string;
  label: string;
  weightDelta: number;
  defaultChecked?: boolean;
}

export interface ProvisionCard {
  actHeader: string;
  badge: 'Binding' | 'Shield' | 'Remedy' | 'Protective';
  sectionTitle: string;
  bodyText: string;
}

export interface SubHighlightCard {
  iconType: 'key' | 'home' | 'shield' | 'alert' | 'file' | 'clock';
  title: string;
  description: string;
}

export interface LawSection {
  id: string;
  chipLabel: string;
  chipIcon: string;
  sampleQuery: string;
  activeJurisdictionLabel: string;
  actName: string;
  sectionNumber: string;
  legacyReference: string;
  title: string;
  shieldBadgeLabel: string;
  domain:
    | 'Police, Arrest & Bail Rights'
    | 'Road Accident & Traffic'
    | 'Property, Rent & RERA'
    | 'Tax & GST Offenses'
    | 'Cyber, Bank & Cheque'
    | 'Consumer & E-Commerce'
    | 'Women, Senior Citizen & Labour';
  isCriminal: boolean;
  cognizable: 'Cognizable' | 'Non-Cognizable' | 'Civil / N/A';
  bailable: 'Bailable' | 'Non-Bailable' | 'Civil / N/A';
  compoundable: string;
  maxPunishment: string;
  maxFineNumeric: number;
  limitationDays: number;
  limitationLabel: string;
  primaryStatutoryRule: string;
  subHighlights: [SubHighlightCard, SubHighlightCard];
  specialProtectionBanner: string;
  remedyFooterText: string;
  accusedExemptionPlaybook: string[];
  victimActionPlaybook: string[];
  requiredDocuments: string[];
  officialHelpline: { name: string; phone: string; portal: string };
  keywords: string[];
  ingredients: IngredientCheckbox[];
  provisions: ProvisionCard[];
}

export interface LegacyMapping {
  legacyCode: string;
  modernCode: string;
  topic: string;
  keyChange: string;
}

export const LEGACY_TO_MODERN_MAP: LegacyMapping[] = [
  {
    legacyCode: 'CrPC 41 & CrPC 41A Notice',
    modernCode: 'BNSS Section 35',
    topic: 'Mandatory Notice of Appearance & Senior Citizen Shield',
    keyChange: 'Mandates Notice before arrest for <7 yr offenses; Sec 35(7) requires DSP permission before arresting anyone 60+ or infirm in <3 yr cases.'
  },
  {
    legacyCode: 'IPC 279 / 337 / 338 / 304A',
    modernCode: 'BNS Sections 281, 125 & 106',
    topic: 'Rash Driving, Grievous Hurt & Hit-and-Run',
    keyChange: 'BNS 281 covers rash driving; BNS 125 covers hurt/grievous hurt; BNS 106(1)/(2) covers death by negligence and fleeing scene.'
  },
  {
    legacyCode: 'CrPC 154 FIR',
    modernCode: 'BNSS Section 173',
    topic: 'Zero FIR & 3-Day e-FIR Physical Signature Rule',
    keyChange: 'Codifies Zero FIR at any police station and e-FIR (informant must physically sign within 3 days to validate).'
  },
  {
    legacyCode: 'CrPC 436 & CrPC 436A',
    modernCode: 'BNSS Sections 478 & 479',
    topic: '7-Day Indigent Bail & 1/3rd First-Time Offender Bail',
    keyChange: 'Sec 478 grants personal bond after 7 days; Sec 479 releases first-time offenders at 1/3rd sentence (barred if multiple FIRs).'
  },
  {
    legacyCode: 'Evidence Act Section 65B',
    modernCode: 'BSA Section 63(4) & Schedule',
    topic: 'WhatsApp, CCTV & Electronic Proof Certificate',
    keyChange: 'Splits certificate into Part A (Device Custodian) and Part B (Expert + SHA-256 Cryptographic Hash Value).'
  },
  {
    legacyCode: 'IPC 420',
    modernCode: 'BNS Section 318(4)',
    topic: 'Cheating & Dishonestly Inducing Delivery of Property',
    keyChange: 'Replaces IPC 420; punishable up to 7 years imprisonment and fine.'
  },
  {
    legacyCode: 'IPC 441 / 447 / 448',
    modernCode: 'BNS Section 329',
    topic: 'Criminal & House Trespass (Land/House Kabza)',
    keyChange: 'Consolidates criminal and house trespass; pairs with Specific Relief Act Section 6 (6-month recovery suit).'
  },
  {
    legacyCode: 'Income Tax Act 1961 Sec 270A & 270AA',
    modernCode: 'Income-tax Act 2025 Sections 439 & 440',
    topic: '50% / 200% Tax Penalty & 30-Day Immunity',
    keyChange: 'Sec 439 sets 50% under-reporting and 200% misreporting penalty; Sec 440 grants 100% immunity if paid within 30 days.'
  }
];

export const HINGLISH_SYNONYM_MAP: Record<string, string[]> = {
  'kabza': ['trespass', 'dispossession', 'illegal occupation', '329', 'specific relief', 'section 6', 'property'],
  'zameen': ['property', 'land', 'plot', 'trespass', '329', 'specific relief'],
  'hafta': ['bribe', 'extortion', 'police harassment', 'keys', '130'],
  'thana': ['police station', 'fir', '173', 'arrest', '35', 'efir'],
  'chalan': ['challan', 'traffic', 'motor vehicle', '130', '206', 'keys', 'snatch'],
  'mama': ['traffic police', 'officer', 'keys', '130', '206'],
  'bina warrant': ['warrantless', 'enter home', 'dwelling', '44', '185', '35'],
  'jamaanat': ['bail', 'anticipatory bail', '478', '479', '482'],
  'vakil': ['lawyer', 'free legal aid', 'nalsa', '15100', 'section 12'],
  '420': ['318', 'cheating', 'fraud', 'scam'],
  '41a': ['section 35', 'notice of appearance', 'arrest'],
  '65b': ['section 63', 'bsa', 'electronic evidence', 'whatsapp', 'cctv'],
  '154': ['section 173', 'zero fir', 'efir'],
  '270a': ['section 439', 'section 440', 'tax penalty', 'under reporting'],
  'ran away': ['fled', 'hit and run', '106', '187'],
  'broke leg': ['grievous hurt', 'fracture', '125', '281'],
  'snatch': ['keys', 'bike', 'traffic', '130', '206', '126'],
  'amazon': ['ecommerce', 'consumer', 'cancelled', 'refund', '1915'],
  'flipkart': ['ecommerce', 'consumer', 'cancelled', 'refund', '1915'],
  'upi': ['cyber', '1930', '66d', 'bank', 'stolen', 'rbi'],
  'builder': ['rera', 'section 18', 'delayed', 'possession', 'mclr'],
  'pg': ['paying guest', 'hostel', 'licensee', 'contract act', 'deposit'],
  'gift deed': ['section 23', 'senior citizen', 'parents', 'maintenance tribunal']
};

export const INITIAL_LAW_CORPUS: LawSection[] = [
  {
    id: 'mv-130-keys-police',
    chipLabel: 'Snatching bike keys',
    chipIcon: 'key',
    sampleQuery: 'Can traffic police snatch my bike keys or enter my home without a warrant?',
    activeJurisdictionLabel: 'Motor Vehicles Act (1988), BNSS & BNS (2023 Enforcement)',
    actName: 'Motor Vehicles Act, 1988 & BNSS / BNS 2023',
    sectionNumber: 'MV Act Sec 130 & 206 + BNSS Sec 35 & 44 + BNS Sec 126',
    legacyReference: 'Formerly CrPC Sec 41A, 46 & 100 + IPC Sec 341',
    title: 'Police Cannot Arbitrarily Seize Keys or Enter Dwelling',
    shieldBadgeLabel: 'Strict Statutory Shield',
    domain: 'Police, Arrest & Bail Rights',
    isCriminal: false,
    cognizable: 'Civil / N/A',
    bailable: 'Bailable',
    compoundable: 'Departmental vigilance complaint & Magistrate application under BNSS Sec 175(3)',
    maxPunishment: 'Mandatory BNSS Sec 35 Notice for <7 yr offenses; 1 Month Jail / Fine on Wrongful Restraint (BNS Sec 126)',
    maxFineNumeric: 5000,
    limitationDays: 3,
    limitationLabel: '3 Days to physically sign an online e-FIR (BNSS Sec 173) | 24 Hours max detention (BNSS Sec 58)',
    primaryStatutoryRule:
      'Traffic police hold zero legal mandate under the Motor Vehicles Act to physically snatch keys from the ignition, deflate tires, or impede movement without issuing an immediate seizure receipt. Warrantless entry into a residence is strictly restricted to hot pursuit of heinous cognizable offenses with written justification.',
    subHighlights: [
      {
        iconType: 'key',
        title: 'Vehicle Key Snatching',
        description:
          'Classified as Wrongful Restraint (BNS Sec 126). Officers can only demand digital/physical verification of RC & DL via DigiLocker (IT Act Rule 9A).'
      },
      {
        iconType: 'home',
        title: 'Dwelling Search Safeguard',
        description:
          'Under BNSS Sec 44 & 185, entry requires a Magistrate Search Warrant, or recorded written reasons with two independent local witnesses.'
      }
    ],
    specialProtectionBanner:
      'Special Protection: Women cannot be arrested after sunset & before sunrise (BNSS Sec 43(5)). Seniors (60+) require DSP permission for <3 yr offenses (BNSS Sec 35(7)).',
    remedyFooterText:
      'Remedy: Report harassment directly to Traffic SP / Vigilance or file complaint under BNSS Sec 175(3).',
    accusedExemptionPlaybook: [
      'Mandatory Notice of Appearance (BNSS Section 35(3)): For any offense punishable up to 7 years, police CANNOT arrest you immediately—they must serve a Notice of Appearance (formerly CrPC 41A). Compliance bars arrest.',
      'Senior Citizen & Infirm Arrest Shield (BNSS Section 35(7)): If you are 60+ years old or infirm and the alleged offense carries less than 3 years jail, arrest is prohibited without prior written DSP permission.',
      '7-Day Indigent Free Bond (BNSS Section 478) & 1/3rd Undertrial Bail (BNSS Section 479): Indigent accused get personal bond release after 7 days; first-time offenders get bail at 1/3rd of maximum sentence (unless facing multiple FIRs).'
    ],
    victimActionPlaybook: [
      'Show DigiLocker / mParivahan (MV Act Section 130): Electronic DL and RC on DigiLocker or mParivahan are 100% legally equivalent to physical cards. Demand a Form 54 seizure acknowledgment if documents are impounded (Sec 206).',
      'If Police Hit You or Refuse FIR: Demand a Government Doctor Medical Examination under BNSS Sec 53, file a Zero FIR at any police station (BNSS Sec 173), and complain to NHRC/SHRC (14433).',
      'Women & Senior Citizen Home Statement Right (BNSS Section 179): Police cannot force a woman, child under 15, senior citizen (60+), or disabled person to visit the police station as a witness—statements must be recorded at their home.'
    ],
    requiredDocuments: [
      'DigiLocker / mParivahan digital Driving License, RC, Insurance & PUC',
      'Phone / Dashcam video + BSA Section 63(4) Part A & Part B Certificate',
      'Copy of BNSS Section 35 Notice or Form 54 Seizure Memorandum'
    ],
    officialHelpline: { name: 'NHRC & NALSA Free Legal Aid', phone: '14433 | 15100', portal: 'https://nhrc.nic.in' },
    keywords: ['police', 'keys', 'snatch', 'bike', 'traffic', 'home', 'enter', 'warrant', 'dwel', 'arrest', 'digilocker', '130', '206', '35', '44', '126', '43(5)', 'bina warrant', 'mama', 'chalan'],
    ingredients: [
      { id: 'ing-1', label: 'Traffic officer took key / refused DigiLocker', weightDelta: 30, defaultChecked: true },
      { id: 'ing-2', label: 'Warrantless home entry threatened', weightDelta: 25, defaultChecked: true },
      { id: 'ing-3', label: 'Subject is Woman / Senior Citizen (60+)', weightDelta: 20, defaultChecked: false }
    ],
    provisions: [
      {
        actHeader: 'MOTOR VEHICLES ACT, 1988',
        badge: 'Binding',
        sectionTitle: 'Section 130 & 206 — Seizure Protocol',
        bodyText:
          'Police in uniform may demand production of driving licence and registration certificate. Officers cannot seize any document without furnishing an official acknowledgement and seizure memorandum (Form 54).'
      },
      {
        actHeader: 'BNSS 2023 (REPLACES CRPC 41A)',
        badge: 'Shield',
        sectionTitle: 'Section 35 & 44 — Arrest Restrictions',
        bodyText:
          'Mandatory Notice of Appearance prior to arrest for offenses carrying under 7 years imprisonment. No arrest can be executed arbitrarily without recorded reasons and DSP-level prior permission for seniors (BNSS 35(7)).'
      },
      {
        actHeader: 'BHARATIYA NYAYA SANHITA (BNS)',
        badge: 'Remedy',
        sectionTitle: 'Section 126 — Wrongful Restraint',
        bodyText:
          'Whoever voluntarily obstructs any person to prevent proceeding in any direction they have a right to proceed constitutes wrongful restraint, punishable with simple imprisonment up to one month or fine.'
      },
      {
        actHeader: 'CITIZEN VULNERABILITY SHIELD',
        badge: 'Protective',
        sectionTitle: 'BNSS Sec 43(5) — Women Arrest Shield',
        bodyText:
          'Save in exceptional circumstances, no woman shall be arrested after sunset and before sunrise, and even then, only by a woman police officer after prior permission from the Judicial Magistrate First Class.'
      }
    ]
  },
  {
    id: 'bnss-173-efir-refusal',
    chipLabel: 'Delayed e-FIR Refusal',
    chipIcon: 'file',
    sampleQuery: 'Police station refused to register my FIR or I filed an online e-FIR — what is the 3-day rule?',
    activeJurisdictionLabel: 'Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023 — Chapter XIII',
    actName: 'Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023',
    sectionNumber: 'BNSS Sec 173, 175(3) & 187',
    legacyReference: 'Formerly CrPC Section 154, 156(3) & 167',
    title: 'Mandatory Zero FIR Registration & 3-Day e-FIR Signature Clock',
    shieldBadgeLabel: 'Mandatory Police Duty',
    domain: 'Police, Arrest & Bail Rights',
    isCriminal: true,
    cognizable: 'Cognizable',
    bailable: 'Bailable',
    compoundable: 'Refusal to record cognizable FIR is punishable for public servant under BNS Sec 199',
    maxPunishment: 'Up to 2 Years Jail for Officer Refusing Mandatory FIR (BNS Sec 199) | 60/90-Day Default Bail (BNSS Sec 187)',
    maxFineNumeric: 10000,
    limitationDays: 3,
    limitationLabel: 'CRITICAL: 3 Days to physically sign an online e-FIR (BNSS Sec 173(1)(ii)) or it lapses automatically!',
    primaryStatutoryRule:
      'Under Section 173(1) BNSS, every police station is legally bound to register a Zero FIR for any cognizable offense regardless of where the crime occurred. However, if you submit an electronic FIR (e-FIR) online, it is only taken on record if you physically sign it within 3 days.',
    subHighlights: [
      {
        iconType: 'clock',
        title: '3-Day e-FIR Signature Trap',
        description:
          'Under BNSS Sec 173(1)(ii), electronic information lapses unless physically signed by the informant within 3 days of transmission.'
      },
      {
        iconType: 'shield',
        title: 'Zero FIR Anywhere in India',
        description:
          'Police cannot refuse your complaint citing "wrong thana area." They must register a Zero FIR immediately and transfer it.'
      }
    ],
    specialProtectionBanner:
      'Special Protection: For offenses carrying 7+ years jail, BNSS Sec 176 mandates crime-scene visit by a forensic expert and mandatory videography.',
    remedyFooterText:
      'Remedy: Send complaint via Registered Post to Superintendent of Police (BNSS Sec 173(4)) or apply to Magistrate under BNSS Sec 175(3).',
    accusedExemptionPlaybook: [
      '14-Day Preliminary Inquiry Gate (BNSS Section 173(3)): For offenses punishable between 3 and 7 years, the officer (with DSP permission) can conduct a 14-day preliminary inquiry before registering an FIR to verify if a prima facie case exists.',
      '60-Day vs. 90-Day Default Bail (BNSS Section 187): Default bail triggers at 60 days for all offenses unless the minimum prescribed sentence is at least 10 years, life, or death (90 days).',
      '60-Day Discharge Window: Applications for discharge may be moved within 60 days from committal/framing stage.'
    ],
    victimActionPlaybook: [
      'Sign Your Online e-FIR Within 72 Hours: Visit the police station within 3 days to sign the e-FIR register and collect your free copy under BNSS Sec 173(2).',
      'Escalate Refusal to SP & Magistrate (BNSS Sec 173(4) & 175(3)): If the SHO refuses your FIR, mail the written complaint via Speed Post to the SP/DCP, then file an application before the Judicial Magistrate under BNSS Sec 175(3).'
    ],
    requiredDocuments: [
      'Two printed copies of written complaint (get police receiving stamp on copy #2)',
      'Speed Post receipt & tracking slip addressed to Superintendent of Police (SP)',
      'e-FIR acknowledgment number (sign physically within 3 days)'
    ],
    officialHelpline: { name: 'Police Emergency & Legal Aid', phone: '112 | 15100', portal: 'https://digitalpolice.gov.in' },
    keywords: ['efir', 'zero fir', 'fir', 'refused', 'police station', 'thana', '173', '154', '3 days', 'sign', 'magistrate', '175', '187', 'default bail'],
    ingredients: [
      { id: 'efir-1', label: 'Offense is Cognizable (Police refused Zero FIR)', weightDelta: 30, defaultChecked: true },
      { id: 'efir-2', label: 'e-FIR filed online within last 3 days', weightDelta: 25, defaultChecked: true },
      { id: 'efir-3', label: 'Written Speed Post sent to SP under Sec 173(4)', weightDelta: 20, defaultChecked: false }
    ],
    provisions: [
      {
        actHeader: 'BNSS 2023 (REPLACES CRPC 154)',
        badge: 'Binding',
        sectionTitle: 'Section 173(1) — Zero FIR & 3-Day e-FIR Rule',
        bodyText:
          'Information relating to any cognizable offense may be given orally or by electronic communication irrespective of area, and shall be taken on record upon being signed within three days by the person giving it.'
      },
      {
        actHeader: 'BNSS 2023 REMEDY',
        badge: 'Remedy',
        sectionTitle: 'Section 173(4) & 175(3) — Magistrate Direction',
        bodyText:
          'Any person aggrieved by a refusal on the part of an officer in charge of a police station to record an FIR may send the substance of information in writing and by post to the Superintendent of Police or apply to the Magistrate.'
      },
      {
        actHeader: 'BNSS 2023 CUSTODY & BAIL',
        badge: 'Shield',
        sectionTitle: 'Section 187 — 60/90-Day Default Bail',
        bodyText:
          'Statutory bail right accrues at 60 days for offenses where minimum punishment is below 10 years, and at 90 days only where the offense carries death, life imprisonment, or a minimum floor of 10+ years.'
      }
    ]
  },
  {
    id: 'bns-281-106-accident',
    chipLabel: 'Hit & Run Punishment',
    chipIcon: 'car',
    sampleQuery: 'A speeding car hit a biker causing a leg fracture and ran away without calling police — what is the punishment and exemption?',
    activeJurisdictionLabel: 'Bharatiya Nyaya Sanhita (BNS), 2023 & Motor Vehicles Act, 1988',
    actName: 'Bharatiya Nyaya Sanhita (BNS), 2023 & MV Act',
    sectionNumber: 'BNS Sec 281, 125 & 106(1)/(2) + MV Act Sec 161, 164 & 187',
    legacyReference: 'Formerly IPC Sec 279, 337, 338 & 304A',
    title: 'Rash Driving, Grievous Hurt & Hit-and-Run Statutory Exposure',
    shieldBadgeLabel: 'Criminal & MACT Remedy',
    domain: 'Road Accident & Traffic',
    isCriminal: true,
    cognizable: 'Cognizable',
    bailable: 'Bailable',
    compoundable: 'BNS Sec 125 (Hurt/Grievous Hurt) is Compoundable under BNSS Sec 359; Hit & Run Sec 106(2) is Non-Bailable',
    maxPunishment: 'Up to 6m (Sec 281) | Up to 2 Yrs (Sec 125 Grievous Hurt) | Up to 5–10 Yrs (Sec 106 Death / Fleeing Without Reporting)',
    maxFineNumeric: 10000,
    limitationDays: 30,
    limitationLabel: '30 Days for Police Detailed Accident Report (DAR) to MACT Court for fast-track insurance payout',
    primaryStatutoryRule:
      'Rash or negligent driving on a public way (BNS Sec 281) causing grievous hurt/fracture (BNS Sec 125(b)) is cognizable and bailable when the driver stops to assist. However, fleeing the scene without reporting to a police officer or Magistrate immediately triggers severe non-bailable exposure under BNS Sec 106(2) and MV Act Sec 187.',
    subHighlights: [
      {
        iconType: 'shield',
        title: 'Accused Exemption & Settlement',
        description:
          'Pure accident without negligence is exempt under BNS Sec 18. Injury under BNS Sec 125 is legally compoundable (settled out of court) with victim consent under BNSS Sec 359.'
      },
      {
        iconType: 'alert',
        title: 'Free Hospital & 30-Day MACT Payout',
        description:
          'BNSS Sec 397 mandates free hospital first-aid for victims. Police must file a Detailed Accident Report (DAR) to MACT within 30 days for no-fault compensation (MV Act Sec 164).'
      }
    ],
    specialProtectionBanner:
      'Special Protection: First-time offenders with zero prior convictions qualify for Zero-Jail Good Behavior Probation under Sec 4 of the Probation of Offenders Act, 1958.',
    remedyFooterText:
      'Remedy: Report immediately to nearest police station / 112 to avoid Hit-and-Run penalty, or claim Rs 2L/50K Solatium under MV Act Sec 161.',
    accusedExemptionPlaybook: [
      'Complete Exemption for Pure Accident (BNS Section 18): If driving lawfully within speed limits and a pedestrian/biker suddenly crosses without negligence on your part, no criminal offense is made out (Ravi Kapoor v. State SC rule).',
      'Legal Out-of-Court Settlement (BNSS Section 359): Grievous hurt under BNS Sec 125(b) is compoundable with court permission and victim consent—closing the criminal trial as an acquittal.',
      'First-Time Offender Probation (Probation of Offenders Act Sec 4 & BNSS Sec 401): Release on Good Behavior Bond without any jail sentence.'
    ],
    victimActionPlaybook: [
      'Cashless Free Emergency Treatment (BNSS Section 397): Every private and government hospital must provide immediate free medical treatment. Hospital refusal is punishable up to 1 year jail under BNS Sec 200.',
      '30-Day Police DAR to MACT Court: Ensure the Investigating Officer submits the Detailed Accident Report (DAR) within 30 days to unlock Rs 5 Lakh (death) / Rs 2.5 Lakh (grievous injury) interim payout under MV Act Sec 164.',
      'Unidentified Hit-and-Run Government Fund (MV Act Section 161): Claim fixed statutory payout of Rs 2,00,000 (death) or Rs 50,000 (grievous hurt) even if the vehicle is never traced.'
    ],
    requiredDocuments: [
      'FIR Copy & Medico-Legal Case (MLC) Hospital Certificate',
      'Dashcam / CCTV footage + BSA Section 63(4) Part A & Part B Certificate',
      'Driving License, Vehicle RC & Insurance Policy for MACT DAR filing'
    ],
    officialHelpline: { name: 'Emergency & MACT Legal Aid', phone: '112 | 108 | 15100', portal: 'https://parivahan.gov.in' },
    keywords: ['accident', 'hit', 'run', 'ran away', 'fled', 'speeding', 'car', 'bike', 'fracture', 'broke leg', 'hurt', 'hospital', '281', '125', '106', '279', '304a', 'mact', 'dar'],
    ingredients: [
      { id: 'acc-1', label: 'Driver stopped / reported to Police within Golden Hour', weightDelta: 25, defaultChecked: true },
      { id: 'acc-2', label: 'Dashcam / CCTV certified under BSA Sec 63(4)', weightDelta: 30, defaultChecked: true },
      { id: 'acc-3', label: 'Victim willing to compound/settle under BNSS Sec 359', weightDelta: 20, defaultChecked: false }
    ],
    provisions: [
      {
        actHeader: 'BHARATIYA NYAYA SANHITA (BNS), 2023',
        badge: 'Binding',
        sectionTitle: 'Section 281 & 125 — Rash Driving & Grievous Hurt',
        bodyText:
          'Rash or negligent driving on a public way carries up to 6 months imprisonment or Rs 1,000 fine (Sec 281). Causing grievous hurt/fracture by an act endangering life carries up to 2 years imprisonment or Rs 5,000 fine (Sec 125(b)).'
      },
      {
        actHeader: 'BNS 2023 & MOTOR VEHICLES ACT',
        badge: 'Remedy',
        sectionTitle: 'BNS Sec 106(2) & MV Act Sec 187 — Hit & Run Rule',
        bodyText:
          'Escaping an accident scene without reporting to a police officer or Magistrate immediately after the incident attracts enhanced rigorous imprisonment up to 10 years in fatal cases and strict non-bailable liability.'
      },
      {
        actHeader: 'BNSS 2023 & PROBATION ACT',
        badge: 'Shield',
        sectionTitle: 'BNSS Sec 359 & BNS Sec 18 — Compounding & Exemption',
        bodyText:
          'Nothing is an offense which happens by accident without criminal negligence (BNS Sec 18). Offenses under BNS Sec 125 are legally compoundable by the injured victim with court permission.'
      },
      {
        actHeader: 'CITIZEN MEDICAL & MACT SHIELD',
        badge: 'Protective',
        sectionTitle: 'BNSS Sec 397 & MV Act Sec 164 — Free Hospital & 30-Day DAR',
        bodyText:
          'All hospitals must provide free immediate stabilization to road crash victims. Police must submit the Detailed Accident Report (DAR) to MACT within 30 days for no-fault compensation.'
      }
    ]
  },
  {
    id: 'consumer-cpa-amazon-refund',
    chipLabel: 'Amazon No Refund',
    chipIcon: 'shopping',
    sampleQuery: 'My order of 18500 rupees was cancelled on Amazon 14 days ago with no refund — can I file a consumer case?',
    activeJurisdictionLabel: 'Consumer Protection Act (2019), E-Commerce Rules (2020) & RBI TAT Mandate',
    actName: 'Consumer Protection Act, 2019 & RBI TAT Circular',
    sectionNumber: 'CPA Sec 2(11), 2(47) & 35 + E-Commerce Rule 4 + RBI TAT Rule',
    legacyReference: 'Replaces Consumer Protection Act, 1986',
    title: 'Mandatory E-Commerce Refund, Rs 100/Day RBI Penalty & Rs 0 Court Fee',
    shieldBadgeLabel: 'Consumer Protection Shield',
    domain: 'Consumer & E-Commerce',
    isCriminal: false,
    cognizable: 'Civil / N/A',
    bailable: 'Civil / N/A',
    compoundable: 'Fast-track resolution via National Consumer Helpline (1915) & e-Jagriti online portal',
    maxPunishment: '100% Refund + 18% Interest + Rs 100/Day RBI Penalty (after T+5 days) + Mental Agony Compensation (Rs 0 Court Fee up to Rs 5 Lakh)',
    maxFineNumeric: 25000,
    limitationDays: 730,
    limitationLabel: '48 Hours for Grievance Ticket | T+5 Days for RBI Auto-Refund (Rs 100/day penalty after Day 5) | 2 Years Consumer Court Limit',
    primaryStatutoryRule:
      'Withholding customer funds after cancelling an online order or delivering a defective item constitutes Deficiency in Service (CPA Sec 2(11)) and Unfair Trade Practice (Sec 2(47)). Under the RBI Harmonisation of Turnaround Time (TAT) Circular, failed or cancelled online payments must be refunded within T+5 working days, failing which the customer is entitled to Rs 100 per day in automatic compensation.',
    subHighlights: [
      {
        iconType: 'clock',
        title: 'Rs 100/Day Automatic RBI Penalty',
        description:
          'For every day a cancelled prepaid/UPI/Card refund is delayed past T+5 working days, RBI mandates Rs 100/day compensation to the customer.'
      },
      {
        iconType: 'file',
        title: 'Rs 0 Court Fee on e-Jagriti',
        description:
          'For consumer claims up to Rs 5,00,000 (Rs 5 Lakh), online filing on e-Jagriti / e-Daakhil is 100% FREE (Rs 0 fee) and requires no advocate.'
      }
    ],
    specialProtectionBanner:
      'Special Protection: Under E-Commerce Rule 4(4), Amazon/Flipkart must appoint a Grievance Officer, acknowledge your complaint within 48 hours, and resolve within 30 days.',
    remedyFooterText:
      'Remedy: Lodge docket on National Consumer Helpline (1915 / consumerhelpline.gov.in) or file online at e-jagriti.gov.in.',
    accusedExemptionPlaybook: [
      'Intermediary Safe Harbor (IT Act Section 79): Marketplace platforms can only claim exemption if they prove they did not initiate the cancellation, processed the refund instruction within T+5 days, and complied with E-Commerce Rules, 2020.'
    ],
    victimActionPlaybook: [
      'Step 1 — Call 1915 (National Consumer Helpline): File a pre-litigation grievance on consumerhelpline.gov.in. The Ministry directly notifies the e-commerce company nodal officer.',
      'Step 2 — Demand RBI Rs 100/Day Delayed Refund Compensation: Cite RBI Circular DPSS.CO.PD No.629/02.01.014/2019-20 for any refund delayed beyond 5 working days.',
      'Step 3 — File Online for Rs 0 Court Fee: Upload your invoice and bank debit screenshot on e-jagriti.gov.in in the District Consumer Commission (pecuniary jurisdiction up to Rs 50 Lakh; Rs 0 fee up to Rs 5 Lakh).'
    ],
    requiredDocuments: [
      'Order Invoice, Cancellation SMS/Email & Grievance Ticket Number',
      'Bank / UPI Statement showing debit and 12-digit UTR reference',
      'BSA Section 63(4) Certificate for app/chat screenshots'
    ],
    officialHelpline: { name: 'National Consumer Helpline & e-Jagriti', phone: '1915 | 1800-11-4000', portal: 'https://consumerhelpline.gov.in' },
    keywords: ['amazon', 'flipkart', 'zomato', 'swiggy', 'order', 'cancelled', 'refund', 'consumer', 'defective', 'mrp', 'ecommerce', '1915', 'edaakhil', 'ejagriti', 'shopping'],
    ingredients: [
      { id: 'con-1', label: 'Refund delayed beyond T+5 working days (RBI Rs 100/day rule)', weightDelta: 30, defaultChecked: true },
      { id: 'con-2', label: 'Order invoice & bank UTR debit proof available', weightDelta: 25, defaultChecked: true },
      { id: 'con-3', label: 'Total claim is under Rs 5 Lakh (Rs 0 Court Fee)', weightDelta: 20, defaultChecked: true }
    ],
    provisions: [
      {
        actHeader: 'CONSUMER PROTECTION ACT, 2019',
        badge: 'Binding',
        sectionTitle: 'Section 2(11) & 2(47) — Deficiency & Unfair Trade',
        bodyText:
          'Withholding refunds after unilateral order cancellation or delivering defective goods constitutes statutory deficiency in service and unfair trade practice cognizable by the District Commission.'
      },
      {
        actHeader: 'RBI MANDATORY TAT CIRCULAR',
        badge: 'Remedy',
        sectionTitle: 'T+5 Refund Rule — Rs 100/Day Compensation',
        bodyText:
          'In case of failed or cancelled e-commerce/card/UPI transactions, reversal must be effected within T+5 days. Delay beyond T+5 attracts proactive compensation of Rs 100 per day.'
      },
      {
        actHeader: 'E-COMMERCE RULES, 2020',
        badge: 'Shield',
        sectionTitle: 'Rule 4(4) & 4(8) — 48-Hr Ticket & No Unfair Fee',
        bodyText:
          'Every e-commerce entity must acknowledge consumer complaints with a ticket number within 48 hours and cannot impose cancellation charges unless borne equally when the platform cancels.'
      }
    ]
  },
  {
    id: 'property-kabza-rera-tenancy',
    chipLabel: 'Land Kabza & RERA',
    chipIcon: 'home',
    sampleQuery: 'Neighbor broke the lock and occupied my plot (kabza) 3 months ago OR Builder delayed my flat possession by 24 months',
    activeJurisdictionLabel: 'BNS 2023, Specific Relief Act (1963), RERA (2016) & Senior Citizens Act (2007)',
    actName: 'Specific Relief Act, 1963, BNS 2023 & RERA 2016',
    sectionNumber: 'BNS Sec 329 + SRA Sec 6 + RERA Sec 18 + Senior Citizens Act Sec 23',
    legacyReference: 'Formerly IPC Sec 441, 447 & 448',
    title: '6-Month Fast-Track Kabza Eviction & RERA Sec 18 (SBI MCLR + 2%) Shield',
    shieldBadgeLabel: 'Property & RERA Shield',
    domain: 'Property, Rent & RERA',
    isCriminal: true,
    cognizable: 'Cognizable',
    bailable: 'Bailable',
    compoundable: 'Criminal Trespass (BNS Sec 329) is compoundable by the property possessor under BNSS Sec 359',
    maxPunishment: 'Summary Eviction within 6m (SRA Sec 6) | ~10.85% RERA Delay Interest (Sec 18) | 2x/4x Rent Penalty on Overstaying Tenant',
    maxFineNumeric: 5000,
    limitationDays: 180,
    limitationLabel: '6 Months (180 Days) strict deadline to file a summary possession suit under Section 6 of Specific Relief Act!',
    primaryStatutoryRule:
      'If dispossessed of immovable property without consent, Section 6 of the Specific Relief Act, 1963 empowers you to file a fast-track summary suit within 6 months (180 days) to recover possession based solely on prior possession—without a long title trial. For delayed builder flats, RERA Section 18 overrides unfair Rs 5/sq.ft clauses and guarantees SBI Highest MCLR + 2% (~10.85% p.a.) simple interest.',
    subHighlights: [
      {
        iconType: 'home',
        title: 'SRA Sec 6 (6-Month Kabza Suit) & CPC Order 39',
        description:
          'File within 180 days of lock-breaking using electricity/tax bills as prior possession proof, paired with a CPC Order 39 stay injunction.'
      },
      {
        iconType: 'shield',
        title: 'RERA Sec 18 (9x Payout) & Senior Gift Deed',
        description:
          'RERA Sec 18 pays ~10.85% interest on delayed flats. Under Sec 23 Senior Citizens Act, parents (60+) can cancel a Gift Deed if children neglect them.'
      }
    ],
    specialProtectionBanner:
      'Special Protection: Flat tenants under Model Tenancy Act have a 2-month deposit cap & 24-hr entry notice (overstaying attracts 2x to 4x rent penalty). PG students are Licensees under the Indian Contract Act.',
    remedyFooterText:
      'Remedy: File FIR under BNS Sec 329 + Civil Summary Suit under SRA Sec 6 (or RERA Authority Form for delayed flats).',
    accusedExemptionPlaybook: [
      'Lawful Entry / Tenant Defense: A tenant or PG licensee who entered lawfully under an agreement cannot be convicted of criminal trespass (BNS Sec 329) merely because the lease expired—eviction is purely civil.',
      'PG Licensee vs. Lease Tenant: Paying Guest (PG) occupants are governed by the Indian Contract Act, 1872 rather than legacy state rent control acts.'
    ],
    victimActionPlaybook: [
      'File Within 180 Days (Specific Relief Act Section 6): Do not let 6 months pass after illegal dispossession. Attach your electricity (BESCOM/Discom) bill and property tax receipt and ask for a Temporary Injunction under CPC Order 39 Rules 1 & 2.',
      'RERA Section 18 Builder Delay Election: Choose Route A (100% Refund + ~10.85% SBI MCLR+2% interest) or Route B (Keep flat + ~10.85% monthly delay interest until Occupancy Certificate handover).',
      'Senior Citizen Gift Deed Revocation (Section 23 Senior Citizens Act, 2007): Parents aged 60+ mistreated after gifting property to children can petition the SDO Maintenance Tribunal to declare the Gift Deed void.'
    ],
    requiredDocuments: [
      'Sale Deed / Gift Deed / Khata / Patta or Builder-Buyer Agreement (BBA)',
      'Electricity Bill & Property Tax Receipt proving settled possession prior to kabza',
      'Photographs of broken lock + Police FIR under BNS Sec 329'
    ],
    officialHelpline: { name: 'DLSA Legal Aid & Senior Citizen Helpline', phone: '15100 | 14567', portal: 'https://ecourts.gov.in' },
    keywords: ['kabza', 'property', 'land', 'plot', 'house', 'trespass', 'lock', 'tenant', 'rent', 'pg', 'rera', 'builder', 'flat', 'delay', 'gift deed', '329', 'section 6', 'section 18'],
    ingredients: [
      { id: 'prop-1', label: 'Dispossession occurred within last 6 months (<180 days)', weightDelta: 30, defaultChecked: true },
      { id: 'prop-2', label: 'Electricity / Tax receipt or Builder BBA proof available', weightDelta: 25, defaultChecked: true },
      { id: 'prop-3', label: 'Senior Citizen (60+) or Woman Shared Household right', weightDelta: 20, defaultChecked: false }
    ],
    provisions: [
      {
        actHeader: 'SPECIFIC RELIEF ACT, 1963 & BNS 2023',
        badge: 'Binding',
        sectionTitle: 'SRA Section 6 & BNS Section 329 — Summary Recovery',
        bodyText:
          'Any person dispossessed without consent of immovable property may recover possession via a summary suit filed within 6 months, irrespective of title claims. Criminal trespass carries up to 3 months–1 year jail.'
      },
      {
        actHeader: 'RERA ACT, 2016 (SUPREME COURT RULE)',
        badge: 'Remedy',
        sectionTitle: 'Section 18(1) — SBI MCLR + 2% Delay Compensation',
        bodyText:
          'Overrides one-sided Rs 5/sq.ft builder clauses. Buyers have an unqualified right to 100% refund with ~10.85% interest or monthly delay interest until Occupancy Certificate handover.'
      },
      {
        actHeader: 'SENIOR CITIZENS ACT, 2007 & PWDVA 2005',
        badge: 'Protective',
        sectionTitle: 'Section 23 Gift Deed Voidance & Sec 17 Shared Home',
        bodyText:
          'Property gifted by senior citizens (60+) on condition of care can be declared void by the Maintenance Tribunal if children neglect them. Women hold an absolute right to reside in the shared household (PWDVA Sec 17).'
      }
    ]
  },
  {
    id: 'cyber-upi-1930-tax-440',
    chipLabel: 'Bank Fraud & Tax Notice',
    chipIcon: 'alert',
    sampleQuery: 'Money stolen from my bank account via UPI scam 2 days ago OR received Income Tax penalty notice under Sec 439/270A',
    activeJurisdictionLabel: 'IT Act (2000), RBI Zero-Liability Rule, NI Act (1881) & Income-tax Act (2025)',
    actName: 'IT Act 2000, RBI Circular, NI Act 1881 & Income-tax Act 2025',
    sectionNumber: 'IT Act Sec 66D + BNS Sec 318 + NI Act Sec 138 + ITA 2025 Sec 439 & 440',
    legacyReference: 'Formerly IPC 420 & Income Tax Act 1961 Sec 270A / 270AA',
    title: '1930 Cyber Lien Freeze, 100% RBI Bank Refund & 30-Day Tax Immunity',
    shieldBadgeLabel: 'Financial & Tax Shield',
    domain: 'Cyber, Bank & Cheque',
    isCriminal: true,
    cognizable: 'Cognizable',
    bailable: 'Bailable',
    compoundable: '100% Tax Penalty Immunity under Sec 440 ITA 2025 (30 days) | 15-Day Cheque Bounce Safe Harbor (NI Act Sec 138)',
    maxPunishment: '100% Bank Refund if reported in 3 Days (RBI Rule) | 50%/200% Tax Penalty (Waived 100% under Sec 440 if paid in 30 days)',
    maxFineNumeric: 100000,
    limitationDays: 3,
    limitationLabel: '3 Working Days to report UPI/Bank Fraud for 100% RBI Refund | 30 Days for Sec 440 Tax Penalty Immunity',
    primaryStatutoryRule:
      'For unauthorized UPI/bank cyber fraud, calling 1930 within the Golden Hour triggers an automated CFCFRMS lien freeze on the recipient bank account, and reporting to your bank within 3 working days guarantees Rs 0 customer liability (100% refund within 10 days) under RBI rules. For Income Tax under-reporting notices (50% penalty under Sec 439 ITA 2025), paying base tax + interest within 30 days grants 100% immunity from penalty and prosecution under Section 440.',
    subHighlights: [
      {
        iconType: 'shield',
        title: '1930 Cyber Freeze & 3-Day RBI Refund',
        description:
          'Report on 1930 / cybercrime.gov.in immediately. Reporting unauthorized fraud within 3 working days mandates 100% shadow reversal by your bank.'
      },
      {
        iconType: 'clock',
        title: '30-Day Tax Immunity & 15-Day Cheque Cure',
        description:
          'Sec 440 ITA 2025 waives 100% of the 50% tax penalty if paid within 30 days. Paying a bounced cheque within 15 days of notice bars criminal prosecution.'
      }
    ],
    specialProtectionBanner:
      'Special Protection: Personal loan or credit card EMI default is 100% CIVIL—police cannot arrest you, and recovery agents cannot call before 8 AM or after 7 PM or harass family (BNS Sec 351).',
    remedyFooterText:
      'Remedy: Call 1930 immediately for cyber freeze, escalate bank refusals to RBI Ombudsman (cms.rbi.org.in), or file Sec 440 Tax Immunity Form.',
    accusedExemptionPlaybook: [
      '30-Day 100% Tax Penalty & Prosecution Immunity (Section 440 ITA 2025 / Formerly Sec 270AA): Pay the base tax and interest within 30 days of the assessment order and do not appeal to get 100% waiver of the 50% penalty.',
      '15-Day Cheque Bounce Cure (NI Act Section 138 Proviso (c)): Paying the cheque amount within 15 days of receiving the 30-day legal demand notice completely extinguishes criminal liability.',
      'Loan EMI Default Shield: Missing loan EMIs is not a crime; recovery agent threats of police arrest violate RBI guidelines and BNS Sec 351.'
    ],
    victimActionPlaybook: [
      'Dial 1930 in the Golden Hour: Triggers CFCFRMS to freeze the scammer bank account before cash withdrawal.',
      'Serve Written Notice to Bank Within 3 Working Days: Locks in Zero Customer Liability under the RBI Electronic Banking Circular (10-day shadow credit rule).',
      'Claim 20% Interim Compensation in Cheque Bounce Cases (NI Act Section 143A): Ask the Magistrate for an immediate 20% interim payout from the drawer.'
    ],
    requiredDocuments: [
      'Bank Statement showing 12-digit UTR number & 1930 NCRP Acknowledgment',
      'Income Tax Assessment Order bearing valid computer-generated DIN (Article 265)',
      'Original Bounced Cheque, Bank Return Memo & 30-Day Demand Notice Postal Receipt'
    ],
    officialHelpline: { name: 'National Cyber Helpline & RBI Ombudsman', phone: '1930 | 14448', portal: 'https://cybercrime.gov.in' },
    keywords: ['upi', 'bank', 'stolen', 'scam', 'fraud', '1930', 'cyber', 'tax', 'income tax', 'gst', 'penalty', '439', '440', '270a', '270aa', 'cheque', 'bounce', '138', 'loan', 'recovery agent'],
    ingredients: [
      { id: 'fin-1', label: 'Cyber fraud reported on 1930 & Bank within 3 working days', weightDelta: 30, defaultChecked: true },
      { id: 'fin-2', label: 'Tax paid within 30 days (Sec 440) OR Cheque paid in 15 days', weightDelta: 25, defaultChecked: true },
      { id: 'fin-3', label: '12-digit Bank UTR & BSA Sec 63(4) certificate ready', weightDelta: 20, defaultChecked: false }
    ],
    provisions: [
      {
        actHeader: 'RBI ZERO-LIABILITY CIRCULAR & IT ACT 2000',
        badge: 'Protective',
        sectionTitle: '3-Day Reporting Rule & Sec 66D Cyber Fraud',
        bodyText:
          'Zero liability rests on the customer when unauthorized electronic banking transactions are reported within 3 working days. Bank must credit shadow reversal within 10 days. Cheating by personation carries up to 3–7 years jail.'
      },
      {
        actHeader: 'INCOME-TAX ACT, 2025 (REPLACES 1961 ACT)',
        badge: 'Shield',
        sectionTitle: 'Sections 439 & 440 — Penalty & 100% Immunity',
        bodyText:
          'Under-reporting attracts 50% penalty and misreporting attracts 200% penalty (Sec 439). Paying base tax and interest within 30 days of order grants 100% immunity from penalty and prosecution (Sec 440).'
      },
      {
        actHeader: 'NEGOTIABLE INSTRUMENTS ACT, 1881',
        badge: 'Binding',
        sectionTitle: 'Section 138 & 143A — Cheque Bounce & 20% Payout',
        bodyText:
          'Requires presentation within 3 months, written notice within 30 days of dishonor, and 15-day payment grace window. Courts may award 20% interim compensation under Section 143A.'
      }
    ]
  }
];

export const NAIVE_BAYES_TRAINING_DATA: { text: string; domain: LawSection['domain'] }[] = [
  { text: 'traffic police snatched bike keys digilocker enter home without warrant arrest notice 35 44 126', domain: 'Police, Arrest & Bail Rights' },
  { text: 'police refused fir zero fir efir 3 days signature magistrate 173 175 default bail 187', domain: 'Police, Arrest & Bail Rights' },
  { text: 'speeding car hit bike fracture ran away hit and run 281 125 106 mact dar free hospital', domain: 'Road Accident & Traffic' },
  { text: 'amazon cancelled order no refund flipkart defective consumer court 1915 rbi 100 per day', domain: 'Consumer & E-Commerce' },
  { text: 'neighbor broke lock occupied land kabza 329 specific relief section 6 rera builder delay section 18 gift deed', domain: 'Property, Rent & RERA' },
  { text: 'money stolen bank account upi scam 1930 cheque bounce 138 income tax notice 439 440 270a loan recovery', domain: 'Cyber, Bank & Cheque' }
];
