import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowDownLeft, ArrowUpRight, RotateCcw, Plus, Sparkles, WalletCards } from "lucide-react";
import api from "../api/axios.js";
import Burst from "../components/Burst.jsx";
import { CountUp, EmptyState, ErrorBox, PageHeader, stagger, rise } from "../components/ui.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { apiError, dateTime, money, newIdempotencyKey } from "../utils/format.js";

const QUICK = [500, 1000, 2000, 5000];
const TX_LOOK = {
  topup: { icon: ArrowDownLeft, tone: "bg-mint-300/50 text-emerald-700", sign: "+" },
  payment: { icon: ArrowUpRight, tone: "bg-rose-500/15 text-rose-600", sign: "−" },
  refund: { icon: RotateCcw, tone: "bg-sky-100 text-sky-600", sign: "+" },
};

export default function WalletPage() {
  const { t, lang } = useLanguage();
  const toast = useToast();
  const [wallet, setWallet] = useState(null);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [burst, setBurst] = useState(0);
  const key = useRef(null); // same key while retrying the same top-up, fresh key for a new one

  const load = useCallback(() => {
    api.get("/wallet").then((res) => setWallet(res.data)).catch(() => setWallet({ balance: 0, transactions: [] }));
  }, []);
  useEffect(load, [load]);

  const topUp = async (value) => {
    const number = Number(value);
    if (!Number.isInteger(number) || number < 1 || number > 50000) return setError(t("amountRule"));
    setBusy(true); setError("");
    key.current = key.current || newIdempotencyKey();
    try {
      const res = await api.post("/wallet/topup", { amount: number }, { headers: { "Idempotency-Key": key.current } });
      key.current = null;
      setAmount("");
      setBurst((n) => n + 1);
      toast.success(t("topUpDone"), money(number, lang));
      setWallet((w) => ({ ...w, balance: res.data.balance }));
      load();
    } catch (err) {
      if (err.response) key.current = null;
      setError(apiError(err, t("somethingWrong")));
    } finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader title={t("wallet")} subtitle={t("walletSubtitle")} />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-6">
          {/* Balance card */}
          <motion.div initial={{ opacity: 0, rotateX: 20 }} animate={{ opacity: 1, rotateX: 0 }} className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-ink via-brand-700 to-brand-500 p-7 text-white shadow-glow">
            {burst > 0 && <Burst key={burst} />}
            <span className="absolute -end-12 -top-14 h-52 w-52 animate-blob bg-rose-500/40" />
            <span className="absolute -bottom-16 start-8 h-40 w-40 animate-blob bg-mint-400/25" style={{ animationDelay: "-5s" }} />
            <div className="relative">
              <p className="flex items-center gap-2 text-sm font-semibold text-white/75"><WalletCards size={18} />{t("walletBalance")}</p>
              <p className="mt-3 font-display text-5xl font-extrabold tracking-tight">
                {wallet ? <CountUp value={wallet.balance} format={(n) => money(n, lang)} /> : "..."}
              </p>
            </div>
          </motion.div>

          {/* Top up */}
          <div className="card !p-6">
            <h2 className="mb-3 flex items-center gap-2 font-display text-xl font-bold"><Sparkles size={20} className="text-rose-500" />{t("topUp")}</h2>
            <div className="mb-3 grid grid-cols-4 gap-2">
              {QUICK.map((q) => (
                <button key={q} type="button" disabled={busy} onClick={() => topUp(q)} className="btn-ghost !px-2 !py-3 font-bold hover:!border-brand-400">+{q.toLocaleString()}</button>
              ))}
            </div>
            <div className="flex gap-2">
              <input type="number" min="1" max="50000" inputMode="numeric" className="input" placeholder={t("customAmount")} value={amount} onChange={(e) => setAmount(e.target.value)} />
              <button type="button" disabled={busy || !amount} onClick={() => topUp(amount)} className="btn-primary shrink-0"><Plus size={18} />{t("add")}</button>
            </div>
            <p className="mt-2 text-xs text-ink-mute">{t("amountRule")}</p>
            <div className="mt-3"><ErrorBox message={error} /></div>
          </div>
        </div>

        {/* History */}
        <section>
          <h2 className="mb-3 font-display text-xl font-bold">{t("transactions")}</h2>
          {wallet && wallet.transactions?.length === 0 ? (
            <EmptyState title={t("noTransactions")} hint={t("noTransactionsHint")} />
          ) : (
            <motion.ul variants={stagger} initial="hidden" animate="show" className="space-y-2.5">
              {wallet?.transactions?.map((tx) => {
                const look = TX_LOOK[tx.type];
                const Icon = look.icon;
                return (
                  <motion.li key={tx._id} variants={rise} className={`card flex items-center gap-4 !p-4 ${tx.status === "failed" ? "opacity-50" : ""}`}>
                    <span className={`grid h-11 w-11 place-items-center rounded-2xl ${look.tone}`}><Icon size={20} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold">{t(`tx_${tx.type}`)}{tx.status !== "completed" && <span className="ms-2 text-xs font-semibold text-ink-mute">({t(`txs_${tx.status}`)})</span>}</p>
                      <p className="text-xs text-ink-mute">{dateTime(tx.createdAt, lang)}{tx.receiptNumber && ` · ${tx.receiptNumber}`}</p>
                    </div>
                    <p dir="ltr" className={`font-display text-lg font-extrabold ${tx.type === "payment" ? "text-rose-600" : "text-emerald-600"}`}>{look.sign}{money(tx.amount, lang)}</p>
                  </motion.li>
                );
              })}
            </motion.ul>
          )}
        </section>
      </div>
    </div>
  );
}
