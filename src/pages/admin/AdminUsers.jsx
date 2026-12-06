import { useEffect, useState } from "react";
import api from "../../api/axios.js";
import { EmptyState, PageHeader, SkeletonList } from "../../components/ui.jsx";
import { Pager, SearchBox, Select, Table, useDebounced } from "../../components/AdminBits.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { apiError, dateOnly } from "../../utils/format.js";

const LIMIT = 15;

export default function AdminUsers() {
  const { t, lang } = useLanguage();
  const { user: me } = useAuth();
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const q = useDebounced(search);

  useEffect(() => { setPage(1); }, [q, role]);
  useEffect(() => {
    setData(null);
    api.get("/admin/users", { params: { search: q || undefined, role: role || undefined, page, limit: LIMIT } })
      .then((res) => setData(res.data)).catch(() => setData({ users: [], total: 0 }));
  }, [q, role, page]);

  const toggle = async (u) => {
    try {
      const res = await api.patch(`/admin/users/${u._id}/active`, { isActive: !u.isActive });
      setData((d) => ({ ...d, users: d.users.map((x) => (x._id === u._id ? res.data.user : x)) }));
      toast.success(res.data.user.isActive ? t("activated") : t("deactivated"), u.name);
    } catch (err) {
      toast.error(t("somethingWrong"), apiError(err, ""));
    }
  };

  return (
    <div>
      <PageHeader title={t("users")} subtitle={t("usersSubtitle")} />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchBox value={search} onChange={setSearch} placeholder={t("searchUsers")} />
        <Select value={role} onChange={setRole}><option value="">{t("allRoles")}</option>{["Customer", "Provider", "Admin"].map((r) => <option key={r} value={r}>{t(r.toLowerCase())}</option>)}</Select>
      </div>

      {data === null ? <SkeletonList rows={5} height="h-14" /> : data.users.length === 0 ? <EmptyState title={t("noResults")} /> : (
        <>
          <Table head={[t("name"), t("email"), t("phone"), t("role"), t("joined"), t("status")]}>
            {data.users.map((u) => (
              <tr key={u._id} className="border-b border-brand-50 transition hover:bg-brand-50/60">
                <td className="px-4 py-3 font-bold">{u.name}</td>
                <td className="px-4 py-3 text-ink-soft">{u.email}</td>
                <td className="px-4 py-3 text-ink-soft">{u.phone || "—"}</td>
                <td className="px-4 py-3"><span className="chip bg-brand-50 text-brand-700">{t(u.role.toLowerCase())}</span></td>
                <td className="px-4 py-3 text-xs text-ink-soft">{dateOnly(u.createdAt, lang)}</td>
                <td className="px-4 py-3">
                  {/* Switch: the server also refuses an admin deactivating themselves */}
                  <button type="button" disabled={u._id === me.id} onClick={() => toggle(u)} role="switch" aria-checked={u.isActive} aria-label={u.name}
                    className={`relative h-7 w-12 rounded-full transition disabled:opacity-40 ${u.isActive ? "bg-mint-500" : "bg-slate-300"}`}>
                    <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${u.isActive ? "start-6" : "start-1"}`} />
                  </button>
                </td>
              </tr>
            ))}
          </Table>
          <Pager page={page} total={data.total} limit={LIMIT} onPage={setPage} />
        </>
      )}
    </div>
  );
}
