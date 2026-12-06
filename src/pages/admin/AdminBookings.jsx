import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader, PaymentChip, SkeletonList, StatusChip, EmptyState } from "../../components/ui.jsx";
import { Pager, SearchBox, Select, Table, useDebounced } from "../../components/AdminBits.jsx";
import api from "../../api/axios.js";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { dateTime, money } from "../../utils/format.js";

const LIMIT = 15;
const STATUSES = ["Requested", "Accepted", "On the way", "In progress", "Completed", "Cancelled"];

export default function AdminBookings() {
  const { t, lang } = useLanguage();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const q = useDebounced(search);

  useEffect(() => { setPage(1); }, [q, status, paymentStatus]);
  useEffect(() => {
    setData(null);
    api.get("/admin/bookings", { params: { search: q || undefined, status: status || undefined, paymentStatus: paymentStatus || undefined, page, limit: LIMIT } })
      .then((res) => setData(res.data)).catch(() => setData({ bookings: [], total: 0 }));
  }, [q, status, paymentStatus, page]);

  return (
    <div>
      <PageHeader title={t("bookings")} subtitle={t("adminBookingsSubtitle")} />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchBox value={search} onChange={setSearch} placeholder={t("searchBookings")} />
        <Select value={status} onChange={setStatus}><option value="">{t("allStatuses")}</option>{STATUSES.map((s) => <option key={s} value={s}>{t(`st_${s}`)}</option>)}</Select>
        <Select value={paymentStatus} onChange={setPaymentStatus}><option value="">{t("allPayments")}</option>{["unpaid", "paid", "refunded"].map((s) => <option key={s} value={s}>{t(`pay_${s}`)}</option>)}</Select>
      </div>

      {data === null ? <SkeletonList rows={5} height="h-14" /> : data.bookings.length === 0 ? <EmptyState title={t("noResults")} /> : (
        <>
          <Table head={[t("trackingNumber"), t("service"), t("customerLabel"), t("providerLabel"), t("status"), t("price"), t("scheduledAt")]}>
            {data.bookings.map((b) => (
              <tr key={b._id} className="border-b border-brand-50 transition hover:bg-brand-50/60">
                <td className="px-4 py-3 font-bold"><Link to={`/bookings/${b._id}`} className="text-brand-600 hover:underline">{b.trackingNumber}</Link></td>
                <td className="px-4 py-3">{b.category?.name?.[lang]}</td>
                <td className="px-4 py-3">{b.customer?.name}</td>
                <td className="px-4 py-3 text-ink-soft">{b.provider?.name || "—"}</td>
                <td className="px-4 py-3"><div className="flex flex-wrap gap-1"><StatusChip status={b.status} /><PaymentChip status={b.paymentStatus} /></div></td>
                <td className="px-4 py-3 font-semibold">{money(b.price, lang)}</td>
                <td className="px-4 py-3 text-xs text-ink-soft">{dateTime(b.scheduledAt, lang)}</td>
              </tr>
            ))}
          </Table>
          <Pager page={page} total={data.total} limit={LIMIT} onPage={setPage} />
        </>
      )}
    </div>
  );
}
