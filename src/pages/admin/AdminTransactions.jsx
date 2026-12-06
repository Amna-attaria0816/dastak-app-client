import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios.js";
import { EmptyState, PageHeader, SkeletonList } from "../../components/ui.jsx";
import { Pager, SearchBox, Select, Table, useDebounced } from "../../components/AdminBits.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { dateTime, money } from "../../utils/format.js";

const LIMIT = 15;
const TONE = { completed: "bg-mint-300/50 text-emerald-700", pending: "bg-peach-300/40 text-peach-500", failed: "bg-rose-500/15 text-rose-600" };

export default function AdminTransactions() {
  const { t, lang } = useLanguage();
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const q = useDebounced(search);

  useEffect(() => { setPage(1); }, [q, type, status]);
  useEffect(() => {
    setData(null);
    api.get("/admin/transactions", { params: { search: q || undefined, type: type || undefined, status: status || undefined, page, limit: LIMIT } })
      .then((res) => setData(res.data)).catch(() => setData({ transactions: [], total: 0 }));
  }, [q, type, status, page]);

  return (
    <div>
      <PageHeader title={t("payments")} subtitle={t("paymentsSubtitle")} />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchBox value={search} onChange={setSearch} placeholder={t("searchReceipt")} />
        <Select value={type} onChange={setType}><option value="">{t("allTypes")}</option>{["topup", "payment", "refund"].map((x) => <option key={x} value={x}>{t(`tx_${x}`)}</option>)}</Select>
        <Select value={status} onChange={setStatus}><option value="">{t("allStatuses")}</option>{["completed", "pending", "failed"].map((x) => <option key={x} value={x}>{t(`txs_${x}`)}</option>)}</Select>
      </div>

      {data === null ? <SkeletonList rows={5} height="h-14" /> : data.transactions.length === 0 ? <EmptyState title={t("noResults")} /> : (
        <>
          <Table head={[t("receipt"), t("customerLabel"), t("type"), t("amount"), t("status"), t("date")]}>
            {data.transactions.map((x) => (
              <tr key={x._id} className="border-b border-brand-50 transition hover:bg-brand-50/60">
                <td className="px-4 py-3 font-bold">
                  {x.booking ? <Link to={`/bookings/${x.booking._id}`} className="text-brand-600 hover:underline">{x.receiptNumber || x.booking.trackingNumber}</Link> : x.receiptNumber || "—"}
                </td>
                <td className="px-4 py-3">{x.user?.name}<p className="text-xs text-ink-mute">{x.user?.email}</p></td>
                <td className="px-4 py-3">{t(`tx_${x.type}`)}</td>
                <td className="px-4 py-3 font-semibold">{money(x.amount, lang)}</td>
                <td className="px-4 py-3"><span className={`chip ${TONE[x.status]}`}>{t(`txs_${x.status}`)}</span></td>
                <td className="px-4 py-3 text-xs text-ink-soft">{dateTime(x.createdAt, lang)}</td>
              </tr>
            ))}
          </Table>
          <Pager page={page} total={data.total} limit={LIMIT} onPage={setPage} />
        </>
      )}
    </div>
  );
}
