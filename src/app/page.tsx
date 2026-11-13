'use client';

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
      id: `u-${Date.now()}`,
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
        id: `b-${Date.now() + 1}`,
        sender: 'bot',
        text: `I did not find a high-confidence statutory section (Match Score: ${best ? best.combinedConfidencePct : 0}% < 25% threshold) in the currently indexed Acts for that exact query. Try rephrasing with key facts (e.g., "bike accident", "land kabza", "Amazon refund", "UPI fraud", "builder delay") or call the NALSA Free Legal Aid Helpline at 15100.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        confidencePct: best ? best.combinedConfidencePct : 0
      };
      setMessages((prev) => (isInitial ? [userMsg, fallbackMsg] : [...prev, userMsg, fallbackMsg]));
      setChatInput('');
      return;
    }

    setActiveMatch(best);
    const botMsg: ChatMessage = {
      id: `b-${Date.now() + 1}`,
      sender: 'bot',
      text: `Matched ${best.section.actName} — ${best.section.sectionNumber} (${best.combinedConfidencePct}% Deterministic Match). Select your role tab below or answer the statutory ingredient questions to compute exact legal exposure.`,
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

    setPdfUploadStatus(`Processing ${fileList.length} PDF file(s) with Regex Section Splitter & Auto-Deduplicator...`);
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
        const readableText = rawDecoded.replace(/[^\x20-\x7E\n]/g, ' ');

        const { newSections, skippedDuplicates } = parseBareActTextIntoSections(
          readableText.length > 300 ? readableText : `Section 1. ${file.name} Statutory Provision. Whoever contravenes any provision of ${file.name} shall be subject to statutory penalty and remedies under Indian law.`,
          file.name,
          currentCorpus
        );

        currentCorpus = [...currentCorpus, ...newSections];
        addedCount += newSections.length;
        duplicateCount += skippedDuplicates;
      } catch {
        // Fallback section card for encrypted/scanned PDFs so no file is dropped
        const fallbackSection: LawSection = {
          id: `pdf-${Date.now()}-${i}`,
          actName: file.name.replace(/\.pdf$/i, ''),
          sectionNumber: 'Indexed Whole Act PDF',
          legacyReference: 'Official India Code Bare Act PDF',
          title: `${file.name.replace(/\.pdf$/i, '')} — Indexed Statutory Document`,
          domain: 'Police, Arrest & Bail Rights',
          isCriminal: false,
          cognizable: 'Civil / N/A',
          bailable: 'Bailable',
          compoundable: 'As per statutory schedule',
          maxPunishment: 'Refer to specific section schedule',
          maxFineNumeric: 10000,
          limitationDays: 90,
          limitationLabel: 'Statutory Limitation Window',
          verbatimSummary: `Indexed official Bare Act PDF (${file.name}, ${Math.round(file.size / 1024)} KB) into the local TF-IDF / BM25 vector store.`,
          accusedExemptionPlaybook: ['Verify statutory notice and general exception clauses.'],
          victimActionPlaybook: ['File formal representation or call 15100 for free legal aid.'],
          requiredDocuments: ['Certified copy of relevant records'],
          officialHelpline: { name: 'NALSA Free Legal Aid', phone: '15100', portal: 'https://indiacode.nic.in' },
          keywords: file.name.toLowerCase().replace(/[^a-z0-9]/g, ' ').split(/\s+/).filter(Boolean),
          decisionTree: []
        };
        currentCorpus.push(fallbackSection);
        addedCount += 1;
      }
    }

    setCorpus(currentCorpus);
    setPdfUploadStatus(`Indexed ${addedCount} new law sections across ${fileList.length} file(s)! (Auto-skipped ${duplicateCount} duplicate sections).`);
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
    const header = 'ID,Query,Timestamp,TopMatchScorePct,Reason,AskCount\n';
    const rows = unansweredLogs
      .map((u) => `"${u.id}","${u.query.replace(/"/g, '""')}","${u.timestamp}",${u.topMatchScore},"${u.reason}",${u.count}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `unanswered-legal-queries-${tenantKey}.csv`;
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
                    className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                      calcMode === tab.id ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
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
                      : `Payable Total with 50% Penalty: ₹${Math.round(evadedTaxBase * 1.5).toLocaleString('en-IN')}`}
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
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[92%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-amber-500 text-slate-950 font-medium'
                      : 'bg-slate-800/90 text-slate-100 border border-slate-700'
                  }`}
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
                            className={`text-[10px] px-2 py-0.5 rounded border transition ${
                              activeMatch?.section.id === m.section.id
                                ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-semibold'
                                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                            }`}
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
                            className={`text-left px-3 py-2 rounded-lg text-xs border transition ${
                              isPicked
                                ? 'bg-amber-500/20 border-amber-400 text-white font-semibold'
                                : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span>{opt.label}</span>
                              <span
                                className={`text-[10px] font-bold ${
                                  opt.scoreDelta >= 0 ? 'text-amber-300' : 'text-emerald-300'
                                }`}
                              >
                                {opt.scoreDelta >= 0 ? `+${opt.scoreDelta}%` : `${opt.scoreDelta}%`}
                              </span>
                            </div>
                            {isPicked && (
                              <p className="text-[11px] text-amber-200/90 mt-1 font-normal">
                                → {opt.explanation} {opt.exemptionNote ? `(${opt.exemptionNote})` : ''}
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
                  className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                    currentSection.isCriminal
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  }`}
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
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${
                    liveRagAnalysis.tokenization.extractedNumbers.daysElapsed <= currentSection.limitationDays
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  }`}
                >
                  {liveRagAnalysis.tokenization.extractedNumbers.daysElapsed <= currentSection.limitationDays
                    ? `✅ Inside Window (${currentSection.limitationDays - liveRagAnalysis.tokenization.extractedNumbers.daysElapsed} Days Left)`
                    : `⚠️ Window Expired (${liveRagAnalysis.tokenization.extractedNumbers.daysElapsed}d > ${currentSection.limitationDays}d limit)`}
                </span>
              )}
            </div>

            {/* 3-PLAYBOOK ROLE SWITCHER TABS */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <button
                onClick={() => setActivePlaybookTab('punishment')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border text-center transition ${
                  activePlaybookTab === 'punishment'
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                }`}
              >
                ⚖️ 1. Punishment & Law Rule
              </button>
              <button
                onClick={() => setActivePlaybookTab('accused')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border text-center transition ${
                  activePlaybookTab === 'accused'
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                }`}
              >
                🛡️ 2. Accused: Exemption & Low Sentence
              </button>
              <button
                onClick={() => setActivePlaybookTab('victim')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border text-center transition ${
                  activePlaybookTab === 'victim'
                    ? 'bg-indigo-500 text-white border-indigo-400 shadow'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                }`}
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
                      style={{ width: `${computedIngredientScore}%` }}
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
                      `⚖️ *Indian Pocket Law Card*\n*Law:* ${currentSection.actName} (${currentSection.sectionNumber})\n*Rule:* ${currentSection.title}\n*Max Exposure:* ${currentSection.maxPunishment}\n*Verified Helpline:* ${currentSection.officialHelpline.phone}`
                    );
                    window.open(`https://wa.me/?text=${shareText}`, '_blank');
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
                  { id: 'unanswered', label: `1. Unanswered & Drop-Off Log (${unansweredLogs.length})` },
                  { id: 'mathlab', label: '2. Glass-Box RAG & ML Math Lab' },
                  { id: 'ledger', label: `3. Draft Case Inbox & Two-Way Ledger (${caseLedger.length})` },
                  { id: 'uploader', label: `4. Master PDF Uploader (${corpus.length} Sections)` }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setVaultTab(t.id as typeof vaultTab)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      vaultTab === t.id
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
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
                            {m.matchedTerms.map((t) => `${t.term} (${t.termWeight})`).join(', ') || '0 overlap'}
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
                      className={`p-4 rounded-xl border space-y-3 ${
                        rec.status === 'draft'
                          ? 'bg-amber-950/20 border-amber-500/40'
                          : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            rec.status === 'draft'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          }`}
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
                          id: `custom-${Date.now()}`,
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
                    id: `case-${Date.now()}`,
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
