import { NextRequest, NextResponse } from 'next/server';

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
      id: `case-${Date.now()}`,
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
