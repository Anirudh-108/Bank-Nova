import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "wouter";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Landmark,
  LayoutDashboard,
  Loader2,
  PieChart,
  PiggyBank,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
  XCircle,
} from "lucide-react";
import {
  accountsApi,
  loansApi,
  notificationsApi,
  statementsApi,
  transfersApi,
} from "@/api/banking";
import { getErrorMessage } from "@/api/client";
import type {
  Account,
  Loan,
  NotificationItem,
  Statement,
  StatementEntry,
  Transfer,
} from "@/api/types";
import {
  SkeletonBlock,
  TabPanelMotion,
} from "@/components/motion/AppleMotion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { APPLE_SPRING } from "@/lib/animations";
import { cn, formatCurrency } from "@/lib/utils";

type Tab =
  | "overview"
  | "accounts"
  | "transfer"
  | "statements"
  | "loans"
  | "notifications";

const selectClass =
  "flex h-11 w-full rounded-2xl border border-black/[0.09] bg-[#F5F5F7]/65 px-4 text-sm text-[#1D1D1F] transition-all duration-200 hover:border-black/[0.16] hover:bg-white focus-visible:border-[#0071E3] focus-visible:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0071E3]/12";

function statusBadgeVariant(status: string) {
  const s = status.toUpperCase();
  if (
    s === "ACTIVE" ||
    s === "COMPLETED" ||
    s === "SUCCESS" ||
    s === "APPROVED"
  ) {
    return "success" as const;
  }
  if (s === "PENDING" || s === "PROCESSING" || s === "INITIATED") {
    return "warning" as const;
  }
  if (s === "FROZEN" || s === "FAILED" || s === "REJECTED") {
    return "danger" as const;
  }
  return "neutral" as const;
}

function formatDate(iso?: string) {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function estimateMonthlyEmi(
  principal: number,
  months: number,
  annualRate = 10.5,
) {
  if (!principal || !months || principal <= 0 || months <= 0) return 0;
  const r = annualRate / 12 / 100;
  const factor = Math.pow(1 + r, months);
  return (principal * r * factor) / (factor - 1);
}

type DailyFlow = { key: string; label: string; debit: number; credit: number };

/** Local calendar day as YYYY-MM-DD, so statement timestamps bucket by the customer's own day. */
function localDayKey(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** The last seven calendar days, starting at local midnight six days ago. */
function lastSevenDayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - 6);
  return { start, end: new Date() };
}

function buildDailyFlow(entries: StatementEntry[], start: Date): DailyFlow[] {
  const days: DailyFlow[] = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return {
      key: localDayKey(d),
      label: d.toLocaleDateString(undefined, { weekday: "short" }),
      debit: 0,
      credit: 0,
    };
  });
  const indexByDay = new Map(days.map((d, i) => [d.key, i]));
  for (const e of entries) {
    const i = indexByDay.get(localDayKey(new Date(e.createdAt)));
    if (i === undefined) continue;
    const amount = Number(e.amount) || 0;
    if (e.direction === "DEBIT") days[i].debit += amount;
    else days[i].credit += amount;
  }
  return days;
}

function formatCompactINR(value: number) {
  return `₹${new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value)}`;
}

const DEPOSIT_PRESETS = [5000, 10000, 25000, 50000];
const TRANSFER_PRESETS = [1000, 5000, 10000, 25000];
const LOAN_PURPOSES = [
  "Personal",
  "Home Renovation",
  "Education",
  "Business Expansion",
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>("overview");
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [hideBalances, setHideBalances] = useState(false);
  const [copiedAcct, setCopiedAcct] = useState<string | null>(null);
  const [transferQuery, setTransferQuery] = useState("");

  const [accountType, setAccountType] = useState<"SAVINGS" | "CURRENT">(
    "SAVINGS",
  );
  const [depositAccount, setDepositAccount] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [fromAccount, setFromAccount] = useState("");
  const [toAccount, setToAccount] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [loanAmount, setLoanAmount] = useState("50000");
  const [loanTenure, setLoanTenure] = useState("12");
  const [loanPurpose, setLoanPurpose] = useState("Personal");
  const [confirmCloseAcct, setConfirmCloseAcct] = useState<string | null>(null);

  // Statements state
  const [stmtAccount, setStmtAccount] = useState("");
  const [stmtFrom, setStmtFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return localDayKey(d);
  });
  const [stmtTo, setStmtTo] = useState(() => localDayKey(new Date()));
  const [statement, setStatement] = useState<Statement | null>(null);
  const [stmtLoading, setStmtLoading] = useState(false);
  const [stmtError, setStmtError] = useState("");

  const [dailyFlow, setDailyFlow] = useState<DailyFlow[]>(() =>
    buildDailyFlow([], lastSevenDayRange().start),
  );
  const [insightsLoading, setInsightsLoading] = useState(true);
  const [insightsError, setInsightsError] = useState("");

  const activeAccountKey = useMemo(
    () =>
      accounts
        .filter((a) => a.status === "ACTIVE")
        .map((a) => a.accountNumber)
        .join(","),
    [accounts],
  );

  // Real cash flow: statements for each active account over the last 7 days.
  useEffect(() => {
    const { start, end } = lastSevenDayRange();
    const numbers = activeAccountKey ? activeAccountKey.split(",") : [];
    if (numbers.length === 0) {
      setDailyFlow(buildDailyFlow([], start));
      setInsightsError("");
      setInsightsLoading(false);
      return;
    }

    let cancelled = false;
    setInsightsLoading(true);
    setInsightsError("");
    void Promise.allSettled(
      numbers.map((n) => statementsApi.get(n, start, end)),
    ).then((results) => {
      if (cancelled) return;
      const entries: StatementEntry[] = [];
      let failures = 0;
      for (const r of results) {
        if (r.status === "fulfilled" && r.value.success && r.value.data) {
          entries.push(...r.value.data.entries);
        } else {
          failures += 1;
        }
      }
      setDailyFlow(buildDailyFlow(entries, start));
      if (failures === results.length) {
        setInsightsError("Couldn't load recent activity. Try refreshing.");
      }
      setInsightsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [activeAccountKey, transfers]);

  const weekCredit = useMemo(
    () => dailyFlow.reduce((s, d) => s + d.credit, 0),
    [dailyFlow],
  );
  const weekDebit = useMemo(
    () => dailyFlow.reduce((s, d) => s + d.debit, 0),
    [dailyFlow],
  );
  const maxDaily = useMemo(
    () => Math.max(1, ...dailyFlow.map((d) => d.debit + d.credit)),
    [dailyFlow],
  );

  const accountMix = useMemo(
    () =>
      (["SAVINGS", "CURRENT"] as const).map((type) => {
        const list = accounts.filter((a) => a.accountType === type);
        return {
          type,
          count: list.length,
          sum: list.reduce((s, a) => s + Number(a.balance), 0),
        };
      }),
    [accounts],
  );
  const accountMixTotal = accountMix.reduce((s, m) => s + m.sum, 0);

  const loanGroups = useMemo(() => {
    const groups = new Map<
      string,
      { status: string; count: number; sum: number }
    >();
    for (const l of loans) {
      const key = l.status.toUpperCase();
      const g = groups.get(key) ?? { status: key, count: 0, sum: 0 };
      g.count += 1;
      g.sum += Number(l.amount) || 0;
      groups.set(key, g);
    }
    return Array.from(groups.values()).sort((a, b) => b.count - a.count);
  }, [loans]);

  const loadAll = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const [a, t, n, l] = await Promise.all([
        accountsApi.list(),
        transfersApi.list(),
        notificationsApi.list(),
        loansApi.list(),
      ]);
      const acctList = a.data ?? [];
      setAccounts(acctList);
      setTransfers(t.data ?? []);
      setNotifications(n.data ?? []);
      setLoans(l.data ?? []);
      if (!depositAccount && acctList[0]) {
        setDepositAccount(acctList[0].accountNumber);
      }
      if (!fromAccount && acctList[0]) {
        setFromAccount(acctList[0].accountNumber);
      }
      if (!stmtAccount && acctList[0]) {
        setStmtAccount(acctList[0].accountNumber);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }, [depositAccount, fromAccount, stmtAccount]);

  useEffect(() => {
    void loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalBalance = useMemo(
    () =>
      accounts
        .filter((a) => a.status === "ACTIVE")
        .reduce((sum, a) => sum + Number(a.balance), 0),
    [accounts],
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const totalTransferred = useMemo(
    () => transfers.reduce((sum, t) => sum + Number(t.amount || 0), 0),
    [transfers],
  );

  const userAccountNumbers = useMemo(
    () => new Set(accounts.map((a) => a.accountNumber)),
    [accounts],
  );

  const selectedFromAccount = useMemo(
    () => accounts.find((a) => a.accountNumber === fromAccount),
    [accounts, fromAccount],
  );

  const filteredTransfers = useMemo(() => {
    const q = transferQuery.trim().toLowerCase();
    if (!q) return transfers;
    return transfers.filter(
      (t) =>
        t.fromAccountNumber.toLowerCase().includes(q) ||
        t.toAccountNumber.toLowerCase().includes(q) ||
        t.status.toLowerCase().includes(q) ||
        t.transferId.toLowerCase().includes(q),
    );
  }, [transfers, transferQuery]);

  const estimatedEmi = useMemo(
    () => estimateMonthlyEmi(Number(loanAmount), Number(loanTenure)),
    [loanAmount, loanTenure],
  );

  const displayAmount = (val: number) =>
    hideBalances ? "••••••••" : formatCurrency(val);

  async function copyAccountNumber(accountNumber: string) {
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopiedAcct(accountNumber);
      setTimeout(() => setCopiedAcct(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  async function openAccount(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await accountsApi.open(accountType);
      if (!res.success) throw new Error(res.message);
      setMessage(
        `Opened new ${accountType} account: ${res.data?.accountNumber}`,
      );
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function deposit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await accountsApi.deposit(
        depositAccount,
        Number(depositAmount),
      );
      if (!res.success) throw new Error(res.message);
      setMessage(
        `Deposited ${formatCurrency(Number(depositAmount))} into ${depositAccount}.`,
      );
      setDepositAmount("");
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function transfer(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await transfersApi.transfer({
        fromAccountNumber: fromAccount,
        toAccountNumber: toAccount.trim(),
        amount: Number(transferAmount),
      });
      if (!res.success) throw new Error(res.message);
      setMessage(
        `Transfer ${res.data?.transferId} initiated — Status: ${res.data?.status}`,
      );
      setTransferAmount("");
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function applyLoan(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await loansApi.apply({
        amount: Number(loanAmount),
        tenureMonths: Number(loanTenure),
        purpose: loanPurpose,
      });
      if (!res.success) throw new Error(res.message);
      setMessage(`Loan application submitted: ${res.data?.loanId}`);
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function closeAccount(accountNumber: string) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await accountsApi.close(accountNumber);
      if (!res.success) throw new Error(res.message);
      setConfirmCloseAcct(null);
      setMessage(`Account ${accountNumber} has been closed.`);
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const loadStatement = useCallback(async () => {
    if (!stmtAccount) return;
    setStmtLoading(true);
    setStmtError("");
    try {
      const fromDate = new Date(`${stmtFrom}T00:00:00`);
      const toDate = new Date(`${stmtTo}T23:59:59.999`);
      if (Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime())) {
        throw new Error("Please select valid start and end dates.");
      }
      if (fromDate > toDate) {
        throw new Error("Start date must be on or before end date.");
      }
      const res = await statementsApi.get(stmtAccount, fromDate, toDate);
      if (!res.success || !res.data) {
        throw new Error(res.message || "Failed to load statement");
      }
      setStatement(res.data);
    } catch (err) {
      setStatement(null);
      setStmtError(getErrorMessage(err));
    } finally {
      setStmtLoading(false);
    }
  }, [stmtAccount, stmtFrom, stmtTo]);

  useEffect(() => {
    if (tab === "statements" && stmtAccount) {
      void loadStatement();
    }
  }, [tab, stmtAccount, loadStatement]);

  function applyStatementPreset(days: number) {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);
    setStmtFrom(localDayKey(start));
    setStmtTo(localDayKey(end));
  }

  function downloadStatementCsv() {
    if (!statement) return;
    const esc = (v: unknown) => {
      const s = String(v ?? "");
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const header = [
      "Date",
      "Transfer ID",
      "Direction",
      "Counterparty Account",
      "Amount",
      "Currency",
      "Status",
    ];
    const rows = statement.entries.map((e) => [
      new Date(e.createdAt).toISOString(),
      e.transferId,
      e.direction,
      e.counterpartyAccount,
      e.amount,
      e.currency,
      e.status,
    ]);
    const csv = [header, ...rows].map((r) => r.map(esc).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `banknova-statement-${statement.accountNumber}-${stmtFrom}-to-${stmtTo}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  const navItems: {
    id: Tab;
    label: string;
    icon: typeof Landmark;
    badge?: number;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "accounts", label: "Accounts", icon: CreditCard },
    { id: "transfer", label: "Transfers", icon: Send },
    { id: "statements", label: "Statements", icon: FileSpreadsheet },
    { id: "loans", label: "Loans", icon: Landmark },
    { id: "notifications", label: "Alerts", icon: Bell, badge: unreadCount },
  ];

  return (
    <div className="apple-bg-workspace min-h-[calc(100vh-4rem)]">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[248px_1fr] lg:px-8 lg:py-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 flex flex-col gap-4">
            <Card className="p-3">
              <p className="mb-2 px-3 pt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#86868B]">
                Personal Banking
              </p>
              <nav className="space-y-1" aria-label="Dashboard sections">
                {navItems.map((item) => {
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className={cn(
                        "relative flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-200",
                        active
                          ? "text-[#0051A8]"
                          : "text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="dashboard-sidebar-pill"
                          transition={APPLE_SPRING}
                          className="absolute inset-0 rounded-2xl bg-[#EBF4FF]"
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-2.5">
                        <item.icon
                          className={cn(
                            "h-4 w-4",
                            active ? "text-[#0071E3]" : "text-[#86868B]",
                          )}
                        />
                        {item.label}
                      </span>
                      {!!item.badge && item.badge > 0 && (
                        <span className="relative z-10 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0071E3] px-1.5 text-[11px] font-semibold text-white">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </Card>

            {/* AI Concierge Promo Card */}
            <div className="bank-card-navy relative overflow-hidden rounded-[24px] p-5 text-white shadow-card">
              <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#0071E3]/25 blur-2xl" />
              <div className="relative z-10">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-2xl bg-white/12">
                  <Sparkles className="h-4 w-4 text-[#64B5F6]" />
                </div>
                <p className="font-display text-base font-semibold tracking-[-0.02em]">
                  Need banking clarity?
                </p>
                <p className="mt-1 text-xs leading-relaxed text-white/65">
                  Ask BankNova Concierge about transfer limits, fees, or loan
                  policies with verified citations.
                </p>
                <Link href="/assistant">
                  <Button
                    size="sm"
                    className="mt-4 w-full bg-white text-[#1D1D1F] hover:bg-white/90"
                  >
                    Open AI Concierge
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="min-w-0 space-y-6">
          {/* Top Greeting & Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="default">Personal Banking</Badge>
                <span className="text-xs text-[#86868B]">·</span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Session Encrypted
                </span>
              </div>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-[#1D1D1F] sm:text-4xl">
                Welcome back,{" "}
                <span className="text-[#0071E3]">
                  {user?.fullName?.split(" ")[0] ?? "Customer"}
                </span>
              </h1>
              <p className="mt-0.5 text-sm text-[#6E6E73]">{user?.email}</p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setHideBalances((v) => !v)}
                aria-label={hideBalances ? "Show balances" : "Hide balances"}
              >
                {hideBalances ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">
                  {hideBalances ? "Show" : "Hide"} balances
                </span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void loadAll()}
                disabled={busy}
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                Refresh
              </Button>
            </div>
          </div>

          {/* Mobile Tabs */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 lg:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition",
                    active
                      ? "border-[#1D1D1F] bg-[#1D1D1F] text-white shadow-xs"
                      : "border-black/[0.08] bg-white text-[#6E6E73] hover:text-[#1D1D1F]",
                  )}
                >
                  <item.icon className="h-3.5 w-3.5" />
                  {item.label}
                  {!!item.badge && item.badge > 0 && (
                    <span
                      className={cn(
                        "rounded-full px-1.5 text-[10px]",
                        active
                          ? "bg-white/20 text-white"
                          : "bg-[#EBF4FF] text-[#0051A8]",
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Status Feedback Banner */}
          <AnimatePresence>
            {(error || message) && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-sm font-medium shadow-xs",
                  error
                    ? "border-rose-500/20 bg-rose-50 text-rose-800"
                    : "border-emerald-500/20 bg-emerald-50 text-emerald-800",
                )}
                role={error ? "alert" : "status"}
              >
                <div className="flex items-center gap-2.5">
                  {error ? (
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  )}
                  <span>{error || message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setMessage("");
                  }}
                  className="text-xs opacity-70 hover:opacity-100"
                >
                  Dismiss
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {/* OVERVIEW TAB */}
            {tab === "overview" && (
              <TabPanelMotion key="overview" className="space-y-6">
                {/* Titanium Hero Portfolio Banner */}
                <div className="bank-card-navy relative overflow-hidden rounded-[28px] p-7 text-white shadow-bank-card sm:p-9">
                  <div className="pointer-events-none absolute -right-14 -top-14 h-64 w-64 rounded-full bg-[#0071E3]/25 blur-3xl" />
                  <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/60">
                        Total Available Balance
                      </p>
                      <p className="mt-2.5 font-display text-4xl font-semibold tracking-[-0.04em] tabular-nums sm:text-5xl">
                        {displayAmount(totalBalance)}
                      </p>
                      <p className="mt-2 text-sm text-white/65">
                        Across{" "}
                        {accounts.filter((a) => a.status === "ACTIVE").length}{" "}
                        active{" "}
                        {accounts.filter((a) => a.status === "ACTIVE").length ===
                        1
                          ? "account"
                          : "accounts"}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      <Button
                        size="sm"
                        onClick={() => setTab("transfer")}
                        className="bg-white text-[#1D1D1F] hover:bg-white/90"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Send Money
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setTab("accounts")}
                        className="border-white/15 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Deposit / Open
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setTab("loans")}
                        className="border-white/15 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                      >
                        <Landmark className="h-3.5 w-3.5" />
                        Loans
                      </Button>
                    </div>
                  </div>
                </div>

                {/* KPI Grid */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <Card className="p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-elevated">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#6E6E73]">
                        Active Accounts
                      </span>
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EBF4FF] text-[#0071E3]">
                        <Wallet className="h-4 w-4" />
                      </div>
                    </div>
                    <p className="mt-3 font-display text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] tabular-nums">
                      {accounts.length}
                    </p>
                    <p className="mt-1 text-xs text-[#86868B]">
                      Savings &amp; Current
                    </p>
                  </Card>

                  <Card className="p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-elevated">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#6E6E73]">
                        Transfer Volume
                      </span>
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                        <TrendingUp className="h-4 w-4" />
                      </div>
                    </div>
                    <p className="mt-3 font-display text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] tabular-nums">
                      {displayAmount(totalTransferred)}
                    </p>
                    <p className="mt-1 text-xs text-[#86868B]">
                      {transfers.length} total transactions
                    </p>
                  </Card>

                  <Card className="p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-elevated">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#6E6E73]">
                        Active Loans
                      </span>
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600">
                        <Landmark className="h-4 w-4" />
                      </div>
                    </div>
                    <p className="mt-3 font-display text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] tabular-nums">
                      {loans.length}
                    </p>
                    <p className="mt-1 text-xs text-[#86868B]">
                      {loans.filter((l) => l.status === "APPROVED").length}{" "}
                      approved
                    </p>
                  </Card>

                  <Card
                    className="cursor-pointer p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-elevated"
                    onClick={() => setTab("notifications")}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#6E6E73]">
                        Unread Alerts
                      </span>
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                        <Bell className="h-4 w-4" />
                      </div>
                    </div>
                    <p className="mt-3 font-display text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] tabular-nums">
                      {unreadCount}
                    </p>
                    <p className="mt-1 text-xs text-[#86868B]">
                      {notifications.length} total notifications
                    </p>
                  </Card>
                </div>

                {/* Insights: 7-day cash flow & account mix */}
                <div className="grid gap-6 xl:grid-cols-3">
                  <Card className="xl:col-span-2">
                    <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4 pb-4">
                      <div>
                        <CardTitle className="text-lg">
                          7-Day Cash Flow
                        </CardTitle>
                        <CardDescription>
                          Money in and out across your active accounts
                        </CardDescription>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tabular-nums">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-emerald-700">
                          <ArrowDownLeft className="h-3 w-3" />
                          In {hideBalances ? "••••" : formatCurrency(weekCredit)}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF4FF] px-3 py-1 text-[#0051A8]">
                          <ArrowUpRight className="h-3 w-3" />
                          Out {hideBalances ? "••••" : formatCurrency(weekDebit)}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {insightsLoading ? (
                        <div className="grid h-48 grid-cols-7 items-end gap-3 pt-4">
                          {[
                            "h-20",
                            "h-32",
                            "h-24",
                            "h-40",
                            "h-28",
                            "h-44",
                            "h-24",
                          ].map((heightClass, idx) => (
                            <SkeletonBlock
                              key={idx}
                              className={cn("w-full rounded-t-xl", heightClass)}
                            />
                          ))}
                        </div>
                      ) : insightsError ? (
                        <div className="flex h-48 items-center justify-center text-sm text-rose-600">
                          {insightsError}
                        </div>
                      ) : (
                        <>
                          <div className="grid grid-cols-7 gap-3">
                            {dailyFlow.map((day) => {
                              const total = day.debit + day.credit;
                              const barPct = (total / maxDaily) * 100;
                              const creditPct =
                                total > 0 ? (day.credit / total) * 100 : 0;
                              return (
                                <div
                                  key={day.key}
                                  className="group flex flex-col items-center"
                                >
                                  <span className="mb-2 h-4 text-[10px] font-medium tabular-nums text-[#6E6E73] opacity-0 transition-opacity group-hover:opacity-100">
                                    {total > 0
                                      ? hideBalances
                                        ? "••"
                                        : formatCompactINR(total)
                                      : ""}
                                  </span>
                                  <div className="flex h-40 w-full items-end">
                                    {total > 0 ? (
                                      <div
                                        className="flex w-full flex-col overflow-hidden rounded-t-xl transition-all duration-500"
                                        style={{ height: `${barPct}%` }}
                                      >
                                        <div
                                          className="bg-emerald-500"
                                          style={{ height: `${creditPct}%` }}
                                        />
                                        <div className="flex-1 bg-[#0071E3]" />
                                      </div>
                                    ) : (
                                      <div className="h-1 w-full rounded-full bg-black/[0.08]" />
                                    )}
                                  </div>
                                  <span className="mt-2 text-[11px] font-medium text-[#86868B]">
                                    {day.label}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                          <div className="mt-5 flex items-center justify-end gap-4 text-xs text-[#6E6E73]">
                            <span className="inline-flex items-center gap-1.5">
                              <span className="h-2 w-2 rounded-full bg-emerald-500" />
                              Money in
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <span className="h-2 w-2 rounded-full bg-[#0071E3]" />
                              Money out
                            </span>
                          </div>
                          {weekCredit + weekDebit === 0 && (
                            <p className="mt-3 text-center text-xs text-[#86868B]">
                              No transactions in the last 7 days.
                            </p>
                          )}
                        </>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EBF4FF] text-[#0071E3]">
                          <PieChart className="h-4 w-4" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">Account Mix</CardTitle>
                          <CardDescription>
                            Balance split by account type
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      {accountMixTotal > 0 ? (
                        <>
                          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#F5F5F7]">
                            {accountMix.map((m) => (
                              <div
                                key={m.type}
                                className={cn(
                                  "h-full transition-all duration-700",
                                  m.type === "SAVINGS"
                                    ? "bg-[#0071E3]"
                                    : "bg-emerald-500",
                                )}
                                style={{
                                  width: `${(m.sum / accountMixTotal) * 100}%`,
                                }}
                              />
                            ))}
                          </div>
                          <div className="space-y-3">
                            {accountMix.map((m) => (
                              <div
                                key={m.type}
                                className="flex items-center justify-between gap-3 rounded-2xl border border-black/[0.05] bg-[#FBFBFD] px-4 py-3"
                              >
                                <div className="flex items-center gap-2.5">
                                  <span
                                    className={cn(
                                      "h-2.5 w-2.5 rounded-full",
                                      m.type === "SAVINGS"
                                        ? "bg-[#0071E3]"
                                        : "bg-emerald-500",
                                    )}
                                  />
                                  <div>
                                    <p className="text-sm font-semibold text-[#1D1D1F]">
                                      {m.type === "SAVINGS"
                                        ? "Savings"
                                        : "Current"}
                                    </p>
                                    <p className="text-xs text-[#86868B]">
                                      {m.count}{" "}
                                      {m.count === 1 ? "account" : "accounts"}
                                    </p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="font-display text-sm font-semibold text-[#1D1D1F] tabular-nums">
                                    {displayAmount(m.sum)}
                                  </p>
                                  <p className="text-xs font-medium text-[#86868B] tabular-nums">
                                    {Math.round(
                                      (m.sum / accountMixTotal) * 100,
                                    )}
                                    %
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </>
                      ) : (
                        <div className="rounded-2xl border border-dashed border-black/[0.1] bg-[#FBFBFD] p-8 text-center text-sm text-[#6E6E73]">
                          {accounts.length === 0
                            ? "Open an account to see your balance mix."
                            : "Deposit funds to see your balance mix."}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Loan Pipeline */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600">
                        <BarChart3 className="h-4 w-4" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Loan Pipeline</CardTitle>
                        <CardDescription>
                          Your applications grouped by status
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {loanGroups.length > 0 ? (
                      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        {loanGroups.map((g) => (
                          <div
                            key={g.status}
                            className="rounded-2xl border border-black/[0.06] bg-[#FBFBFD] p-4"
                          >
                            <div className="flex items-center justify-between">
                              <Badge variant={statusBadgeVariant(g.status)}>
                                {g.status}
                              </Badge>
                              <span className="font-display text-2xl font-semibold text-[#1D1D1F] tabular-nums">
                                {g.count}
                              </span>
                            </div>
                            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-black/[0.07]">
                              <div
                                className="h-full rounded-full bg-[#0071E3] transition-all duration-700"
                                style={{
                                  width: `${(g.count / loans.length) * 100}%`,
                                }}
                              />
                            </div>
                            <p className="mt-2.5 text-xs text-[#6E6E73]">
                              Requested{" "}
                              <span className="font-semibold text-[#1D1D1F] tabular-nums">
                                {displayAmount(g.sum)}
                              </span>
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-dashed border-black/[0.1] bg-[#FBFBFD] p-8 text-center text-sm text-[#6E6E73]">
                        No loan applications yet. Apply from the Loans tab.
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Accounts Showcase + Recent Activity */}
                <div className="grid gap-6 xl:grid-cols-5">
                  <Card className="xl:col-span-2">
                    <CardHeader className="flex flex-row items-center justify-between pb-4">
                      <div>
                        <CardTitle className="text-lg">Your Accounts</CardTitle>
                        <CardDescription>
                          Quick snapshot of active balances
                        </CardDescription>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setTab("accounts")}
                      >
                        Manage
                      </Button>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {accounts.slice(0, 3).map((a) => (
                        <div
                          key={a.accountNumber}
                          className={cn(
                            "rounded-[20px] p-5 text-white shadow-sm",
                            a.accountType === "SAVINGS"
                              ? "bank-card-navy"
                              : "bank-card-teal",
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75">
                              {a.accountType === "SAVINGS" ? (
                                <PiggyBank className="h-3.5 w-3.5" />
                              ) : (
                                <Briefcase className="h-3.5 w-3.5" />
                              )}
                              {a.accountType}
                            </span>
                            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                              {a.status}
                            </span>
                          </div>
                          <p className="mt-3 font-display text-2xl font-semibold tabular-nums">
                            {displayAmount(Number(a.balance))}
                          </p>
                          <div className="mt-3 flex items-center justify-between text-xs text-white/70">
                            <span className="font-mono">{a.accountNumber}</span>
                            <button
                              type="button"
                              onClick={() =>
                                void copyAccountNumber(a.accountNumber)
                              }
                              className="inline-flex items-center gap-1 rounded-full bg-white/12 px-2.5 py-1 text-[11px] transition hover:bg-white/20"
                            >
                              {copiedAcct === a.accountNumber ? (
                                <>
                                  <Check className="h-3 w-3" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  Copy
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      ))}
                      {accounts.length === 0 && (
                        <div className="rounded-2xl border border-dashed border-black/[0.1] bg-[#FBFBFD] p-6 text-center">
                          <Wallet className="mx-auto h-8 w-8 text-[#86868B]" />
                          <p className="mt-2 text-sm font-medium text-[#1D1D1F]">
                            No accounts yet
                          </p>
                          <p className="mt-1 text-xs text-[#6E6E73]">
                            Open a Savings or Current account in seconds.
                          </p>
                          <Button
                            size="sm"
                            className="mt-4"
                            onClick={() => setTab("accounts")}
                          >
                            Open first account
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card className="xl:col-span-3">
                    <CardHeader className="flex flex-row items-center justify-between pb-4">
                      <div>
                        <CardTitle className="text-lg">
                          Recent Activity
                        </CardTitle>
                        <CardDescription>
                          Latest saga-orchestrated transfers
                        </CardDescription>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setTab("transfer")}
                      >
                        View all
                      </Button>
                    </CardHeader>
                    <CardContent>
                      {transfers.length > 0 ? (
                        <div className="divide-y divide-black/[0.05]">
                          {transfers.slice(0, 6).map((t) => {
                            const isOutgoing = userAccountNumbers.has(
                              t.fromAccountNumber,
                            );
                            return (
                              <div
                                key={t.transferId}
                                className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                              >
                                <div className="flex items-center gap-3">
                                  <div
                                    className={cn(
                                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                                      isOutgoing
                                        ? "bg-[#F5F5F7] text-[#1D1D1F]"
                                        : "bg-emerald-500/10 text-emerald-700",
                                    )}
                                  >
                                    {isOutgoing ? (
                                      <ArrowUpRight className="h-4 w-4" />
                                    ) : (
                                      <ArrowDownLeft className="h-4 w-4" />
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="font-mono text-xs font-medium text-[#1D1D1F] sm:text-sm">
                                      {t.fromAccountNumber} →{" "}
                                      {t.toAccountNumber}
                                    </p>
                                    <p className="mt-0.5 text-xs text-[#86868B]">
                                      {formatDate(t.createdAt)}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-3">
                                  <Badge variant={statusBadgeVariant(t.status)}>
                                    {t.status}
                                  </Badge>
                                  <span
                                    className={cn(
                                      "font-display text-sm font-semibold tabular-nums",
                                      isOutgoing
                                        ? "text-[#1D1D1F]"
                                        : "text-emerald-700",
                                    )}
                                  >
                                    {isOutgoing ? "−" : "+"}
                                    {displayAmount(Number(t.amount))}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="rounded-2xl border border-dashed border-black/[0.1] bg-[#FBFBFD] p-8 text-center">
                          <Send className="mx-auto h-8 w-8 text-[#86868B]" />
                          <p className="mt-2 text-sm font-medium text-[#1D1D1F]">
                            No transfers yet
                          </p>
                          <p className="mt-1 text-xs text-[#6E6E73]">
                            Your completed and pending transfers will appear
                            here.
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabPanelMotion>
            )}

            {/* ACCOUNTS TAB */}
            {tab === "accounts" && (
              <TabPanelMotion key="accounts" className="space-y-6">
                <div className="grid gap-5 md:grid-cols-2">
                  {accounts.map((a) => (
                    <div
                      key={a.accountNumber}
                      className={cn(
                        "relative overflow-hidden rounded-[28px] p-7 text-white shadow-bank-card",
                        a.accountType === "SAVINGS"
                          ? "bank-card-navy"
                          : "bank-card-teal",
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">
                            BankNova {a.accountType}
                          </p>
                          <p className="mt-0.5 text-xs text-white/50">
                            Opened {formatDate(a.createdAt).split(",")[0]}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider",
                            a.status === "ACTIVE"
                              ? "bg-emerald-400/20 text-emerald-200"
                              : "bg-rose-400/25 text-rose-100",
                          )}
                        >
                          {a.status}
                        </span>
                      </div>

                      <p className="mt-6 font-display text-3xl font-semibold tracking-[-0.03em] tabular-nums">
                        {displayAmount(Number(a.balance))}
                      </p>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                        <span className="font-mono text-sm tracking-wider text-white/80">
                          {a.accountNumber}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void copyAccountNumber(a.accountNumber)
                            }
                            className="inline-flex items-center gap-1 rounded-full bg-white/12 px-3 py-1.5 text-xs font-medium transition hover:bg-white/20"
                          >
                            {copiedAcct === a.accountNumber ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                Copy No.
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFromAccount(a.accountNumber);
                              setTab("transfer");
                            }}
                            disabled={a.status !== "ACTIVE"}
                            className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#1D1D1F] transition hover:bg-white/90 disabled:opacity-40"
                          >
                            <Send className="h-3 w-3" />
                            Transfer
                          </button>
                          {a.status === "ACTIVE" && (
                            <button
                              type="button"
                              disabled={busy || Number(a.balance) !== 0}
                              title={
                                Number(a.balance) !== 0
                                  ? "Transfer remaining balance to zero before closing"
                                  : "Close this zero-balance account"
                              }
                              onClick={() =>
                                setConfirmCloseAcct(a.accountNumber)
                              }
                              className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-3 py-1.5 text-xs font-medium text-rose-100 transition hover:bg-rose-500/35 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Close
                            </button>
                          )}
                        </div>
                      </div>

                      {confirmCloseAcct === a.accountNumber && (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-300/30 bg-black/30 px-3.5 py-2.5 text-xs">
                          <span className="text-rose-100">
                            Permanently close {a.accountNumber}?
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void closeAccount(a.accountNumber)}
                              className="rounded-full bg-rose-600 px-3 py-1 font-semibold text-white hover:bg-rose-500"
                            >
                              Confirm Close
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmCloseAcct(null)}
                              className="rounded-full bg-white/15 px-3 py-1 text-white hover:bg-white/25"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Open Account + Deposit Forms */}
                <div className="grid gap-6 lg:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">
                        Open New Account
                      </CardTitle>
                      <CardDescription>
                        Instant provisioning with zero paperwork
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form className="space-y-4" onSubmit={openAccount}>
                        <div className="grid grid-cols-2 gap-3">
                          {(["SAVINGS", "CURRENT"] as const).map((type) => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => setAccountType(type)}
                              className={cn(
                                "flex flex-col items-start rounded-2xl border p-4 text-left transition-all",
                                accountType === type
                                  ? "border-[#0071E3] bg-[#EBF4FF]/60 ring-2 ring-[#0071E3]/15"
                                  : "border-black/[0.08] bg-white hover:border-black/[0.18]",
                              )}
                            >
                              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#0071E3] shadow-xs">
                                {type === "SAVINGS" ? (
                                  <PiggyBank className="h-4 w-4" />
                                ) : (
                                  <Briefcase className="h-4 w-4" />
                                )}
                              </div>
                              <p className="mt-3 font-display text-sm font-semibold text-[#1D1D1F]">
                                {type === "SAVINGS"
                                  ? "Savings Account"
                                  : "Current Account"}
                              </p>
                              <p className="mt-0.5 text-xs text-[#6E6E73]">
                                {type === "SAVINGS"
                                  ? "Everyday personal banking & interest"
                                  : "High-volume business & daily ops"}
                              </p>
                            </button>
                          ))}
                        </div>
                        <Button
                          type="submit"
                          className="w-full"
                          disabled={busy}
                        >
                          {busy ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Plus className="h-4 w-4" />
                          )}
                          Open{" "}
                          {accountType === "SAVINGS" ? "Savings" : "Current"}{" "}
                          Account
                        </Button>
                      </form>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Instant Deposit</CardTitle>
                      <CardDescription>
                        Add funds directly to one of your active accounts
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form className="space-y-4" onSubmit={deposit}>
                        <div className="space-y-1.5">
                          <Label htmlFor="deposit-acct">
                            Destination Account
                          </Label>
                          <select
                            id="deposit-acct"
                            className={selectClass}
                            value={depositAccount}
                            onChange={(e) => setDepositAccount(e.target.value)}
                          >
                            {accounts.map((a) => (
                              <option
                                key={a.accountNumber}
                                value={a.accountNumber}
                              >
                                {a.accountNumber} · {a.accountType} (
                                {formatCurrency(Number(a.balance))})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="deposit-amt">Amount (INR)</Label>
                          <Input
                            id="deposit-amt"
                            type="number"
                            min="0.01"
                            step="0.01"
                            placeholder="0.00"
                            value={depositAmount}
                            onChange={(e) => setDepositAmount(e.target.value)}
                            required
                          />
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {DEPOSIT_PRESETS.map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setDepositAmount(String(preset))}
                                className="rounded-full border border-black/[0.08] bg-[#F5F5F7] px-3 py-1 text-xs font-medium text-[#6E6E73] transition hover:border-[#0071E3]/30 hover:bg-[#EBF4FF] hover:text-[#0051A8]"
                              >
                                +{formatCurrency(preset)}
                              </button>
                            ))}
                          </div>
                        </div>
                        <Button
                          type="submit"
                          className="w-full"
                          disabled={busy || !depositAccount}
                        >
                          Deposit Funds
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                </div>
              </TabPanelMotion>
            )}

            {/* TRANSFERS TAB */}
            {tab === "transfer" && (
              <TabPanelMotion key="transfer">
                <div className="grid gap-6 lg:grid-cols-5">
                  <Card className="lg:col-span-2">
                    <CardHeader>
                      <CardTitle className="text-lg">Send Money</CardTitle>
                      <CardDescription>
                        Saga-orchestrated transfers with guaranteed consistency
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form className="space-y-4" onSubmit={transfer}>
                        <div className="space-y-1.5">
                          <Label htmlFor="from-acct">From Account</Label>
                          <select
                            id="from-acct"
                            className={selectClass}
                            value={fromAccount}
                            onChange={(e) => setFromAccount(e.target.value)}
                          >
                            {accounts.map((a) => (
                              <option
                                key={a.accountNumber}
                                value={a.accountNumber}
                              >
                                {a.accountNumber} · {a.accountType}
                              </option>
                            ))}
                          </select>
                          {selectedFromAccount && (
                            <p className="text-xs text-[#6E6E73]">
                              Available balance:{" "}
                              <span className="font-semibold text-[#1D1D1F] tabular-nums">
                                {displayAmount(
                                  Number(selectedFromAccount.balance),
                                )}
                              </span>
                            </p>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="to-acct">
                            Recipient Account Number
                          </Label>
                          <Input
                            id="to-acct"
                            placeholder="Enter destination account number"
                            className="font-mono"
                            value={toAccount}
                            onChange={(e) => setToAccount(e.target.value)}
                            required
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="transfer-amt">Amount (INR)</Label>
                          <Input
                            id="transfer-amt"
                            type="number"
                            min="0.01"
                            step="0.01"
                            placeholder="0.00"
                            value={transferAmount}
                            onChange={(e) => setTransferAmount(e.target.value)}
                            required
                          />
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {TRANSFER_PRESETS.map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() =>
                                  setTransferAmount(String(preset))
                                }
                                className="rounded-full border border-black/[0.08] bg-[#F5F5F7] px-3 py-1 text-xs font-medium text-[#6E6E73] transition hover:border-[#0071E3]/30 hover:bg-[#EBF4FF] hover:text-[#0051A8]"
                              >
                                {formatCurrency(preset)}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5 rounded-2xl border border-black/[0.06] bg-[#FBFBFD] p-3.5 text-xs text-[#6E6E73]">
                          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          <span>
                            Protected by Kafka Saga orchestration. Failed legs
                            roll back automatically.
                          </span>
                        </div>

                        <Button
                          type="submit"
                          className="w-full"
                          disabled={busy || !fromAccount}
                        >
                          {busy ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Send className="h-4 w-4" />
                          )}
                          Confirm &amp; Send Transfer
                        </Button>
                      </form>
                    </CardContent>
                  </Card>

                  <Card className="lg:col-span-3">
                    <CardHeader className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <CardTitle className="text-lg">
                            Transfer History
                          </CardTitle>
                          <CardDescription>
                            {transfers.length} recorded transactions
                          </CardDescription>
                        </div>
                      </div>
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#86868B]" />
                        <Input
                          value={transferQuery}
                          onChange={(e) => setTransferQuery(e.target.value)}
                          placeholder="Search by account number, status, or transfer ID…"
                          className="pl-11"
                        />
                      </div>
                    </CardHeader>
                    <CardContent className="max-h-[32rem] space-y-2.5 overflow-y-auto">
                      {filteredTransfers.map((t) => (
                        <div
                          key={t.transferId}
                          className="rounded-2xl border border-black/[0.06] bg-[#FBFBFD] p-4 transition hover:bg-white hover:shadow-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-xs font-semibold text-[#1D1D1F] sm:text-sm">
                              {t.fromAccountNumber} → {t.toAccountNumber}
                            </span>
                            <span className="font-display text-base font-semibold text-[#1D1D1F] tabular-nums">
                              {displayAmount(Number(t.amount))}
                            </span>
                          </div>
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E6E73]">
                            <span className="font-mono text-[11px] text-[#86868B]">
                              ID: {t.transferId} · {formatDate(t.createdAt)}
                            </span>
                            <Badge variant={statusBadgeVariant(t.status)}>
                              {t.status}
                            </Badge>
                          </div>
                          {t.failureReason && (
                            <p className="mt-2 rounded-xl bg-rose-50 px-3 py-1.5 text-xs text-rose-700">
                              Reason: {t.failureReason}
                            </p>
                          )}
                        </div>
                      ))}
                      {filteredTransfers.length === 0 && (
                        <p className="py-10 text-center text-sm text-[#86868B]">
                          No matching transfers found.
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabPanelMotion>
            )}

            {/* STATEMENTS TAB */}
            {tab === "statements" && (
              <TabPanelMotion key="statements" className="space-y-6">
                <Card>
                  <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4">
                    <div>
                      <CardTitle className="text-lg">
                        Account Statements
                      </CardTitle>
                      <CardDescription>
                        Generate date-range statements and export to CSV
                      </CardDescription>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!statement || statement.entries.length === 0}
                      onClick={downloadStatementCsv}
                    >
                      <Download className="h-4 w-4" />
                      Download CSV
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="grid gap-4 md:grid-cols-4">
                      <div className="space-y-1.5 md:col-span-2">
                        <Label htmlFor="stmt-acct">Account</Label>
                        <select
                          id="stmt-acct"
                          className={selectClass}
                          value={stmtAccount}
                          onChange={(e) => setStmtAccount(e.target.value)}
                        >
                          {accounts.map((a) => (
                            <option
                              key={a.accountNumber}
                              value={a.accountNumber}
                            >
                              {a.accountNumber} · {a.accountType} ({a.status})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="stmt-from">From</Label>
                        <Input
                          id="stmt-from"
                          type="date"
                          value={stmtFrom}
                          onChange={(e) => setStmtFrom(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="stmt-to">To</Label>
                        <Input
                          id="stmt-to"
                          type="date"
                          value={stmtTo}
                          onChange={(e) => setStmtTo(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { label: "Last 7 days", days: 7 },
                          { label: "Last 30 days", days: 30 },
                          { label: "Last 90 days", days: 90 },
                        ].map((p) => (
                          <button
                            key={p.days}
                            type="button"
                            onClick={() => applyStatementPreset(p.days)}
                            className="rounded-full border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-1.5 text-xs font-medium text-[#6E6E73] transition hover:border-[#0071E3]/30 hover:bg-[#EBF4FF] hover:text-[#0051A8]"
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                      <Button
                        size="sm"
                        disabled={stmtLoading || !stmtAccount}
                        onClick={() => void loadStatement()}
                      >
                        {stmtLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <RefreshCw className="h-4 w-4" />
                        )}
                        Refresh Statement
                      </Button>
                    </div>

                    {stmtError && (
                      <div className="rounded-2xl border border-rose-500/20 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                        {stmtError}
                      </div>
                    )}

                    {statement && (
                      <>
                        <div className="grid gap-3 sm:grid-cols-3">
                          <div className="rounded-2xl border border-black/[0.06] bg-[#FBFBFD] p-4">
                            <p className="text-xs font-medium text-[#6E6E73]">
                              Total Credited
                            </p>
                            <p className="mt-1 font-display text-xl font-semibold text-emerald-700 tabular-nums">
                              +{displayAmount(Number(statement.totalCredited))}
                            </p>
                          </div>
                          <div className="rounded-2xl border border-black/[0.06] bg-[#FBFBFD] p-4">
                            <p className="text-xs font-medium text-[#6E6E73]">
                              Total Debited
                            </p>
                            <p className="mt-1 font-display text-xl font-semibold text-[#1D1D1F] tabular-nums">
                              −{displayAmount(Number(statement.totalDebited))}
                            </p>
                          </div>
                          <div className="rounded-2xl border border-black/[0.06] bg-[#FBFBFD] p-4">
                            <p className="text-xs font-medium text-[#6E6E73]">
                              Entries in Range
                            </p>
                            <p className="mt-1 font-display text-xl font-semibold text-[#1D1D1F] tabular-nums">
                              {statement.entries.length}
                            </p>
                          </div>
                        </div>

                        {statement.entries.length > 0 ? (
                          <div className="overflow-x-auto rounded-2xl border border-black/[0.06]">
                            <table className="w-full text-left text-sm">
                              <thead className="border-b border-black/[0.06] bg-[#F5F5F7] text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6E6E73]">
                                <tr>
                                  <th className="px-4 py-3">Date</th>
                                  <th className="px-4 py-3">Direction</th>
                                  <th className="px-4 py-3">Counterparty</th>
                                  <th className="px-4 py-3">Status</th>
                                  <th className="px-4 py-3 text-right">
                                    Amount
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-black/[0.05] bg-white">
                                {statement.entries.map((entry) => (
                                  <tr
                                    key={`${entry.transferId}-${entry.direction}`}
                                    className="transition-colors hover:bg-[#FBFBFD]"
                                  >
                                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#6E6E73]">
                                      {formatDate(entry.createdAt)}
                                    </td>
                                    <td className="px-4 py-3.5">
                                      <Badge
                                        variant={
                                          entry.direction === "CREDIT"
                                            ? "success"
                                            : "default"
                                        }
                                      >
                                        {entry.direction}
                                      </Badge>
                                    </td>
                                    <td className="px-4 py-3.5 font-mono text-xs text-[#1D1D1F]">
                                      {entry.counterpartyAccount}
                                    </td>
                                    <td className="px-4 py-3.5">
                                      <Badge
                                        variant={statusBadgeVariant(
                                          entry.status,
                                        )}
                                      >
                                        {entry.status}
                                      </Badge>
                                    </td>
                                    <td
                                      className={cn(
                                        "whitespace-nowrap px-4 py-3.5 text-right font-display font-semibold tabular-nums",
                                        entry.direction === "CREDIT"
                                          ? "text-emerald-700"
                                          : "text-[#1D1D1F]",
                                      )}
                                    >
                                      {entry.direction === "CREDIT" ? "+" : "−"}
                                      {displayAmount(Number(entry.amount))}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div className="rounded-2xl border border-dashed border-black/[0.1] bg-[#FBFBFD] p-8 text-center text-sm text-[#6E6E73]">
                            No statement entries found for this date range.
                          </div>
                        )}
                      </>
                    )}
                  </CardContent>
                </Card>
              </TabPanelMotion>
            )}

            {/* LOANS TAB */}
            {tab === "loans" && (
              <TabPanelMotion key="loans">
                <div className="grid gap-6 lg:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">
                        Apply for a Loan
                      </CardTitle>
                      <CardDescription>
                        Fast underwriting with transparent monthly estimates
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form className="space-y-4" onSubmit={applyLoan}>
                        <div className="space-y-1.5">
                          <Label htmlFor="loan-amt">
                            Loan Amount (min ₹1,000)
                          </Label>
                          <Input
                            id="loan-amt"
                            type="number"
                            min="1000"
                            value={loanAmount}
                            onChange={(e) => setLoanAmount(e.target.value)}
                            required
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="loan-tenure">Tenure (months)</Label>
                          <Input
                            id="loan-tenure"
                            type="number"
                            min="1"
                            max="360"
                            value={loanTenure}
                            onChange={(e) => setLoanTenure(e.target.value)}
                            required
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="loan-purpose">Purpose</Label>
                          <Input
                            id="loan-purpose"
                            value={loanPurpose}
                            onChange={(e) => setLoanPurpose(e.target.value)}
                            required
                          />
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {LOAN_PURPOSES.map((p) => (
                              <button
                                key={p}
                                type="button"
                                onClick={() => setLoanPurpose(p)}
                                className={cn(
                                  "rounded-full border px-3 py-1 text-xs font-medium transition",
                                  loanPurpose === p
                                    ? "border-[#0071E3] bg-[#EBF4FF] text-[#0051A8]"
                                    : "border-black/[0.08] bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F]",
                                )}
                              >
                                {p}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Illustrative EMI Estimator */}
                        <div className="rounded-2xl border border-[#0071E3]/15 bg-[#EBF4FF]/55 p-4">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-[#6E6E73]">
                              Estimated Monthly EMI (10.5% p.a.)
                            </span>
                            <span className="font-display text-lg font-semibold text-[#0051A8] tabular-nums">
                              {formatCurrency(estimatedEmi)}/mo
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-[#6E6E73]">
                            Final interest rate and terms are confirmed upon
                            admin review.
                          </p>
                        </div>

                        <Button
                          type="submit"
                          className="w-full"
                          disabled={busy}
                        >
                          Submit Loan Application
                        </Button>
                      </form>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">
                        Your Loan Portfolio
                      </CardTitle>
                      <CardDescription>
                        Track pending applications and approved facilities
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {loans.map((loan) => (
                        <div
                          key={loan.loanId}
                          className="rounded-2xl border border-black/[0.06] bg-[#FBFBFD] p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="font-display text-xl font-semibold text-[#1D1D1F] tabular-nums">
                                {displayAmount(Number(loan.amount))}
                              </p>
                              <p className="text-xs text-[#6E6E73]">
                                {loan.purpose} · {loan.tenureMonths} months
                                {loan.interestRate
                                  ? ` · ${loan.interestRate}% APR`
                                  : ""}
                              </p>
                            </div>
                            <Badge variant={statusBadgeVariant(loan.status)}>
                              {loan.status}
                            </Badge>
                          </div>
                          <p className="mt-3 border-t border-black/[0.05] pt-2 font-mono text-[11px] text-[#86868B]">
                            Loan ID: {loan.loanId}
                          </p>
                        </div>
                      ))}
                      {loans.length === 0 && (
                        <div className="rounded-2xl border border-dashed border-black/[0.1] bg-[#FBFBFD] p-8 text-center">
                          <Landmark className="mx-auto h-8 w-8 text-[#86868B]" />
                          <p className="mt-2 text-sm font-medium text-[#1D1D1F]">
                            No active loans
                          </p>
                          <p className="mt-1 text-xs text-[#6E6E73]">
                            Apply on the left or ask AI Concierge about
                            eligibility.
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabPanelMotion>
            )}

            {/* NOTIFICATIONS TAB */}
            {tab === "notifications" && (
              <TabPanelMotion key="notifications">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">Banking Alerts</CardTitle>
                      <CardDescription>
                        Real-time transfer, account, and loan status
                        notifications
                      </CardDescription>
                    </div>
                    {unreadCount > 0 && (
                      <Badge variant="default">{unreadCount} unread</Badge>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={cn(
                          "rounded-2xl border p-4 transition",
                          !n.read
                            ? "border-[#0071E3]/20 bg-[#EBF4FF]/45"
                            : "border-black/[0.06] bg-[#FBFBFD]",
                        )}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <span
                              className={cn(
                                "mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full",
                                !n.read ? "bg-[#0071E3]" : "bg-black/20",
                              )}
                            />
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-semibold text-[#1D1D1F]">
                                  {n.title}
                                </p>
                                {n.type && (
                                  <Badge
                                    variant="neutral"
                                    className="text-[10px]"
                                  >
                                    {n.type}
                                  </Badge>
                                )}
                              </div>
                              <p className="mt-1 text-sm text-[#6E6E73]">
                                {n.message}
                              </p>
                              <p className="mt-1.5 text-xs text-[#86868B]">
                                {formatDate(n.createdAt)}
                              </p>
                            </div>
                          </div>
                          {!n.read && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                void notificationsApi.markRead(n.id).then(loadAll)
                              }
                            >
                              <Check className="h-3.5 w-3.5" />
                              Mark read
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                    {notifications.length === 0 && (
                      <div className="rounded-2xl border border-dashed border-black/[0.1] bg-[#FBFBFD] p-10 text-center">
                        <Bell className="mx-auto h-8 w-8 text-[#86868B]" />
                        <p className="mt-2 text-sm font-medium text-[#1D1D1F]">
                          You’re all caught up
                        </p>
                        <p className="mt-1 text-xs text-[#6E6E73]">
                          New account and transfer alerts will appear here.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabPanelMotion>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
