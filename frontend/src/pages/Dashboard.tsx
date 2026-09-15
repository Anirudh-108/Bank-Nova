import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  accountsApi,
  loansApi,
  notificationsApi,
  transfersApi,
} from "@/api/banking";
import { getErrorMessage } from "@/api/client";
import type { Account, Loan, NotificationItem, Transfer } from "@/api/types";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn, formatCurrency } from "@/lib/utils";
import {
  Bell,
  Landmark,
  Loader2,
  PiggyBank,
  RefreshCw,
  Send,
} from "lucide-react";

type Tab = "overview" | "accounts" | "transfer" | "notifications" | "loans";

const tabs: { id: Tab; label: string; icon: typeof Landmark }[] = [
  { id: "overview", label: "Overview", icon: Landmark },
  { id: "accounts", label: "Accounts", icon: PiggyBank },
  { id: "transfer", label: "Transfer", icon: Send },
  { id: "notifications", label: "Alerts", icon: Bell },
  { id: "loans", label: "Loans", icon: Landmark },
];

const selectClass =
  "flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-brand-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand";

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
      setAccounts(a.data ?? []);
      setTransfers(t.data ?? []);
      setNotifications(n.data ?? []);
      setLoans(l.data ?? []);
      if (!depositAccount && a.data?.[0]) setDepositAccount(a.data[0].accountNumber);
      if (!fromAccount && a.data?.[0]) setFromAccount(a.data[0].accountNumber);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }, [depositAccount, fromAccount]);

  useEffect(() => {
    void loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalBalance = accounts
    .filter((a) => a.status === "ACTIVE")
    .reduce((sum, a) => sum + Number(a.balance), 0);

  async function openAccount(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await accountsApi.open(accountType);
      if (!res.success) throw new Error(res.message);
      setMessage(`Opened ${res.data?.accountNumber}`);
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
      setMessage("Deposit successful");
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
        toAccountNumber: toAccount,
        amount: Number(transferAmount),
      });
      if (!res.success) throw new Error(res.message);
      setMessage(`Transfer ${res.data?.transferId} — ${res.data?.status}`);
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
      setMessage(`Loan applied: ${res.data?.loanId}`);
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4 py-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-brand">Customer dashboard</p>
          <h1 className="font-outfit text-3xl font-semibold text-brand-navy">
            Hello, {user?.fullName}
          </h1>
          <p className="mt-1 text-slate-500">{user?.email}</p>
        </div>
        <Button variant="outline" onClick={() => void loadAll()} disabled={busy}>
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Refresh
        </Button>
      </div>

      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-500 transition hover:text-brand-premium",
              tab === t.id &&
                "border-b-2 border-brand bg-brand-soft/60 text-brand-premium",
            )}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      {(error || message) && (
        <div
          className={cn(
            "mb-6 rounded-md border px-4 py-3 text-sm",
            error
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700",
          )}
        >
          {error || message}
        </div>
      )}

      {tab === "overview" && (
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-base text-slate-500">
                Total balance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-outfit text-3xl font-semibold text-brand-navy">
                {formatCurrency(totalBalance)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base text-slate-500">Accounts</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-outfit text-3xl font-semibold text-brand-navy">
                {accounts.length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base text-slate-500">
                Unread alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-outfit text-3xl font-semibold text-brand-navy">
                {notifications.filter((n) => !n.read).length}
              </p>
            </CardContent>
          </Card>
          <Card className="md:col-span-3">
            <CardHeader>
              <CardTitle className="text-lg">Recent transfers</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {transfers.slice(0, 5).map((t) => (
                <div
                  key={t.transferId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                >
                  <span className="text-slate-600">
                    {t.fromAccountNumber} → {t.toAccountNumber}
                  </span>
                  <span className="font-medium text-brand-navy">
                    {formatCurrency(t.amount)}
                  </span>
                  <span className="font-medium text-brand">{t.status}</span>
                </div>
              ))}
              {transfers.length === 0 && (
                <p className="text-sm text-slate-400">No transfers yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "accounts" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Open account</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={openAccount}>
                <div className="space-y-2">
                  <Label>Type</Label>
                  <select
                    className={selectClass}
                    value={accountType}
                    onChange={(e) =>
                      setAccountType(e.target.value as "SAVINGS" | "CURRENT")
                    }
                  >
                    <option value="SAVINGS">SAVINGS</option>
                    <option value="CURRENT">CURRENT</option>
                  </select>
                </div>
                <Button type="submit" disabled={busy}>
                  Open account
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Deposit</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={deposit}>
                <div className="space-y-2">
                  <Label>Account</Label>
                  <select
                    className={selectClass}
                    value={depositAccount}
                    onChange={(e) => setDepositAccount(e.target.value)}
                  >
                    {accounts.map((a) => (
                      <option key={a.accountNumber} value={a.accountNumber}>
                        {a.accountNumber} ({a.accountType})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Amount</Label>
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" disabled={busy || !depositAccount}>
                  Deposit
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg">Your accounts</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {accounts.map((a) => (
                <div
                  key={a.accountNumber}
                  className="feature-card-dark rounded-lg p-4"
                >
                  <p className="font-outfit text-lg text-brand-navy">
                    {a.accountNumber}
                  </p>
                  <p className="text-sm text-slate-500">
                    {a.accountType} · {a.status}
                  </p>
                  <p className="mt-3 text-2xl font-semibold text-brand">
                    {formatCurrency(Number(a.balance))}
                  </p>
                </div>
              ))}
              {accounts.length === 0 && (
                <p className="text-sm text-slate-400">No accounts yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "transfer" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Send money</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={transfer}>
                <div className="space-y-2">
                  <Label>From</Label>
                  <select
                    className={selectClass}
                    value={fromAccount}
                    onChange={(e) => setFromAccount(e.target.value)}
                  >
                    {accounts.map((a) => (
                      <option key={a.accountNumber} value={a.accountNumber}>
                        {a.accountNumber}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>To account number</Label>
                  <Input
                    value={toAccount}
                    onChange={(e) => setToAccount(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Amount</Label>
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" disabled={busy}>
                  Transfer
                </Button>
              </form>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">History</CardTitle>
            </CardHeader>
            <CardContent className="max-h-96 space-y-2 overflow-y-auto">
              {transfers.map((t) => (
                <div
                  key={t.transferId}
                  className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                >
                  <div className="flex justify-between gap-2 text-slate-600">
                    <span>
                      {t.fromAccountNumber} → {t.toAccountNumber}
                    </span>
                    <span className="font-medium text-brand-navy">
                      {formatCurrency(t.amount)}
                    </span>
                  </div>
                  <p className="mt-1 font-medium text-brand">{t.status}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "notifications" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Notifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={cn(
                  "rounded-md border border-slate-200 bg-slate-50 px-4 py-3",
                  !n.read && "border-brand/30 bg-brand-soft",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-brand-navy">{n.title}</p>
                    <p className="mt-1 text-sm text-slate-500">{n.message}</p>
                  </div>
                  {!n.read && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        void notificationsApi.markRead(n.id).then(loadAll)
                      }
                    >
                      Mark read
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {notifications.length === 0 && (
              <p className="text-sm text-slate-400">No notifications.</p>
            )}
          </CardContent>
        </Card>
      )}

      {tab === "loans" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Apply for loan</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={applyLoan}>
                <div className="space-y-2">
                  <Label>Amount (≥ 1000)</Label>
                  <Input
                    type="number"
                    min="1000"
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Tenure (months)</Label>
                  <Input
                    type="number"
                    min="1"
                    max="360"
                    value={loanTenure}
                    onChange={(e) => setLoanTenure(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Purpose</Label>
                  <Input
                    value={loanPurpose}
                    onChange={(e) => setLoanPurpose(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" disabled={busy}>
                  Apply
                </Button>
              </form>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Your loans</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {loans.map((loan) => (
                <div
                  key={loan.loanId}
                  className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                >
                  <p className="text-brand-navy">
                    {formatCurrency(loan.amount)} · {loan.tenureMonths} mo
                  </p>
                  <p className="text-slate-500">{loan.purpose}</p>
                  <p className="font-medium text-brand">{loan.status}</p>
                </div>
              ))}
              {loans.length === 0 && (
                <p className="text-sm text-slate-400">No loans yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
