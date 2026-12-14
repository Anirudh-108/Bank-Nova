import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Database,
  FileCheck2,
  Loader2,
  RefreshCw,
  Search,
  Shield,
  Snowflake,
  Unlock,
  Users,
  XCircle,
} from "lucide-react";
import { adminApi, aiApi, loansApi, type AuditEvent } from "@/api/banking";
import { getErrorMessage } from "@/api/client";
import type { Account, Loan, UserProfile } from "@/api/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FlipText } from "@/components/ui/flip-text";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { cn, formatCurrency } from "@/lib/utils";

type AdminTab = "customers" | "accounts" | "loans" | "audit";

function statusVariant(status: string) {
  const s = status.toUpperCase();
  if (s === "ACTIVE" || s === "APPROVED") return "success" as const;
  if (s === "PENDING") return "warning" as const;
  if (s === "FROZEN" || s === "REJECTED") return "danger" as const;
  return "neutral" as const;
}

function getInitials(name?: string) {
  if (!name) return "U";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function formatDate(iso?: string) {
  if (!iso) return "—";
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

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<AdminTab>("loans");

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [audit, setAudit] = useState<AuditEvent[]>([]);

  // Filters
  const [customerQuery, setCustomerQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "CUSTOMER" | "ADMIN">("ALL");

  const [accountQuery, setAccountQuery] = useState("");
  const [accountTypeFilter, setAccountTypeFilter] = useState<"ALL" | "SAVINGS" | "CURRENT">("ALL");
  const [accountStatusFilter, setAccountStatusFilter] = useState<"ALL" | "ACTIVE" | "FROZEN" | "CLOSED">("ALL");

  const [loanQuery, setLoanQuery] = useState("");
  const [loanStatusFilter, setLoanStatusFilter] = useState<"ALL" | "PENDING" | "APPROVED" | "REJECTED">("ALL");

  const [auditQuery, setAuditQuery] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const [uRes, aRes, lRes, audRes] = await Promise.allSettled([
        adminApi.listUsers(),
        adminApi.listAllAccounts(),
        adminApi.listAllLoans(),
        adminApi.audit(),
      ]);

      const failures: string[] = [];
      if (uRes.status === "fulfilled" && uRes.value.success) {
        setUsers(uRes.value.data ?? []);
      } else {
        failures.push("customers");
      }

      if (aRes.status === "fulfilled" && aRes.value.success) {
        setAccounts(aRes.value.data ?? []);
      } else {
        failures.push("accounts");
      }

      if (lRes.status === "fulfilled" && lRes.value.success) {
        setLoans(lRes.value.data ?? []);
      } else {
        failures.push("loans");
      }

      if (audRes.status === "fulfilled" && audRes.value.success) {
        setAudit(audRes.value.data ?? []);
      } else {
        failures.push("audit log");
      }

      if (failures.length > 0) {
        setError(
          `Some admin datasets could not be loaded (${failures.join(", ")}). Make sure backend services are rebuilt and running.`,
        );
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const userById = useMemo(
    () => new Map(users.map((u) => [u.userId, u])),
    [users],
  );

  const accountsByUserId = useMemo(() => {
    const map = new Map<number, Account[]>();
    for (const a of accounts) {
      const list = map.get(a.userId) ?? [];
      list.push(a);
      map.set(a.userId, list);
    }
    return map;
  }, [accounts]);

  const pendingLoansCount = useMemo(
    () => loans.filter((l) => l.status.toUpperCase() === "PENDING").length,
    [loans],
  );

  const frozenAccountsCount = useMemo(
    () => accounts.filter((a) => a.status === "FROZEN").length,
    [accounts],
  );

  const totalPlatformDeposits = useMemo(
    () =>
      accounts
        .filter((a) => a.status !== "CLOSED")
        .reduce((sum, a) => sum + Number(a.balance || 0), 0),
    [accounts],
  );

  const filteredUsers = useMemo(() => {
    const q = customerQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "ALL" && u.role.toUpperCase() !== roleFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        String(u.userId).includes(q)
      );
    });
  }, [users, customerQuery, roleFilter]);

  const filteredAccounts = useMemo(() => {
    const q = accountQuery.trim().toLowerCase();
    return accounts.filter((a) => {
      if (accountTypeFilter !== "ALL" && a.accountType !== accountTypeFilter) return false;
      if (accountStatusFilter !== "ALL" && a.status !== accountStatusFilter) return false;
      if (!q) return true;
      const owner = userById.get(a.userId);
      return (
        a.accountNumber.toLowerCase().includes(q) ||
        String(a.userId).includes(q) ||
        (owner?.fullName.toLowerCase().includes(q) ?? false) ||
        (owner?.email.toLowerCase().includes(q) ?? false)
      );
    });
  }, [accounts, accountQuery, accountTypeFilter, accountStatusFilter, userById]);

  const filteredLoans = useMemo(() => {
    const q = loanQuery.trim().toLowerCase();
    return loans.filter((l) => {
      if (loanStatusFilter !== "ALL" && l.status.toUpperCase() !== loanStatusFilter) return false;
      if (!q) return true;
      const owner = userById.get(l.userId);
      return (
        l.loanId.toLowerCase().includes(q) ||
        l.purpose.toLowerCase().includes(q) ||
        String(l.userId).includes(q) ||
        (owner?.fullName.toLowerCase().includes(q) ?? false) ||
        (owner?.email.toLowerCase().includes(q) ?? false)
      );
    });
  }, [loans, loanQuery, loanStatusFilter, userById]);

  const filteredAudit = useMemo(() => {
    const q = auditQuery.trim().toLowerCase();
    if (!q) return audit;
    return audit.filter(
      (e) =>
        e.eventType.toLowerCase().includes(q) ||
        e.resourceType.toLowerCase().includes(q) ||
        e.resourceId.toLowerCase().includes(q) ||
        String(e.actorUserId ?? "").includes(q),
    );
  }, [audit, auditQuery]);

  async function decideLoan(loanId: string, action: "approve" | "reject") {
    setActionId(loanId);
    setError("");
    setMessage("");
    try {
      const res =
        action === "approve"
          ? await loansApi.approve(loanId)
          : await loansApi.reject(loanId);
      if (!res.success) throw new Error(res.message);
      setMessage(`Loan ${loanId} ${action}d successfully.`);
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionId(null);
    }
  }

  async function toggleFreeze(accountNumber: string, action: "freeze" | "unfreeze") {
    setActionId(accountNumber);
    setError("");
    setMessage("");
    try {
      const res =
        action === "freeze"
          ? await adminApi.freezeAccount(accountNumber)
          : await adminApi.unfreezeAccount(accountNumber);
      if (!res.success) throw new Error(res.message);
      setMessage(`Account ${accountNumber} is now ${res.data?.status}.`);
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionId(null);
    }
  }

  async function reindexKnowledge() {
    setActionId("reindex");
    setError("");
    setMessage("");
    try {
      const res = await aiApi.reindex(true);
      if (!res.success) throw new Error(res.message);
      setMessage(
        `AI knowledge base reindexed: ${res.data?.sourcesProcessed ?? 0} sources, ${res.data?.chunksUpserted ?? 0} chunks.`,
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionId(null);
    }
  }

  const tabs: {
    id: AdminTab;
    label: string;
    icon: typeof Users;
    badge?: number;
  }[] = [
    { id: "loans", label: "Loan Queue", icon: FileCheck2, badge: pendingLoansCount },
    { id: "customers", label: "Customers", icon: Users, badge: users.length },
    { id: "accounts", label: "Accounts", icon: CreditCard, badge: accounts.length },
    { id: "audit", label: "Audit & AI", icon: Activity },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Executive Header */}
        <div className="bank-card-navy relative overflow-hidden rounded-3xl p-6 text-white shadow-bank-card sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-sky-400/15 blur-2xl" />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-sky-200">
                <Shield className="h-3.5 w-3.5" />
                Operations & Compliance Console
              </div>
              <h1 className="mt-3 font-outfit text-2xl font-semibold tracking-tight sm:text-3xl">
                Welcome,{" "}
                <FlipText className="text-sky-300">
                  {user?.fullName?.split(" ")[0] ?? "Admin"}
                </FlipText>
              </h1>
              <p className="mt-1 text-sm text-sky-100/75">{user?.email}</p>
            </div>
            <Button
              variant="secondary"
              onClick={() => void loadAll()}
              disabled={busy}
              className="border-white/15 bg-white text-brand-navy hover:bg-sky-50"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Sync All Data
            </Button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card
            className="cursor-pointer p-5 transition hover:border-brand/30"
            onClick={() => setTab("customers")}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Registered Users</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 font-outfit text-2xl font-semibold text-brand-navy tabular-nums">
              {users.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {users.filter((u) => u.role === "CUSTOMER").length} customers ·{" "}
              {users.filter((u) => u.role === "ADMIN").length} admins
            </p>
          </Card>

          <Card
            className="cursor-pointer p-5 transition hover:border-brand/30"
            onClick={() => setTab("accounts")}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Platform Deposits</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 text-brand-green">
                <CreditCard className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 font-outfit text-2xl font-semibold text-brand-navy tabular-nums">
              {formatCurrency(totalPlatformDeposits)}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {accounts.length} accounts · {frozenAccountsCount} frozen
            </p>
          </Card>

          <Card
            className="cursor-pointer p-5 transition hover:border-brand/30"
            onClick={() => setTab("loans")}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Pending Loan Reviews</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <FileCheck2 className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 font-outfit text-2xl font-semibold text-brand-navy tabular-nums">
              {pendingLoansCount}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Out of {loans.length} total applications
            </p>
          </Card>

          <Card
            className="cursor-pointer p-5 transition hover:border-brand/30"
            onClick={() => setTab("audit")}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Recent Audit Events</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-brand-navy">
                <Activity className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 font-outfit text-2xl font-semibold text-brand-navy tabular-nums">
              {audit.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">Immutable compliance log</p>
          </Card>
        </div>

        {/* Status Feedback */}
        {(error || message) && (
          <div
            className={cn(
              "flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-sm font-medium",
              error
                ? "border-rose-200 bg-rose-50 text-rose-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-800",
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
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition",
                  active
                    ? "border-brand/20 bg-brand text-white shadow-xs"
                    : "border-slate-200/90 bg-white text-slate-600 hover:border-slate-300 hover:text-brand-navy",
                )}
              >
                <t.icon className="h-4 w-4" />
                {t.label}
                {typeof t.badge === "number" && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] tabular-nums",
                      active
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-600",
                    )}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* LOANS QUEUE TAB */}
        {tab === "loans" && (
          <Card>
            <CardHeader className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-lg">Loan Underwriting Queue</CardTitle>
                  <CardDescription>
                    Review customer loan applications and issue inline decisions
                  </CardDescription>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(["ALL", "PENDING", "APPROVED", "REJECTED"] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setLoanStatusFilter(status)}
                      className={cn(
                        "rounded-lg border px-3 py-1.5 text-xs font-semibold transition",
                        loanStatusFilter === status
                          ? "border-brand bg-brand-soft text-brand-premium"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
                      )}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={loanQuery}
                  onChange={(e) => setLoanQuery(e.target.value)}
                  placeholder="Search by loan ID, customer name, email, or purpose…"
                  className="pl-10"
                />
              </div>
            </CardHeader>
            <CardContent>
              {filteredLoans.length > 0 ? (
                <div className="space-y-3">
                  {filteredLoans.map((l) => {
                    const owner = userById.get(l.userId);
                    const isPending = l.status.toUpperCase() === "PENDING";
                    const isWorking = actionId === l.loanId;
                    return (
                      <div
                        key={l.loanId}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 transition hover:bg-white hover:shadow-xs"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-outfit text-lg font-semibold text-brand-navy tabular-nums">
                              {formatCurrency(l.amount)}
                            </span>
                            <Badge variant={statusVariant(l.status)}>{l.status}</Badge>
                            <span className="text-xs text-slate-500">
                              {l.tenureMonths} mo · {l.interestRate}% APR · {l.purpose}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600">
                            Applicant:{" "}
                            <span className="font-semibold text-brand-navy">
                              {owner ? `${owner.fullName} (${owner.email})` : `User #${l.userId}`}
                            </span>
                          </p>
                          <p className="font-mono text-[11px] text-slate-400">
                            ID: {l.loanId} · Applied {formatDate(l.createdAt)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            disabled={!isPending || isWorking}
                            onClick={() => void decideLoan(l.loanId, "approve")}
                          >
                            {isWorking ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={!isPending || isWorking}
                            onClick={() => void decideLoan(l.loanId, "reject")}
                            className="border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="py-12 text-center text-sm text-slate-400">
                  No loan applications match your filters.
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {/* CUSTOMERS DIRECTORY TAB */}
        {tab === "customers" && (
          <Card>
            <CardHeader className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-lg">Customers Directory</CardTitle>
                  <CardDescription>
                    Search all registered users and inspect their account footprint
                  </CardDescription>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(["ALL", "CUSTOMER", "ADMIN"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRoleFilter(r)}
                      className={cn(
                        "rounded-lg border px-3 py-1.5 text-xs font-semibold transition",
                        roleFilter === r
                          ? "border-brand bg-brand-soft text-brand-premium"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
                      )}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={customerQuery}
                  onChange={(e) => setCustomerQuery(e.target.value)}
                  placeholder="Search by customer name, email, or user ID…"
                  className="pl-10"
                />
              </div>
            </CardHeader>
            <CardContent>
              {filteredUsers.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {filteredUsers.map((u) => {
                    const userAccounts = accountsByUserId.get(u.userId) ?? [];
                    const totalBal = userAccounts
                      .filter((a) => a.status !== "CLOSED")
                      .reduce((sum, a) => sum + Number(a.balance || 0), 0);
                    return (
                      <div
                        key={u.userId}
                        className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-navy font-outfit text-xs font-semibold text-white">
                            {getInitials(u.fullName)}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-semibold text-brand-navy">
                                {u.fullName}
                              </p>
                              <Badge variant={u.role === "ADMIN" ? "navy" : "default"}>
                                {u.role}
                              </Badge>
                              <span className="font-mono text-[11px] text-slate-400">
                                #{u.userId}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500">{u.email}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <p className="text-xs text-slate-400">Accounts</p>
                            <p className="font-outfit text-sm font-semibold text-brand-navy tabular-nums">
                              {userAccounts.length}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-slate-400">Total Balance</p>
                            <p className="font-outfit text-sm font-semibold text-brand-navy tabular-nums">
                              {formatCurrency(totalBal)}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setAccountQuery(u.email);
                              setAccountStatusFilter("ALL");
                              setAccountTypeFilter("ALL");
                              setTab("accounts");
                            }}
                          >
                            View Accounts
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="py-12 text-center text-sm text-slate-400">
                  No users match your filters.
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {/* ACCOUNTS DIRECTORY TAB */}
        {tab === "accounts" && (
          <Card>
            <CardHeader className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-lg">All Bank Accounts</CardTitle>
                  <CardDescription>
                    Filter by account type or status and manage risk controls inline
                  </CardDescription>
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="flex gap-1">
                    {(["ALL", "SAVINGS", "CURRENT"] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setAccountTypeFilter(type)}
                        className={cn(
                          "rounded-lg border px-2.5 py-1 text-xs font-semibold transition",
                          accountTypeFilter === type
                            ? "border-brand bg-brand-soft text-brand-premium"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
                        )}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-1">
                    {(["ALL", "ACTIVE", "FROZEN", "CLOSED"] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setAccountStatusFilter(st)}
                        className={cn(
                          "rounded-lg border px-2.5 py-1 text-xs font-semibold transition",
                          accountStatusFilter === st
                            ? "border-brand-navy bg-brand-navy text-white"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
                        )}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={accountQuery}
                  onChange={(e) => setAccountQuery(e.target.value)}
                  placeholder="Search by account number, owner name, email, or user ID…"
                  className="pl-10"
                />
              </div>
            </CardHeader>
            <CardContent>
              {filteredAccounts.length > 0 ? (
                <div className="space-y-3">
                  {filteredAccounts.map((a) => {
                    const owner = userById.get(a.userId);
                    const isWorking = actionId === a.accountNumber;
                    return (
                      <div
                        key={a.accountNumber}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 transition hover:bg-white hover:shadow-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-semibold text-brand-navy">
                              {a.accountNumber}
                            </span>
                            <Badge variant="neutral">{a.accountType}</Badge>
                            <Badge variant={statusVariant(a.status)}>{a.status}</Badge>
                          </div>
                          <p className="text-xs text-slate-600">
                            Owner:{" "}
                            <span className="font-semibold text-brand-navy">
                              {owner ? `${owner.fullName} (${owner.email})` : `User #${a.userId}`}
                            </span>
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Opened {formatDate(a.createdAt)}
                          </p>
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="font-outfit text-lg font-semibold text-brand-navy tabular-nums">
                            {formatCurrency(Number(a.balance))}
                          </span>

                          {a.status === "ACTIVE" && (
                            <Button
                              size="sm"
                              variant="destructive"
                              disabled={isWorking}
                              onClick={() => void toggleFreeze(a.accountNumber, "freeze")}
                            >
                              {isWorking ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Snowflake className="h-3.5 w-3.5" />
                              )}
                              Freeze
                            </Button>
                          )}

                          {a.status === "FROZEN" && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={isWorking}
                              onClick={() => void toggleFreeze(a.accountNumber, "unfreeze")}
                            >
                              {isWorking ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Unlock className="h-3.5 w-3.5" />
                              )}
                              Unfreeze
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="py-12 text-center text-sm text-slate-400">
                  No accounts match your filters.
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {/* AUDIT & AI TAB */}
        {tab === "audit" && (
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-brand-navy">
                      <Activity className="h-4 w-4" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Immutable Audit Trail</CardTitle>
                      <CardDescription>
                        System-wide security and ledger events
                      </CardDescription>
                    </div>
                  </div>
                  <Badge variant="neutral">{filteredAudit.length} events</Badge>
                </div>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    value={auditQuery}
                    onChange={(e) => setAuditQuery(e.target.value)}
                    placeholder="Filter by event type, resource ID, or actor…"
                    className="pl-10"
                  />
                </div>
              </CardHeader>
              <CardContent className="max-h-[30rem] space-y-2.5 overflow-y-auto">
                {filteredAudit.map((e) => (
                  <div
                    key={e.id}
                    className="rounded-2xl border border-slate-200/80 bg-slate-50/60 px-4 py-3 text-sm transition hover:bg-white"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="default" className="font-mono text-[11px]">
                        {e.eventType}
                      </Badge>
                      <span className="text-xs tabular-nums text-slate-400">
                        {formatDate(e.createdAt)}
                      </span>
                    </div>
                    <p className="mt-2 font-mono text-xs text-slate-600">
                      {e.resourceType} · {e.resourceId}
                      {e.actorUserId != null ? ` · Actor #${e.actorUserId}` : ""}
                    </p>
                  </div>
                ))}
                {filteredAudit.length === 0 && (
                  <p className="py-10 text-center text-sm text-slate-400">
                    No audit events match your filter.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-brand-green">
                    <Database className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">RAG Knowledge Base</CardTitle>
                    <CardDescription>pgvector policy embeddings</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-relaxed text-slate-500">
                  Force re-embedding of classpath BankNova policy documents into
                  pgvector for the customer AI Concierge.
                </p>
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={actionId === "reindex"}
                  onClick={() => void reindexKnowledge()}
                >
                  {actionId === "reindex" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                  Force Reindex Policy Docs
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
