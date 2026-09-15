import { useCallback, useEffect, useState, type FormEvent } from "react";
import { adminApi, aiApi, loansApi, type AuditEvent } from "@/api/banking";
import { getErrorMessage } from "@/api/client";
import type { Loan } from "@/api/types";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/utils";
import { Loader2, RefreshCw, Shield } from "lucide-react";

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [audit, setAudit] = useState<AuditEvent[]>([]);
  const [loanId, setLoanId] = useState("");
  const [loan, setLoan] = useState<Loan | null>(null);
  const [accountNumber, setAccountNumber] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadAudit = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const res = await adminApi.audit();
      setAudit(res.data ?? []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    void loadAudit();
  }, [loadAudit]);

  async function lookupLoan(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await loansApi.get(loanId.trim());
      if (!res.success || !res.data) throw new Error(res.message);
      setLoan(res.data);
    } catch (err) {
      setLoan(null);
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function decideLoan(action: "approve" | "reject") {
    if (!loan) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res =
        action === "approve"
          ? await loansApi.approve(loan.loanId)
          : await loansApi.reject(loan.loanId);
      if (!res.success) throw new Error(res.message);
      setLoan(res.data ?? null);
      setMessage(`Loan ${action}d`);
      await loadAudit();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function accountAction(action: "freeze" | "unfreeze") {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res =
        action === "freeze"
          ? await adminApi.freezeAccount(accountNumber.trim())
          : await adminApi.unfreezeAccount(accountNumber.trim());
      if (!res.success) throw new Error(res.message);
      setMessage(
        `Account ${res.data?.accountNumber} is now ${res.data?.status}`,
      );
      await loadAudit();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function reindexKnowledge() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await aiApi.reindex(true);
      if (!res.success) throw new Error(res.message);
      setMessage(
        `AI reindex: ${res.data?.sourcesProcessed ?? 0} sources, ${res.data?.chunksUpserted ?? 0} chunks`,
      );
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
          <p className="inline-flex items-center gap-2 text-sm font-medium text-brand">
            <Shield className="h-4 w-4" />
            Admin dashboard
          </p>
          <h1 className="font-outfit text-3xl font-semibold text-brand-navy">
            Hello, {user?.fullName}
          </h1>
          <p className="mt-1 text-slate-500">{user?.email}</p>
        </div>
        <Button variant="outline" onClick={() => void loadAudit()} disabled={busy}>
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Refresh audit
        </Button>
      </div>

      {(error || message) && (
        <div
          className={`mb-6 rounded-md border px-4 py-3 text-sm ${
            error
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {error || message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Loan decisions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form className="flex flex-col gap-3 sm:flex-row" onSubmit={lookupLoan}>
              <div className="flex-1 space-y-2">
                <Label htmlFor="loanId">Loan ID</Label>
                <Input
                  id="loanId"
                  value={loanId}
                  onChange={(e) => setLoanId(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="sm:mt-8" disabled={busy}>
                Look up
              </Button>
            </form>
            {loan && (
              <div className="space-y-3 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
                <p className="text-brand-navy">
                  {formatCurrency(loan.amount)} · {loan.tenureMonths} mo ·{" "}
                  {loan.status}
                </p>
                <p className="text-slate-500">{loan.purpose}</p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    disabled={busy || loan.status !== "PENDING"}
                    onClick={() => void decideLoan("approve")}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy || loan.status !== "PENDING"}
                    onClick={() => void decideLoan("reject")}
                  >
                    Reject
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Account controls</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="acct">Account number</Label>
              <Input
                id="acct"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button
                disabled={busy || !accountNumber.trim()}
                onClick={() => void accountAction("freeze")}
              >
                Freeze
              </Button>
              <Button
                variant="outline"
                disabled={busy || !accountNumber.trim()}
                onClick={() => void accountAction("unfreeze")}
              >
                Unfreeze
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">AI knowledge reindex</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-slate-500">
              Re-embed classpath policy docs into pgvector (admin only).
            </p>
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => void reindexKnowledge()}
            >
              Force reindex
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Recent audit events</CardTitle>
          </CardHeader>
          <CardContent className="max-h-[28rem] space-y-2 overflow-y-auto">
            {audit.map((e) => (
              <div
                key={e.id}
                className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              >
                <div className="flex flex-wrap justify-between gap-2 text-slate-600">
                  <span className="font-medium text-brand-navy">{e.eventType}</span>
                  <span className="text-slate-400">
                    {new Date(e.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="mt-1 text-slate-500">
                  {e.resourceType} {e.resourceId}
                  {e.actorUserId != null ? ` · actor ${e.actorUserId}` : ""}
                </p>
              </div>
            ))}
            {audit.length === 0 && (
              <p className="text-sm text-slate-400">No audit events yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
