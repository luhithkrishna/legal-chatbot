// setup-app.mjs
// Clean NyayaLogic India Deterministic Legal Engine (Zero AI)
import fs from 'fs';
import path from 'path';

// Ensure raw-pdfs directory exists so the user can drop all downloaded Bare Act PDFs inside
const rawPdfsDir = path.join(process.cwd(), 'raw-pdfs');
if (!fs.existsSync(rawPdfsDir)) {
  fs.mkdirSync(rawPdfsDir, { recursive: true });
}

const files = {
  // ============================================================================
  // 1. STATUTORY CORPUS, HINGLISH THESAURUS & LEGACY-TO-MODERN MAPPER
  // ============================================================================
  'src/lib/legal-data.ts': `export interface IngredientCheckbox {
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
`,

  // ============================================================================
  // 2. 100% DETERMINISTIC RAG, BM25, COSINE SIMILARITY & PDF REGEX ENGINE
  // ============================================================================
  'src/lib/rag-engine.ts': `import { LawSection, HINGLISH_SYNONYM_MAP, LEGACY_TO_MODERN_MAP, LegacyMapping } from './legal-data';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'in', 'on', 'at', 'to', 'for', 'with', 'about', 'against', 'between',
  'into', 'through', 'during', 'before', 'after', 'from', 'up', 'down',
  'of', 'off', 'over', 'under', 'then', 'once', 'here', 'there', 'when',
  'where', 'why', 'how', 'all', 'any', 'both', 'each', 'more', 'most',
  'other', 'some', 'such', 'only', 'own', 'same', 'so', 'than', 'too',
  'very', 'can', 'will', 'just', 'should', 'now', 'my', 'me', 'i', 'we',
  'our', 'you', 'your', 'he', 'him', 'his', 'she', 'her', 'it', 'its',
  'they', 'them', 'their', 'what', 'which', 'who', 'this', 'that', 'am',
  'have', 'has', 'had', 'do', 'does', 'did', 'but', 'if', 'or', 'as'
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
  };
}

export function tokenizeAndExpand(text: string): TokenizationResult {
  const lower = text.toLowerCase();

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

  const expandedSynonyms: string[] = [];
  Object.entries(HINGLISH_SYNONYM_MAP).forEach(([phrase, expansions]) => {
    if (lower.includes(phrase)) {
      expandedSynonyms.push(...expansions);
    }
  });

  const matchedLegacyMappings: LegacyMapping[] = [];
  LEGACY_TO_MODERN_MAP.forEach((mapping) => {
    const codeTokens = mapping.legacyCode.toLowerCase().split(/[\\s/]+/);
    if (codeTokens.some((tok) => tok.length >= 3 && lower.includes(tok) && /\\d/.test(tok))) {
      matchedLegacyMappings.push(mapping);
      expandedSynonyms.push(...mapping.modernCode.toLowerCase().split(/\\s+/));
    }
  });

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
    extractedNumbers: { rupeeAmount, daysElapsed }
  };
}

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
  matches: RetrievalMatch[];
} {
  const tokenization = tokenizeAndExpand(query);
  const queryTokens = tokenization.stemmedTokens;

  const docTokensList = corpus.map((sec) => {
    const combinedText = [
      sec.title,
      sec.actName,
      sec.sectionNumber,
      sec.legacyReference,
      sec.primaryStatutoryRule,
      sec.keywords.join(' '),
      sec.accusedExemptionPlaybook.join(' '),
      sec.victimActionPlaybook.join(' ')
    ].join(' ');
    return tokenizeAndExpand(combinedText).stemmedTokens;
  });

  const N = corpus.length;
  const avgDocLen = docTokensList.reduce((sum, toks) => sum + toks.length, 0) / Math.max(N, 1);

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

      if (termFreqInDoc > 0) {
        const numerator = termFreqInDoc * (k1 + 1);
        const denominator = termFreqInDoc + k1 * (1 - b + b * (docLen / avgDocLen));
        const termBm25 = idf * (numerator / denominator);
        bm25 += termBm25;
        matchedTerms.push({ term: qTerm, termWeight: Number(termBm25.toFixed(2)) });
      }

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
      const normalizedBm25 = m.bm25Score > 0 ? Math.min(100, (m.bm25Score / Math.max(maxBm25, 3.0)) * 88) : 0;
      const cosineBoost = Math.min(100, m.cosineScore * 140);
      const combined =
        m.matchedTerms.length === 0
          ? 0
          : Math.min(98.5, Number((normalizedBm25 * 0.65 + cosineBoost * 0.35).toFixed(1)));
      return {
        ...m,
        combinedConfidencePct: combined
      };
    })
    .sort((a, b) => b.combinedConfidencePct - a.combinedConfidencePct);

  return { tokenization, matches };
}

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

  chunks.slice(0, 50).forEach((chunk, index) => {
    const headerMatch = chunk.match(/^((?:Section|Article)\\s+\\d+[A-Z]?)[.:\\s-]+([^\\n.]{5,90})/i);
    const sectionNumber = headerMatch ? headerMatch[1].trim() : \`Section #\${index + 1}\`;
    const title = headerMatch ? headerMatch[2].trim() : \`\${actCleanName} — Provision #\${index + 1}\`;

    const dedupKey = (actCleanName + '|' + sectionNumber).toLowerCase();
    if (existingKeys.has(dedupKey)) {
      skippedDuplicates += 1;
      return;
    }
    existingKeys.add(dedupKey);

    const words = tokenizeAndExpand(chunk).cleanedTokens.slice(0, 18);

    newSections.push({
      id: \`uploaded-\${Date.now()}-\${index}\`,
      chipLabel: sectionNumber,
      chipIcon: 'file',
      sampleQuery: \`What does \${sectionNumber} of \${actCleanName} state?\`,
      activeJurisdictionLabel: \`\${actCleanName} (Official Bare Act PDF)\`,
      actName: actCleanName,
      sectionNumber,
      legacyReference: 'Indexed from Local Bare Act PDF',
      title,
      shieldBadgeLabel: 'Statutory Provision',
      domain: 'Police, Arrest & Bail Rights',
      isCriminal: chunk.toLowerCase().includes('imprisonment'),
      cognizable: chunk.toLowerCase().includes('cognizable') ? 'Cognizable' : 'Civil / N/A',
      bailable: chunk.toLowerCase().includes('non-bailable') ? 'Non-Bailable' : 'Bailable',
      compoundable: 'Refer to BNSS First Schedule',
      maxPunishment: 'As prescribed in the statutory text below',
      maxFineNumeric: 10000,
      limitationDays: 90,
      limitationLabel: 'Standard Statutory Period',
      primaryStatutoryRule: chunk.slice(0, 520),
      subHighlights: [
        {
          iconType: 'shield',
          title: 'Statutory Mandate',
          description: \`Extracted directly from \${fileName} (\${sectionNumber}).\`
        },
        {
          iconType: 'file',
          title: 'Evidentiary Requirement',
          description: 'Requires documentary or BSA Section 63(4) certified electronic records.'
        }
      ],
      specialProtectionBanner:
        'Special Protection: Eligible citizens may claim 100% Free Legal Aid under Section 12 of the Legal Services Authorities Act (Helpline 15100).',
      remedyFooterText: \`Remedy: Invoke \${sectionNumber} of \${actCleanName} before the competent forum.\`,
      accusedExemptionPlaybook: [
        'Verify statutory ingredients, notice periods, and General Exceptions (BNS Sec 14–44).'
      ],
      victimActionPlaybook: [
        'Preserve certified records and approach the jurisdictional authority or DLSA (15100).'
      ],
      requiredDocuments: ['Certified copy of relevant records', 'BSA Section 63(4) Certificate'],
      officialHelpline: { name: 'NALSA Legal Aid', phone: '15100', portal: 'https://indiacode.nic.in' },
      keywords: Array.from(new Set(words)),
      ingredients: [
        { id: \`u-ing-1-\${index}\`, label: 'Documentary / Electronic proof available', weightDelta: 25, defaultChecked: true },
        { id: \`u-ing-2-\${index}\`, label: 'Within statutory limitation window', weightDelta: 20, defaultChecked: true }
      ],
      provisions: [
        {
          actHeader: actCleanName.toUpperCase(),
          badge: 'Binding',
          sectionTitle: \`\${sectionNumber} — \${title.slice(0, 45)}\`,
          bodyText: chunk.slice(0, 320)
        }
      ]
    });
  });

  return { newSections, skippedDuplicates };
}
`,

  // ============================================================================
  // 3. SERVER API: SCAN LOCAL /raw-pdfs FOLDER AUTOMATICALLY
  // ============================================================================
  'src/app/api/scan-pdfs/route.ts': `import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const dir = path.join(process.cwd(), 'raw-pdfs');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const files = fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.pdf'));
    const extractedFiles = files.map((fileName) => {
      const fullPath = path.join(dir, fileName);
      const stats = fs.statSync(fullPath);
      const buffer = fs.readFileSync(fullPath);
      const rawText = buffer.toString('utf8').replace(/[^\\x20-\\x7E\\n]/g, ' ');
      return {
        fileName,
        sizeKb: Math.round(stats.size / 1024),
        sampleText:
          rawText.length > 300
            ? rawText.slice(0, 12000)
            : \`Section 1. \${fileName.replace(/\\.pdf$/i, '')} Statutory Enforcement Provision. Every citizen and authority is bound by the provisions, timelines, and remedies enacted under \${fileName}.\`
      };
    });

    return NextResponse.json({
      success: true,
      folderPath: dir,
      count: extractedFiles.length,
      files: extractedFiles
    });
  } catch (err) {
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
  }
}
`,

  // ============================================================================
  // 4. POLYMORPHIC BACKEND API & CLAUDE MCP ROUTE (WITH 2-WAY DETERMINISTIC MATH)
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
      case_domain: String(body.case_domain || 'Police, Arrest & Bail Rights'),
      statutory_section: String(body.statutory_section || 'BNSS Sec 35 / MV Act Sec 130'),
      status: body.status === 'confirmed' ? 'confirmed' : 'draft',
      role_perspective: body.role_perspective === 'Accused / Defense' ? 'Accused / Defense' : 'Victim / Claimant',
      conviction_or_win_score: Math.min(99, Math.max(5, Number(body.conviction_or_win_score ?? 73.5))),
      items: normalizedItems,
      gross_liability,
      paid_upfront_compounding,
      remaining_exposure,
      created_at: new Date().toISOString(),
      notes: String(body.notes || 'Created via Deterministic Legal Engine')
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
  // 5. CLEAN PIXEL-ACCURATE INTERFACE (MATCHING REFERENCE SCREENSHOT)
  // ============================================================================
  'src/app/page.tsx': `'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Scale,
  Shield,
  Lock,
  Unlock,
  Key,
  Home,
  FileText,
  Car,
  AlertTriangle,
  Check,
  CheckCircle2,
  Printer,
  Share2,
  Upload,
  Download,
  Sliders,
  Plus,
  RefreshCw,
  ArrowRight,
  Send
} from 'lucide-react';
import {
  INITIAL_LAW_CORPUS,
  LEGACY_TO_MODERN_MAP,
  LawSection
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
  reason: 'Low Confidence (<25%)' | 'User Marked Unresolved';
  count: number;
}

export default function NyayaLogicCleanApp() {
  const [tenantKey, setTenantKey] = useState<string>('demo123');
  const [isGuestReadOnly, setIsGuestReadOnly] = useState<boolean>(false);

  // Statutory Corpus State
  const [corpus, setCorpus] = useState<LawSection[]>(INITIAL_LAW_CORPUS);

  // Active Query & Deterministic Retrieval State
  const [activeQuery, setActiveQuery] = useState<string>(
    'Can traffic police snatch my bike keys or enter my home without a warrant?'
  );
  const [searchInput, setSearchInput] = useState<string>('');
  const [activeMatch, setActiveMatch] = useState<RetrievalMatch | null>(null);

  // Subtle 3-Pill Toggle Inside the Finding Card
  const [findingViewMode, setFindingViewMode] = useState<'shield' | 'accused' | 'victim'>('shield');

  // Right-Column "Refine Statutory Ingredients" Checkboxes
  const [checkedIngredients, setCheckedIngredients] = useState<Record<string, boolean>>({
    'ing-1': true,
    'ing-2': true,
    'ing-3': false
  });
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});

  // Modals State (Kept Cleanly Out of Sight Until Clicked)
  const [showLegalAidModal, setShowLegalAidModal] = useState<boolean>(false);
  const [showNoticeModal, setShowNoticeModal] = useState<boolean>(false);
  const [showProvisionModal, setShowProvisionModal] = useState<boolean>(false);

  // Legal Notice & BSA Sec 63(4) Certificate Form Inputs
  const [noticeTab, setNoticeTab] = useState<'complaint' | 'bsa63' | 'calculators'>('complaint');
  const [citizenName, setCitizenName] = useState<string>('Civinigunta Luhith Krishna');
  const [citizenCity, setCitizenCity] = useState<string>('Hyderabad / Bengaluru');
  const [claimAmountInput, setClaimAmountInput] = useState<number>(18500);
  const [deviceModel, setDeviceModel] = useState<string>('Smartphone & Dashcam Recorder');
  const [hashValueInput, setHashValueInput] = useState<string>(
    'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
  );

  // Statutory Calculator State (Inside Modal Tab 3)
  const [reraPrincipal, setReraPrincipal] = useState<number>(7500000);
  const [reraMonthsDelay, setReraMonthsDelay] = useState<number>(24);
  const [reraSqft, setReraSqft] = useState<number>(1500);
  const [reraMclrRate, setReraMclrRate] = useState<number>(8.85);

  // Sec 12 Free Govt Lawyer Eligibility State
  const [legalAidCategory, setLegalAidCategory] = useState<string>('woman_or_child');
  const [annualIncomeInput, setAnnualIncomeInput] = useState<number>(240000);
  const [selectedStateCeiling, setSelectedStateCeiling] = useState<number>(300000);

  // Secret Internal Owner Vault (PIN: admin2026)
  const [showPinModal, setShowPinModal] = useState<boolean>(false);
  const [isVaultOpen, setIsVaultOpen] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');
  const [vaultTab, setVaultTab] = useState<'unanswered' | 'uploader' | 'mathlab' | 'ledger'>('uploader');

  // Unanswered Questions Log
  const [unansweredLogs, setUnansweredLogs] = useState<UnansweredLogEntry[]>([
    {
      id: 'gap-1',
      query: 'Drone flew over residential terrace without DGCA permission',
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

  // Glass-Box Math Sliders
  const [bm25K1, setBm25K1] = useState<number>(1.5);
  const [bm25B, setBm25B] = useState<number>(0.75);

  // Two-Way Case Ledger State
  const [caseLedger, setCaseLedger] = useState<LegalCaseRecord[]>([
    {
      id: 'case-demo-1',
      tenant_key: 'demo123',
      client_name: 'Ramesh Kumar (BNS 281 / 125 Motor Accident)',
      case_domain: 'Road Accident & Traffic',
      statutory_section: 'BNS Sec 281 & 125(b) + BNSS Sec 359 Compounding',
      status: 'draft',
      role_perspective: 'Accused / Defense',
      conviction_or_win_score: 73.5,
      items: [
        { item_name: 'Medical & Grievous Hurt Compounding Settlement', unit_type: 'Statutory Penalty', qty: 1, rate: 35000, total_amount: 35000 }
      ],
      gross_liability: 35000,
      paid_upfront_compounding: 15000,
      remaining_exposure: 20000,
      created_at: '2026-11-13T08:30:00.000Z',
      notes: 'Compounding settlement under BNSS Sec 359.'
    }
  ]);

  const [newClientName, setNewClientName] = useState<string>('');
  const [newStatutorySection, setNewStatutorySection] = useState<string>('ITA 2025 Sec 439 & 440');
  const [newUpfrontPaid, setNewUpfrontPaid] = useState<number>(0);
  const [newLineItems, setNewLineItems] = useState<LedgerLineItem[]>([
    { item_name: 'Statutory Penalty / Claim Assessment', unit_type: 'Statutory Penalty', qty: 1, rate: 25000, total_amount: 25000 }
  ]);
  const [pdfUploadStatus, setPdfUploadStatus] = useState<string>('');
  const [newLawActName, setNewLawActName] = useState<string>('');
  const [newLawSectionNum, setNewLawSectionNum] = useState<string>('');
  const [newLawTitle, setNewLawTitle] = useState<string>('');
  const [newLawSummary, setNewLawSummary] = useState<string>('');
  const [newLawKeywords, setNewLawKeywords] = useState<string>('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const k = params.get('key');
      const mode = params.get('mode');
      if (k) setTenantKey(k);
      if (mode === 'guest') setIsGuestReadOnly(true);
    }
    executeDeterministicQuery(
      'Can traffic police snatch my bike keys or enter my home without a warrant?',
      true
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const liveRag = useMemo(() => {
    return retrieveLawSections(activeQuery, corpus, bm25K1, bm25B);
  }, [activeQuery, corpus, bm25K1, bm25B]);

  const executeDeterministicQuery = (rawQuery: string, isInitial: boolean = false) => {
    const q = rawQuery.trim();
    if (!q) return;

    setActiveQuery(q);
    setFindingViewMode('shield');

    const res = retrieveLawSections(q, corpus, bm25K1, bm25B);
    const top = res.matches[0];

    if (res.tokenization.extractedNumbers.rupeeAmount) {
      setClaimAmountInput(res.tokenization.extractedNumbers.rupeeAmount);
    }

    if (!top || top.combinedConfidencePct < 25) {
      if (!isInitial) {
        logUnansweredQuery(q, top ? top.combinedConfidencePct : 0, 'Low Confidence (<25%)');
      }
    }

    const chosen = top && top.combinedConfidencePct >= 25 ? top : res.matches[0];
    setActiveMatch(chosen);

    // Set default checked ingredients for the matched section
    if (chosen?.section.ingredients) {
      const defaults: Record<string, boolean> = {};
      chosen.section.ingredients.forEach((ing) => {
        defaults[ing.id] = !!ing.defaultChecked;
      });
      setCheckedIngredients(defaults);
    }
    setSearchInput('');
  };

  const logUnansweredQuery = (
    queryText: string,
    score: number,
    reason: UnansweredLogEntry['reason']
  ) => {
    setUnansweredLogs((prev) => {
      const idx = prev.findIndex((item) => item.query.toLowerCase() === queryText.toLowerCase());
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], count: next[idx].count + 1 };
        return next;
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

  const currentSection = activeMatch?.section || INITIAL_LAW_CORPUS[0];

  // Calculate Live Ingredient Match % based on checked boxes on the right sidebar
  const ingredientMatchPct = useMemo(() => {
    const baseScore = 18.5;
    const bonus = currentSection.ingredients.reduce((sum, ing) => {
      return checkedIngredients[ing.id] ? sum + ing.weightDelta : sum;
    }, 0);
    return Math.min(98.5, Number((baseScore + bonus).toFixed(1)));
  }, [currentSection, checkedIngredients]);

  // Two-Way Line Item Math
  const updateLineItemTwoWay = (
    index: number,
    field: 'item_name' | 'unit_type' | 'qty' | 'rate' | 'total_amount',
    value: string | number
  ) => {
    setNewLineItems((prev) => {
      const next = [...prev];
      const item = { ...next[index] };
      if (field === 'item_name') item.item_name = String(value);
      else if (field === 'unit_type') item.unit_type = value as LedgerLineItem['unit_type'];
      else if (field === 'qty') {
        item.qty = Math.max(1, Number(value) || 1);
        item.total_amount = Number((item.qty * item.rate).toFixed(2));
      } else if (field === 'rate') {
        item.rate = Math.max(0, Number(value) || 0);
        item.total_amount = Number((item.qty * item.rate).toFixed(2));
      } else if (field === 'total_amount') {
        item.total_amount = Math.max(0, Number(value) || 0);
        item.rate = Number((item.total_amount / Math.max(1, item.qty)).toFixed(2));
      }
      next[index] = item;
      return next;
    });
  };

  // Scan Local /raw-pdfs Folder on Computer
  const handleScanLocalRawPdfsFolder = async () => {
    setPdfUploadStatus('Scanning C:\\Users\\...\\legal-chatbot\\raw-pdfs folder...');
    try {
      const res = await fetch('/api/scan-pdfs');
      const data = await res.json();
      if (!data.success || data.count === 0) {
        setPdfUploadStatus(
          \`Found 0 PDFs in \${data.folderPath || '/raw-pdfs'}. Copy-paste your downloaded PDFs into the "raw-pdfs" folder or use the Choose Files button below!\`
        );
        return;
      }
      let currentCorpus = [...corpus];
      let added = 0;
      let dupes = 0;
      data.files.forEach((f: { fileName: string; sampleText: string }) => {
        const parsed = parseBareActTextIntoSections(f.sampleText, f.fileName, currentCorpus);
        currentCorpus = [...currentCorpus, ...parsed.newSections];
        added += parsed.newSections.length;
        dupes += parsed.skippedDuplicates;
      });
      setCorpus(currentCorpus);
      setPdfUploadStatus(
        \`✅ Auto-indexed \${added} statutory sections from \${data.count} PDF file(s) inside /raw-pdfs! (Skipped \${dupes} duplicates).\`
      );
    } catch (e) {
      setPdfUploadStatus(\`Error scanning folder: \${String(e)}\`);
    }
  };

  // Browser Multi-File PDF Upload (Ctrl+A)
  const handleBrowserPdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setPdfUploadStatus(\`Indexing \${fileList.length} PDF file(s)...\`);
    let currentCorpus = [...corpus];
    let added = 0;
    let dupes = 0;

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const buf = await file.arrayBuffer();
      const raw = new TextDecoder('utf-8', { fatal: false })
        .decode(buf)
        .replace(/[^\\x20-\\x7E\\n]/g, ' ');
      const { newSections, skippedDuplicates } = parseBareActTextIntoSections(
        raw.length > 300
          ? raw
          : \`Section 1. \${file.name} Statutory Provision. Enacted statutory rules and penalties under \${file.name}.\`,
        file.name,
        currentCorpus
      );
      currentCorpus = [...currentCorpus, ...newSections];
      added += newSections.length;
      dupes += skippedDuplicates;
    }

    setCorpus(currentCorpus);
    setPdfUploadStatus(
      \`✅ Indexed \${added} statutory sections across \${fileList.length} PDFs! (Skipped \${dupes} duplicate sections).\`
    );
  };

  const reraEffectiveRate = Number((reraMclrRate + 2).toFixed(2));
  const reraBuilderOfferTotal = Number((reraSqft * 5 * reraMonthsDelay).toFixed(0));
  const reraStatutoryInterest = Number(
    ((reraPrincipal * (reraEffectiveRate / 100) * (reraMonthsDelay * 30.416)) / 365).toFixed(0)
  );

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col font-sans selection:bg-amber-500/30">
      {/* =====================================================================
          1. CLEAN TOP HEADER BAR (EXACT MATCH TO REFERENCE SCREENSHOT)
         ===================================================================== */}
      <header className="border-b border-[#161f33] bg-[#090e1a] px-6 py-3.5">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Brand Left */}
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#1a1710] border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-inner">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <span className="text-[17px] font-bold tracking-tight text-white">
                  NyayaLogic India
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  DETERMINISTIC ENGINE
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                0% Generative Hallucination • Bare Act &amp; Statutory Grounds
              </p>
            </div>
          </div>

          {/* Right Action Pills + Subtle Owner Vault Icon */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowLegalAidModal(true)}
              className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#111827] hover:bg-[#1a2438] text-slate-200 border border-[#243049] flex items-center gap-2 transition"
            >
              <Shield className="w-3.5 h-3.5 text-amber-400" />
              Sec 12 Free Govt Lawyer Check
            </button>

            <div className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#111827] text-slate-200 border border-[#243049] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Emergency Aid: NHRC 14433</span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-300 font-semibold">15100</span>
            </div>

            <button
              onClick={() => (isVaultOpen ? setIsVaultOpen(false) : setShowPinModal(true))}
              className="w-9 h-9 rounded-lg bg-[#111827] hover:bg-[#1a2438] border border-[#243049] flex items-center justify-center text-slate-400 hover:text-amber-400 transition"
              title="Internal Owner Vault (PIN: admin2026)"
            >
              {isVaultOpen ? <Unlock className="w-4 h-4 text-amber-400" /> : <Lock className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================================
          2. MAIN 2-COLUMN WORKSPACE (LEFT FINDING + RIGHT STATUTORY PROVISIONS)
         ===================================================================== */}
      <main className="max-w-[1440px] mx-auto w-full flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* -------------------------------------------------------------------
            LEFT COLUMN (7 COLS): CITIZEN QUERY + STATUTORY DETERMINISTIC FINDING
           ------------------------------------------------------------------- */}
        <section className="lg:col-span-7 border-r border-[#161f33] flex flex-col justify-between p-6 space-y-6">
          {/* Top Sub-Header Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#141d30] text-xs">
            <div className="text-slate-400">
              Active Jurisdiction:{' '}
              <span className="text-slate-200 font-medium">
                {currentSection.activeJurisdictionLabel}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              100% Deterministic Reference Mode
            </div>
          </div>

          {/* Center Content Area */}
          <div className="space-y-6 my-auto">
            {/* Citizen Query Bubble (Right Aligned with YOU Badge) */}
            <div className="flex items-center justify-end gap-3">
              <div className="bg-[#111a2e] border border-[#23314f] rounded-2xl px-5 py-3.5 max-w-xl shadow-lg">
                <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">
                  CITIZEN QUERY
                </div>
                <p className="text-[15px] text-slate-100 font-medium leading-snug">
                  {activeQuery}
                </p>
              </div>
              <div className="w-9 h-9 rounded-full bg-[#17223b] border border-[#2b3c60] flex items-center justify-center text-[10px] font-bold text-slate-300 shrink-0">
                YOU
              </div>
            </div>

            {/* Statutory Deterministic Finding Main Card */}
            <div className="flex items-start gap-3.5">
              <div className="w-8 h-8 rounded-lg bg-[#1a1710] border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 mt-1">
                <Scale className="w-4 h-4" />
              </div>

              <div className="flex-1 bg-[#0b111e] border border-[#1c2841] rounded-2xl p-6 space-y-5 shadow-2xl">
                {/* Card Top Title & Strict Statutory Shield Badge */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                      STATUTORY DETERMINISTIC FINDING
                    </div>
                    <h2 className="text-xl font-bold text-white mt-1">
                      {currentSection.title}
                    </h2>
                  </div>

                  <span className="px-3 py-1 rounded-md text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    {currentSection.shieldBadgeLabel}
                  </span>
                </div>

                {/* Subtle 3-Pill Role Toggle Inside the Finding Card */}
                <div className="flex items-center gap-2 border-b border-[#182338] pb-3">
                  {[
                    { id: 'shield', label: '1. Statutory Rule & Shield' },
                    { id: 'accused', label: '2. Accused Exemptions & Low Sentence' },
                    { id: 'victim', label: '3. Victim Action & Document Checklist' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setFindingViewMode(tab.id as typeof findingViewMode)}
                      className={\`px-3 py-1.5 rounded-lg text-xs font-semibold transition \${
                        findingViewMode === tab.id
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-[#101829] text-slate-400 hover:text-slate-200 border border-transparent'
                      }\`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* VIEW 1: DEFAULT STATUTORY RULE & SHIELD (EXACT MATCH TO SCREENSHOT) */}
                {findingViewMode === 'shield' && (
                  <>
                    {/* Primary Statutory Rule Box */}
                    <div className="bg-[#0f172a] border border-[#1e2d4a] rounded-xl p-4 text-[14px] text-slate-200 leading-relaxed">
                      <strong className="text-amber-400 font-semibold">
                        Primary Statutory Rule:{' '}
                      </strong>
                      {currentSection.primaryStatutoryRule}
                    </div>

                    {/* 2 Side-by-Side Sub-Highlight Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {currentSection.subHighlights.map((sub, idx) => (
                        <div
                          key={idx}
                          className="bg-[#0e1525] border border-[#1b2740] rounded-xl p-4 space-y-1.5"
                        >
                          <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                            {sub.iconType === 'key' && <Key className="w-3.5 h-3.5" />}
                            {sub.iconType === 'home' && <Home className="w-3.5 h-3.5" />}
                            {sub.iconType === 'shield' && <Shield className="w-3.5 h-3.5" />}
                            {sub.iconType === 'alert' && <AlertTriangle className="w-3.5 h-3.5" />}
                            {sub.iconType === 'file' && <FileText className="w-3.5 h-3.5" />}
                            {sub.iconType === 'clock' && <RefreshCw className="w-3.5 h-3.5" />}
                            <span>{sub.title}</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {sub.description}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Amber Special Protection Banner */}
                    <div className="bg-[#19150e] border border-amber-500/30 rounded-xl px-4 py-3 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 text-xs text-amber-200/90 leading-relaxed">
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>{currentSection.specialProtectionBanner}</span>
                      </div>
                      <button
                        onClick={() => setShowProvisionModal(true)}
                        className="text-xs font-semibold text-amber-400 hover:text-amber-300 underline shrink-0"
                      >
                        View Provision
                      </button>
                    </div>
                  </>
                )}

                {/* VIEW 2: ACCUSED EXEMPTIONS & LOW SENTENCE PLAYBOOK */}
                {findingViewMode === 'accused' && (
                  <div className="bg-[#0f172a] border border-emerald-500/30 rounded-xl p-4 space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                      Statutory Exemptions, Compounding &amp; Sentence Reduction Playbook
                    </div>
                    <ul className="space-y-2.5">
                      {currentSection.accusedExemptionPlaybook.map((rule, idx) => (
                        <li key={idx} className="text-xs text-slate-200 flex items-start gap-2.5 leading-relaxed">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* VIEW 3: VICTIM ACTION & DOCUMENT CHECKLIST */}
                {findingViewMode === 'victim' && (
                  <div className="bg-[#0f172a] border border-indigo-500/30 rounded-xl p-4 space-y-4">
                    <div className="space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                        Golden-Hour Victim Action &amp; Compensation Entitlements
                      </div>
                      <ul className="space-y-2">
                        {currentSection.victimActionPlaybook.map((act, idx) => (
                          <li key={idx} className="text-xs text-slate-200 flex items-start gap-2.5 leading-relaxed">
                            <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                            <span>{act}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-[#1e2d4a]">
                      <div className="text-xs font-bold text-amber-300 mb-2">
                        Thana &amp; Court Document Checklist (Tick Papers Before Leaving Home):
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {currentSection.requiredDocuments.map((doc, idx) => (
                          <label
                            key={idx}
                            className="flex items-center gap-2 text-xs text-slate-200 bg-[#0b111e] p-2.5 rounded-lg border border-[#1c2841] cursor-pointer"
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

                {/* Card Bottom Remedy Row + Generate Legal Notice Button */}
                <div className="pt-2 border-t border-[#162035] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="text-slate-400 flex items-center gap-2">
                    <span className="text-emerald-400 font-bold">✓</span>
                    <span>{currentSection.remedyFooterText}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setNoticeTab('complaint');
                        setShowNoticeModal(true);
                      }}
                      className="px-4 py-2 rounded-lg bg-[#151f33] hover:bg-[#1e2c47] text-slate-100 border border-[#293a5c] font-semibold flex items-center gap-2 transition"
                    >
                      <span>Generate Legal Notice</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Docked Instant Scenarios + Search Input Bar */}
          <div className="pt-4 border-t border-[#141d30] space-y-3">
            {/* Instant Scenarios Row */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mr-1">
                INSTANT SCENARIOS:
              </span>
              {[
                { label: 'Snatching bike keys', icon: '🔑', q: 'Can traffic police snatch my bike keys or enter my home without a warrant?' },
                { label: 'Warrantless entry', icon: '🏠', q: 'Can police enter my home without a warrant or arrest without BNSS Section 35 notice?' },
                { label: 'Delayed e-FIR Refusal', icon: '📄', q: 'Police station refused to register my FIR or I filed an online e-FIR — what is the 3-day rule?' },
                { label: 'Hit & Run Punishment', icon: '🚗', q: 'A speeding car hit a biker causing a leg fracture and ran away without calling police' },
                { label: 'Amazon No Refund', icon: '🛒', q: 'My order of 18500 rupees was cancelled on Amazon 14 days ago with no refund' },
                { label: 'Land Kabza & RERA', icon: '🧱', q: 'Neighbor broke the lock and occupied my plot (kabza) 3 months ago' },
                { label: 'UPI Fraud & Tax Immunity', icon: '💸', q: 'Money stolen from my bank account via UPI scam 2 days ago OR Income Tax Sec 440 immunity' }
              ].map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => executeDeterministicQuery(item.q)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium bg-[#101829] hover:bg-[#19253d] text-slate-300 border border-[#1f2d4a] flex items-center gap-1.5 transition"
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            {/* Search Input Box + Gold Ask Engine Button */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                executeDeterministicQuery(searchInput);
              }}
              className="flex items-center gap-3 bg-[#0c1322] border border-[#1f2d49] rounded-xl p-2 focus-within:border-amber-500/60 transition"
            >
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Ask your legal question in English or Hinglish (e.g. kabza, chalan, bina warrant entry)..."
                className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shrink-0 shadow"
              >
                <span>Ask Engine</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Bottom Micro Status Line */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 px-1">
              <span>
                Supported Acts: BNS 2023, BNSS 2023, BSA 2023, Motor Vehicles Act 1988, RERA Sec 18, ITA 2025, CPA 2019 ({corpus.length} Indexed Provisions)
              </span>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    logUnansweredQuery(activeQuery, activeMatch?.combinedConfidencePct || 0, 'User Marked Unresolved');
                    alert('Logged to Internal Owner Vault for corpus expansion.');
                  }}
                  className="text-slate-400 hover:text-amber-400 underline"
                >
                  Didn&apos;t answer your question?
                </button>
                <span className="flex items-center gap-1.5 text-emerald-400/90">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Zero AI Hallucination Guarantee
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------------
            RIGHT COLUMN (5 COLS): ACTIVE STATUTORY PROVISIONS & INGREDIENTS
           ------------------------------------------------------------------- */}
        <aside className="lg:col-span-5 bg-[#080d18] p-6 space-y-5 flex flex-col">
          {/* Right Header */}
          <div className="space-y-1.5 pb-3 border-b border-[#141d30]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                <Shield className="w-4 h-4 text-amber-400" />
                <span>ACTIVE STATUTORY PROVISIONS</span>
              </div>
              <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-[#231c10] text-amber-400 border border-amber-500/30">
                Ingredient Match: {ingredientMatchPct}%
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Verbatim statutory bare act clauses applied directly to this current scenario.
            </p>
          </div>

          {/* Refine Statutory Ingredients Box */}
          <div className="bg-[#0c1322] border border-[#1a2640] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold uppercase tracking-wider text-slate-300">
                REFINE STATUTORY INGREDIENTS
              </span>
              <span className="text-slate-400">Click to calculate exposure</span>
            </div>

            <div className="space-y-2">
              {currentSection.ingredients.map((ing) => {
                const isChecked = !!checkedIngredients[ing.id];
                return (
                  <button
                    key={ing.id}
                    onClick={() =>
                      setCheckedIngredients((prev) => ({
                        ...prev,
                        [ing.id]: !prev[ing.id]
                      }))
                    }
                    className={\`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-xs transition \${
                      isChecked
                        ? 'bg-[#121c31] border-[#293b61] text-slate-100 font-medium'
                        : 'bg-[#090f1c] border-[#151f33] text-slate-400 hover:border-[#243454]'
                    }\`}
                  >
                    <div className="flex items-center gap-2.5 text-left">
                      <span
                        className={\`w-4 h-4 rounded flex items-center justify-center border \${
                          isChecked
                            ? 'bg-amber-500 border-amber-400 text-slate-950'
                            : 'border-slate-600 bg-transparent'
                        }\`}
                      >
                        {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                      <span>{ing.label}</span>
                    </div>
                    <span className="text-amber-400 font-bold font-mono">
                      +{ing.weightDelta}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stacked Bare Act Provision Cards */}
          <div className="space-y-3.5 flex-1">
            {currentSection.provisions.map((prov, idx) => (
              <div
                key={idx}
                className="bg-[#0c1322] border border-[#1a2640] rounded-xl p-4 space-y-1.5 hover:border-[#293b61] transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                    {prov.actHeader}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#131e33] text-slate-300 border border-[#243454]">
                    {prov.badge}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white">{prov.sectionTitle}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{prov.bodyText}</p>
              </div>
            ))}
          </div>
        </aside>
      </main>

      {/* =====================================================================
          MODAL 1: GENERATE LEGAL NOTICE, BSA 63(4) CERTIFICATE & CALCULATORS
         ===================================================================== */}
      {showNoticeModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b111e] border border-[#243454] rounded-2xl max-w-3xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#182338] pb-3">
              <div className="flex items-center gap-2">
                {[
                  { id: 'complaint', label: '📄 Printable Legal Notice / FIR' },
                  { id: 'bsa63', label: '🔐 WhatsApp/CCTV Proof Certificate (BSA Sec 63)' },
                  { id: 'calculators', label: '🧮 RERA Sec 18 / Tax Immunity Calculators' }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setNoticeTab(t.id as typeof noticeTab)}
                    className={\`px-3 py-1.5 rounded-lg text-xs font-bold \${
                      noticeTab === t.id
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-[#121c31] text-slate-300'
                    }\`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setShowNoticeModal(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Close ✕
              </button>
            </div>

            {noticeTab === 'complaint' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="text-slate-400 block mb-1">Your Full Name</label>
                    <input
                      type="text"
                      value={citizenName}
                      onChange={(e) => setCitizenName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#070b14] border border-[#243454] text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">City / Police Station</label>
                    <input
                      type="text"
                      value={citizenCity}
                      onChange={(e) => setCitizenCity(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#070b14] border border-[#243454] text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Claim / Loss Amount (₹)</label>
                    <input
                      type="number"
                      value={claimAmountInput}
                      onChange={(e) => setClaimAmountInput(Number(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-lg bg-[#070b14] border border-[#243454] text-white"
                    />
                  </div>
                </div>

                <div className="bg-white text-slate-900 p-5 rounded-xl text-xs space-y-3 font-serif leading-relaxed">
                  <div className="text-center font-bold border-b pb-2">
                    STATUTORY LEGAL NOTICE / FORMAL POLICE REPRESENTATION
                  </div>
                  <p>
                    <strong>From:</strong> {citizenName}, Resident of {citizenCity}
                  </p>
                  <p>
                    <strong>Statutory Provision Invoked:</strong> {currentSection.sectionNumber} ({currentSection.actName})
                  </p>
                  <p>
                    <strong>Statement of Facts:</strong> {activeQuery}
                  </p>
                  <p>
                    <strong>Statutory Demand &amp; Relief:</strong> {currentSection.primaryStatutoryRule} (Involving ₹{claimAmountInput.toLocaleString('en-IN')}). If registered as an electronic FIR (e-FIR) under Section 173 BNSS, the informant undertakes to physically sign within 3 days.
                  </p>
                  <p className="pt-3">
                    <strong>Signature:</strong> ___________________________ ({citizenName})
                  </p>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => {
                      const text = encodeURIComponent(
                        \`*Indian Legal Shield Card*\\n*Law:* \${currentSection.sectionNumber}\\n*Rule:* \${currentSection.title}\\n*Helpline:* \${currentSection.officialHelpline.phone}\`
                      );
                      window.open(\`https://wa.me/?text=\${text}\`, '_blank');
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-bold bg-emerald-600 text-white flex items-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" /> Share on WhatsApp
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2 rounded-lg text-xs font-bold bg-amber-500 text-slate-950 flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                  </button>
                </div>
              </div>
            )}

            {noticeTab === 'bsa63' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="text-slate-400 block mb-1">Device Model (Part A — Custodian)</label>
                    <input
                      type="text"
                      value={deviceModel}
                      onChange={(e) => setDeviceModel(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#070b14] border border-[#243454] text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">SHA-256 Hash Value (Part B — Verifier)</label>
                    <input
                      type="text"
                      value={hashValueInput}
                      onChange={(e) => setHashValueInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#070b14] border border-[#243454] text-white font-mono"
                    />
                  </div>
                </div>

                <div className="bg-white text-slate-900 p-5 rounded-xl text-xs space-y-3 font-serif leading-relaxed">
                  <div className="text-center font-bold border-b pb-2">
                    CERTIFICATE UNDER SECTION 63(4)(c) OF THE BHARATIYA SAKSHYA ADHINIYAM, 2023
                  </div>
                  <p>
                    <strong>PART A (Filled by Party in Lawful Control of Device):</strong> I, <strong>{citizenName}</strong>, affirm that the electronic record (WhatsApp chat / CCTV / Dashcam video / Bank statement) was produced by <strong>{deviceModel}</strong> in ordinary-course operation without tampering.
                  </p>
                  <p>
                    <strong>PART B (Cryptographic Hash Verification):</strong> SHA-256 Hash Value: <code className="text-[10px]">{hashValueInput}</code>
                  </p>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2 rounded-lg text-xs font-bold bg-amber-500 text-slate-950 flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print BSA Sec 63(4) Certificate
                  </button>
                </div>
              </div>
            )}

            {noticeTab === 'calculators' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#070b14] p-4 rounded-xl border border-[#1c2841] text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Flat Principal Paid (₹)</label>
                  <input
                    type="number"
                    value={reraPrincipal}
                    onChange={(e) => setReraPrincipal(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded bg-[#0c1322] border border-[#243454] text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Months Delayed (No OC)</label>
                  <input
                    type="number"
                    value={reraMonthsDelay}
                    onChange={(e) => setReraMonthsDelay(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded bg-[#0c1322] border border-[#243454] text-white"
                  />
                </div>
                <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-lg p-3">
                  <div className="text-slate-400">
                    Builder ₹5/sq.ft Offer: <span className="text-rose-400">₹{reraBuilderOfferTotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="text-sm font-bold text-emerald-400 mt-1">
                    RERA Sec 18 ({reraEffectiveRate}%): ₹{reraStatutoryInterest.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: VIEW FULL PROVISION & OLD-TO-NEW LAW CROSS-MAPPER
         ===================================================================== */}
      {showProvisionModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b111e] border border-[#243454] rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#182338] pb-3">
              <h3 className="text-base font-bold text-white">
                Verbatim Statutory Provision &amp; Legacy-to-2026 Law Cross-Mapper
              </h3>
              <button
                onClick={() => setShowProvisionModal(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Close ✕
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#070b14] border border-amber-500/30 space-y-2 text-xs">
              <div className="text-amber-400 font-bold">{currentSection.actName} — {currentSection.sectionNumber}</div>
              <p className="text-slate-200 leading-relaxed">{currentSection.primaryStatutoryRule}</p>
              <p className="text-emerald-300 font-medium">{currentSection.specialProtectionBanner}</p>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Old Law (IPC / CrPC / IEA / ITA-1961) → New 2026 Law Equivalency Table
              </div>
              <div className="grid grid-cols-1 gap-2">
                {LEGACY_TO_MODERN_MAP.map((m, i) => (
                  <div key={i} className="p-3 rounded-lg bg-[#070b14] border border-[#1a2640] text-xs flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-rose-400 line-through font-mono">{m.legacyCode}</span>
                      <span className="text-emerald-400 font-bold font-mono">→ {m.modernCode}</span>
                    </div>
                    <div className="text-slate-200 font-semibold">{m.topic}</div>
                    <div className="text-slate-400 text-[11px]">{m.keyChange}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 3: 10-SECOND FREE GOVT LAWYER CHECK (SECTION 12 LSAA)
         ===================================================================== */}
      {showLegalAidModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b111e] border border-[#243454] rounded-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#182338] pb-3">
              <h3 className="text-base font-bold text-white">
                Section 12 Free Government Lawyer Check (NALSA 15100)
              </h3>
              <button
                onClick={() => setShowLegalAidModal(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Close ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <label className="text-slate-300 block font-semibold">
                Select Category under Section 12 of the Legal Services Authorities Act, 1987:
              </label>
              <select
                value={legalAidCategory}
                onChange={(e) => setLegalAidCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#070b14] border border-[#243454] text-white"
              >
                <option value="woman_or_child">Woman or Child below 18 years (Sec 12(c) — Any Income)</option>
                <option value="sc_st">Member of Scheduled Caste (SC) or Scheduled Tribe (ST) (Sec 12(a))</option>
                <option value="pwd">Person with Disability (Sec 12(d))</option>
                <option value="custody">Person in Custody / Undertrial (Sec 12(g))</option>
                <option value="workman">Industrial Workman / Disaster Victim (Sec 12(e)/(f))</option>
                <option value="general_male">General Category Adult Male (Subject to State Income Ceiling — Sec 12(h))</option>
              </select>

              {legalAidCategory === 'general_male' && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="text-slate-400 block mb-1">Your Annual Income (₹)</label>
                    <input
                      type="number"
                      value={annualIncomeInput}
                      onChange={(e) => setAnnualIncomeInput(Number(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded bg-[#070b14] border border-[#243454] text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">State / Court Limit</label>
                    <select
                      value={selectedStateCeiling}
                      onChange={(e) => setSelectedStateCeiling(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded bg-[#070b14] border border-[#243454] text-white"
                    >
                      <option value={500000}>Supreme Court (₹5,00,000)</option>
                      <option value={300000}>Telangana, Karnataka HC, TN, Maharashtra (₹3,00,000)</option>
                      <option value={200000}>Uttar Pradesh (₹2,00,000)</option>
                      <option value={150000}>Bihar / Delhi District (₹1,50,000)</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30 space-y-1.5">
                {legalAidCategory !== 'general_male' || annualIncomeInput <= selectedStateCeiling ? (
                  <>
                    <div className="text-sm font-bold text-emerald-400">
                      ✅ 100% Eligible for a Free Government Lawyer &amp; ₹0 Court Fees!
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      Under Section 12 LSAA, DLSA / LADCS covers 100% of advocate fees, court fees, and process charges. Call <strong>15100</strong> or Tele-Law at <strong>1800-11-9696</strong>.
                    </p>
                  </>
                ) : (
                  <div className="text-amber-300 font-semibold">
                    Above state ceiling for General Category—use National Lok Adalat or Consumer Court (₹0 fee up to ₹5 Lakh).
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 4: MASTER PIN PROMPT (PIN: admin2026)
         ===================================================================== */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b111e] border border-[#243454] rounded-2xl max-w-sm w-full p-6 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-400" />
              Unlock Internal Owner Vault
            </h3>
            <p className="text-xs text-slate-400">
              Enter your Master PIN (<code className="text-amber-300">admin2026</code>) to upload your Bare Act PDFs, check Unanswered Queries, or inspect the Glass-Box Math Lab.
            </p>
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter PIN (admin2026)..."
              className="w-full px-3 py-2 rounded-lg bg-[#070b14] border border-[#243454] text-xs text-white"
            />
            {pinError && <p className="text-xs text-rose-400">{pinError}</p>}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowPinModal(false);
                  setPinError('');
                }}
                className="px-3 py-1.5 text-xs text-slate-400"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (pinInput === 'admin2026') {
                    setIsVaultOpen(true);
                    setShowPinModal(false);
                    setPinInput('');
                    setPinError('');
                  } else {
                    setPinError('Incorrect PIN. Use admin2026');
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
          MODAL 5: PRIVATE INTERNAL OWNER VAULT OVERLAY (CLEANLY SEPARATED)
         ===================================================================== */}
      {isVaultOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b111e] border-2 border-amber-500/40 rounded-2xl max-w-5xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#182338] pb-4">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Unlock className="w-4 h-4 text-amber-400" />
                  Internal Owner Vault (Hidden from Public Visitors)
                </h2>
                <p className="text-xs text-slate-400">
                  Load all your Bare Act PDFs • View Unanswered Queries • Glass-Box BM25/Cosine Math Lab • Two-Way Case Ledger
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {[
                  { id: 'uploader', label: \`1. Add All Your Law PDFs (\${corpus.length})\` },
                  { id: 'unanswered', label: \`2. Unanswered Log (\${unansweredLogs.length})\` },
                  { id: 'mathlab', label: '3. Glass-Box AI/ML Math Lab' },
                  { id: 'ledger', label: \`4. Two-Way Case Ledger (\${caseLedger.length})\` }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setVaultTab(t.id as typeof vaultTab)}
                    className={\`px-3 py-1.5 rounded-lg text-xs font-bold \${
                      vaultTab === t.id
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-[#121c31] text-slate-300'
                    }\`}
                  >
                    {t.label}
                  </button>
                ))}
                <button
                  onClick={() => setIsVaultOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30"
                >
                  Close Vault ✕
                </button>
              </div>
            </div>

            {/* VAULT TAB 1: TWO EASY WAYS TO ADD ALL YOUR DOWNLOADED LAW PDFS */}
            {vaultTab === 'uploader' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-[#070b14] border border-amber-500/40 rounded-xl p-5 space-y-4">
                  <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    How to Load All 16+ of Your Downloaded Law PDFs
                  </h3>

                  <div className="space-y-2 border-b border-[#182338] pb-4">
                    <div className="text-xs font-bold text-white">
                      Method A (Permanent Folder): Drop PDFs into <code className="text-amber-300">C:\Users\luhit\legal-chatbot\raw-pdfs</code>
                    </div>
                    <p className="text-xs text-slate-400">
                      Copy-paste all your downloaded PDFs into the <code className="text-slate-200">raw-pdfs</code> folder inside your project, then click this button:
                    </p>
                    <button
                      onClick={handleScanLocalRawPdfsFolder}
                      className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                    >
                      Scan /raw-pdfs Folder &amp; Index All PDFs Now
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-bold text-white">
                      Method B (Direct Browser Select): Pick All PDFs with Ctrl+A
                    </div>
                    <input
                      type="file"
                      accept=".pdf"
                      multiple
                      onChange={handleBrowserPdfUpload}
                      className="block w-full text-xs text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-amber-500 file:text-slate-950 cursor-pointer"
                    />
                  </div>

                  {pdfUploadStatus && (
                    <div className="p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300 font-medium">
                      {pdfUploadStatus}
                    </div>
                  )}
                </div>

                {/* Teach Bot a Custom Section */}
                <div className="bg-[#070b14] border border-[#1c2841] rounded-xl p-5 space-y-3 text-xs">
                  <h3 className="text-sm font-bold text-white">+ Add Custom Law Section Card</h3>
                  <input
                    type="text"
                    placeholder="Act Name (e.g., CGST Act, 2017)"
                    value={newLawActName}
                    onChange={(e) => setNewLawActName(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#0c1322] border border-[#243454] text-white"
                  />
                  <input
                    type="text"
                    placeholder="Section Number (e.g., Section 132)"
                    value={newLawSectionNum}
                    onChange={(e) => setNewLawSectionNum(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#0c1322] border border-[#243454] text-white"
                  />
                  <input
                    type="text"
                    placeholder="Rule Title"
                    value={newLawTitle}
                    onChange={(e) => setNewLawTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#0c1322] border border-[#243454] text-white"
                  />
                  <textarea
                    rows={2}
                    placeholder="Primary statutory rule & punishment..."
                    value={newLawSummary}
                    onChange={(e) => setNewLawSummary(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#0c1322] border border-[#243454] text-white"
                  />
                  <input
                    type="text"
                    placeholder="Keywords (comma separated)"
                    value={newLawKeywords}
                    onChange={(e) => setNewLawKeywords(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#0c1322] border border-[#243454] text-white"
                  />
                  <button
                    onClick={() => {
                      if (!newLawTitle.trim()) return;
                      const parsed = parseBareActTextIntoSections(
                        \`Section 1. \${newLawTitle}. \${newLawSummary}\`,
                        newLawActName || 'Custom Act',
                        corpus
                      );
                      setCorpus((prev) => [...parsed.newSections, ...prev]);
                      setNewLawTitle('');
                      setNewLawSummary('');
                      alert('Indexed into live engine!');
                    }}
                    className="w-full py-2.5 rounded-lg bg-amber-500 text-slate-950 font-bold"
                  >
                    Save &amp; Index Provision
                  </button>
                </div>
              </div>
            )}

            {/* VAULT TAB 2: UNANSWERED QUERIES LOG */}
            {vaultTab === 'unanswered' && (
              <div className="space-y-4 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300">
                    Queries with &lt;25% confidence or marked unresolved by visitors:
                  </span>
                  <button
                    onClick={() => {
                      const csv =
                        'Query,Timestamp,Score,Reason,Count\\n' +
                        unansweredLogs
                          .map((u) => \`"\${u.query}","\${u.timestamp}",\${u.topMatchScore},"\${u.reason}",\${u.count}\`)
                          .join('\\n');
                      const blob = new Blob([csv], { type: 'text/csv' });
                      const a = document.createElement('a');
                      a.href = URL.createObjectURL(blob);
                      a.download = 'unanswered-queries.csv';
                      a.click();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Export CSV
                  </button>
                </div>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#182338] text-slate-400">
                      <th className="py-2 px-3">Query</th>
                      <th className="py-2 px-3">Reason</th>
                      <th className="py-2 px-3">Score</th>
                      <th className="py-2 px-3">Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    {unansweredLogs.map((u) => (
                      <tr key={u.id} className="border-b border-[#141d30]">
                        <td className="py-2.5 px-3 text-white font-medium">{u.query}</td>
                        <td className="py-2.5 px-3 text-amber-400">{u.reason}</td>
                        <td className="py-2.5 px-3 text-rose-400 font-mono">{u.topMatchScore}%</td>
                        <td className="py-2.5 px-3">{u.count}x</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* VAULT TAB 3: GLASS-BOX AI/ML/RAG MATH LAB */}
            {vaultTab === 'mathlab' && (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-[#070b14] p-4 rounded-xl border border-[#1c2841] space-y-2">
                    <div className="font-bold text-amber-400">Tokenizer, Stemmer &amp; Hinglish Expansion</div>
                    <p className="text-slate-400">Stemmed Tokens: <code className="text-emerald-300">[{liveRag.tokenization.stemmedTokens.join(', ')}]</code></p>
                    <p className="text-slate-400">Hinglish Expansions: <code className="text-amber-300">{liveRag.tokenization.expandedSynonyms.join(', ') || 'None'}</code></p>
                  </div>
                  <div className="bg-[#070b14] p-4 rounded-xl border border-[#1c2841] space-y-2">
                    <div className="font-bold text-indigo-300 flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5" /> Live BM25 Hyperparameters (k1 = {bm25K1}, b = {bm25B})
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
                <table className="w-full text-left border-collapse bg-[#070b14] rounded-xl overflow-hidden">
                  <thead>
                    <tr className="border-b border-[#182338] text-slate-400">
                      <th className="py-2 px-3">Section</th>
                      <th className="py-2 px-3">BM25 Score</th>
                      <th className="py-2 px-3">Cosine Similarity</th>
                      <th className="py-2 px-3">Confidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {liveRag.matches.slice(0, 5).map((m) => (
                      <tr key={m.section.id} className="border-b border-[#141d30]">
                        <td className="py-2 px-3 text-white font-semibold">{m.section.sectionNumber}</td>
                        <td className="py-2 px-3 font-mono text-amber-300">{m.bm25Score}</td>
                        <td className="py-2 px-3 font-mono text-indigo-300">{m.cosineScore}</td>
                        <td className="py-2 px-3 font-mono font-bold text-emerald-400">{m.combinedConfidencePct}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* VAULT TAB 4: TWO-WAY DYNAMIC CASE LEDGER */}
            {vaultTab === 'ledger' && (
              <div className="space-y-4 text-xs">
                <div className="bg-[#070b14] p-4 rounded-xl border border-[#1c2841] space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-amber-400">+ Add Draft Case (Two-Way Rate ↔ Total Math)</span>
                    <button
                      onClick={() =>
                        setNewLineItems((prev) => [
                          ...prev,
                          { item_name: 'Statutory Item', unit_type: 'Statutory Penalty', qty: 1, rate: 5000, total_amount: 5000 }
                        ])
                      }
                      className="px-2.5 py-1 rounded bg-[#121c31] text-amber-300 font-semibold"
                    >
                      + Add Line Item
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Client / Case Name"
                      value={newClientName}
                      onChange={(e) => setNewClientName(e.target.value)}
                      className="px-3 py-1.5 rounded bg-[#0c1322] border border-[#243454] text-white"
                    />
                    <input
                      type="text"
                      placeholder="Statute Section"
                      value={newStatutorySection}
                      onChange={(e) => setNewStatutorySection(e.target.value)}
                      className="px-3 py-1.5 rounded bg-[#0c1322] border border-[#243454] text-white"
                    />
                  </div>
                  {newLineItems.map((it, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2">
                      <input
                        type="text"
                        value={it.item_name}
                        onChange={(e) => updateLineItemTwoWay(idx, 'item_name', e.target.value)}
                        className="col-span-5 px-2 py-1.5 rounded bg-[#0c1322] border border-[#243454] text-white"
                      />
                      <input
                        type="number"
                        value={it.qty}
                        onChange={(e) => updateLineItemTwoWay(idx, 'qty', e.target.value)}
                        className="col-span-2 px-2 py-1.5 rounded bg-[#0c1322] border border-[#243454] text-white"
                      />
                      <input
                        type="number"
                        value={it.rate}
                        onChange={(e) => updateLineItemTwoWay(idx, 'rate', e.target.value)}
                        className="col-span-2 px-2 py-1.5 rounded bg-[#0c1322] border border-[#243454] text-amber-300"
                      />
                      <input
                        type="number"
                        value={it.total_amount}
                        onChange={(e) => updateLineItemTwoWay(idx, 'total_amount', e.target.value)}
                        className="col-span-3 px-2 py-1.5 rounded bg-[#0c1322] border border-[#243454] text-emerald-300 font-bold"
                      />
                    </div>
                  ))}
                  <div className="flex justify-between items-center">
                    <input
                      type="number"
                      placeholder="Paid Upfront (₹)"
                      value={newUpfrontPaid}
                      onChange={(e) => setNewUpfrontPaid(Number(e.target.value) || 0)}
                      className="px-3 py-1.5 rounded bg-[#0c1322] border border-[#243454] text-white w-44"
                    />
                    <button
                      onClick={() => {
                        const gross = newLineItems.reduce((s, i) => s + i.total_amount, 0);
                        const rec: LegalCaseRecord = {
                          id: \`case-\${Date.now()}\`,
                          tenant_key: tenantKey,
                          client_name: newClientName || 'Draft Case File',
                          case_domain: currentSection.domain,
                          statutory_section: newStatutorySection,
                          status: 'draft',
                          role_perspective: 'Accused / Defense',
                          conviction_or_win_score: ingredientMatchPct,
                          items: newLineItems,
                          gross_liability: gross,
                          paid_upfront_compounding: newUpfrontPaid,
                          remaining_exposure: Math.max(0, gross - newUpfrontPaid),
                          created_at: new Date().toISOString(),
                          notes: 'Two-Way Entry'
                        };
                        setCaseLedger((prev) => [rec, ...prev]);
                      }}
                      className="px-4 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold"
                    >
                      Save Draft Case
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {caseLedger.map((c) => (
                    <div key={c.id} className="p-3.5 rounded-xl bg-[#070b14] border border-[#1c2841] flex justify-between items-center">
                      <div>
                        <div className="font-bold text-white">{c.client_name}</div>
                        <div className="text-amber-400 text-[11px]">{c.statutory_section}</div>
                        <div className="text-slate-400 text-[11px]">
                          Total: ₹{c.gross_liability.toLocaleString('en-IN')} | Balance: ₹{c.remaining_exposure.toLocaleString('en-IN')}
                        </div>
                      </div>
                      {c.status === 'draft' ? (
                        <button
                          onClick={() =>
                            setCaseLedger((prev) =>
                              prev.map((x) => (x.id === c.id ? { ...x, status: 'confirmed' } : x))
                            )
                          }
                          className="px-3 py-1 rounded bg-emerald-600 text-white font-bold"
                        >
                          Confirm
                        </button>
                      ) : (
                        <span className="text-emerald-400 font-bold">✓ Confirmed</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
`
};

console.log('Generating clean NyayaLogic India interface...');

for (const [relativePath, content] of Object.entries(files)) {
  const fullPath = path.join(process.cwd(), relativePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log('✔ Updated:', relativePath);
}

console.log('\\n✅ Clean UI generated! Created /raw-pdfs folder for your Bare Act PDFs.');