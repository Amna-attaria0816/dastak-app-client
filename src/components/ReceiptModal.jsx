import { useEffect, useState } from "react";
import { Printer, BadgeCheck } from "lucide-react";
import api from "../api/axios.js";
import { Logo, Modal } from "./ui.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { dateTime, money } from "../utils/format.js";

// Loads and shows the receipt of a paid booking. "Print" uses the browser print dialog.
export default function ReceiptModal({ bookingId, open, onClose, preloaded }) {
  const { t, lang } = useLanguage();
  const [receipt, setReceipt] = useState(preloaded || null);

  useEffect(() => {
    if (!open || receipt) return;
    api.get(`/wallet/receipt/${bookingId}`).then((res) => setReceipt(res.data.receipt)).catch(() => {});
  }, [open, bookingId, receipt]);

  const Row = ({ label, value }) => (
    <div className="flex justify-between gap-4 border-b border-dashed border-brand-100 py-2 text-sm">
      <span className="text-ink-soft">{label}</span>
      <span className="text-end font-semibold">{value}</span>
    </div>
  );

  return (
    <Modal open={open} onClose={onClose}>
      {!receipt ? (
        <p className="py-10 text-center text-ink-soft">{t("loading")}</p>
      ) : (
        <div id="receipt-print">
          <div className="mb-4 flex items-center gap-3">
            <Logo size={44} animated={false} />
            <div>
              <p className="font-display text-xl font-extrabold">{t("receipt")}</p>
              <p className="text-xs text-ink-mute">{receipt.receiptNumber}</p>
            </div>
            <BadgeCheck className="ms-auto text-mint-500" size={30} />
          </div>
          <Row label={t("trackingNumber")} value={receipt.trackingNumber} />
          <Row label={t("service")} value={receipt.category?.name?.[lang]} />
          <Row label={t("customerLabel")} value={receipt.customer?.name} />
          {receipt.provider && <Row label={t("providerLabel")} value={receipt.provider.name} />}
          <Row label={t("area")} value={receipt.area} />
          <Row label={t("paidAt")} value={dateTime(receipt.paidAt, lang)} />
          <Row label={t("balanceAfter")} value={money(receipt.balanceAfter, lang)} />
          <div className="mt-4 flex items-end justify-between rounded-2xl bg-gradient-to-r from-brand-50 to-rose-400/10 p-4">
            <span className="text-sm font-semibold text-ink-soft">{t("amountPaid")}</span>
            <span className="font-display text-3xl font-extrabold text-brand-700">{money(receipt.amount, lang)}</span>
          </div>
          <button type="button" onClick={() => window.print()} className="btn-ghost mt-4 w-full print:hidden">
            <Printer size={18} />{t("print")}
          </button>
        </div>
      )}
    </Modal>
  );
}
