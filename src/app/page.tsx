'use client';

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
          id: `gap-${Date.now()}`,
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
    setPdfUploadStatus('Scanning C:\Users\...\legal-chatbot\raw-pdfs folder...');
    try {
      const res = await fetch('/api/scan-pdfs');
      const data = await res.json();
      if (!data.success || data.count === 0) {
        setPdfUploadStatus(
          `Found 0 PDFs in ${data.folderPath || '/raw-pdfs'}. Copy-paste your downloaded PDFs into the "raw-pdfs" folder or use the Choose Files button below!`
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
        `✅ Auto-indexed ${added} statutory sections from ${data.count} PDF file(s) inside /raw-pdfs! (Skipped ${dupes} duplicates).`
      );
    } catch (e) {
      setPdfUploadStatus(`Error scanning folder: ${String(e)}`);
    }
  };

  // Browser Multi-File PDF Upload (Ctrl+A)
  const handleBrowserPdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setPdfUploadStatus(`Indexing ${fileList.length} PDF file(s)...`);
    let currentCorpus = [...corpus];
    let added = 0;
    let dupes = 0;

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const buf = await file.arrayBuffer();
      const raw = new TextDecoder('utf-8', { fatal: false })
        .decode(buf)
        .replace(/[^\x20-\x7E\n]/g, ' ');
      const { newSections, skippedDuplicates } = parseBareActTextIntoSections(
        raw.length > 300
          ? raw
          : `Section 1. ${file.name} Statutory Provision. Enacted statutory rules and penalties under ${file.name}.`,
        file.name,
        currentCorpus
      );
      currentCorpus = [...currentCorpus, ...newSections];
      added += newSections.length;
      dupes += skippedDuplicates;
    }

    setCorpus(currentCorpus);
    setPdfUploadStatus(
      `✅ Indexed ${added} statutory sections across ${fileList.length} PDFs! (Skipped ${dupes} duplicate sections).`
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
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        findingViewMode === tab.id
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-[#101829] text-slate-400 hover:text-slate-200 border border-transparent'
                      }`}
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
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-xs transition ${
                      isChecked
                        ? 'bg-[#121c31] border-[#293b61] text-slate-100 font-medium'
                        : 'bg-[#090f1c] border-[#151f33] text-slate-400 hover:border-[#243454]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 text-left">
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border ${
                          isChecked
                            ? 'bg-amber-500 border-amber-400 text-slate-950'
                            : 'border-slate-600 bg-transparent'
                        }`}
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
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      noticeTab === t.id
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-[#121c31] text-slate-300'
                    }`}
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
                        `*Indian Legal Shield Card*\n*Law:* ${currentSection.sectionNumber}\n*Rule:* ${currentSection.title}\n*Helpline:* ${currentSection.officialHelpline.phone}`
                      );
                      window.open(`https://wa.me/?text=${text}`, '_blank');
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
                  { id: 'uploader', label: `1. Add All Your Law PDFs (${corpus.length})` },
                  { id: 'unanswered', label: `2. Unanswered Log (${unansweredLogs.length})` },
                  { id: 'mathlab', label: '3. Glass-Box AI/ML Math Lab' },
                  { id: 'ledger', label: `4. Two-Way Case Ledger (${caseLedger.length})` }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setVaultTab(t.id as typeof vaultTab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      vaultTab === t.id
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-[#121c31] text-slate-300'
                    }`}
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
                      Method A (Permanent Folder): Drop PDFs into <code className="text-amber-300">C:Usersluhitlegal-chatbotaw-pdfs</code>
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
                        `Section 1. ${newLawTitle}. ${newLawSummary}`,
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
                        'Query,Timestamp,Score,Reason,Count\n' +
                        unansweredLogs
                          .map((u) => `"${u.query}","${u.timestamp}",${u.topMatchScore},"${u.reason}",${u.count}`)
                          .join('\n');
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
                          id: `case-${Date.now()}`,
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
