import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { query } from "@/lib/db";
import { ROLES, labelOf } from "@/lib/constants";
import { formatDate, timeAgo } from "@/lib/format";
import { Badge, Card, Notice, PageHeader, inputClass } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { updateUserAction } from "./actions";
import { CreateUserForm } from "./Forms";

export const metadata: Metadata = { title: "Team" };
type SP = Promise<Record<string, string | string[] | undefined>>;

const ERRORS: Record<string, string> = {
  self: "You can't change your own role or deactivate yourself.",
  last: "At least one active super admin must remain.",
  password: "Passwords need at least 10 characters with letters and numbers.",
};

const ROLE_HELP: Record<string, string> = {
  super_admin: "Everything, including team and deletion.",
  admin: "All leads, listings, contacts, settings and integrations.",
  agent: "Their assigned leads; can edit (not publish) listings.",
  editor: "Listing content only. No leads or owner contacts.",
};

export default async function UsersPage({ searchParams }: { searchParams: SP }) {
  const me = await requireUser("users:manage");
  const sp = await searchParams;
  const users = await query<{ id: string; email: string; full_name: string; role: string; is_active: boolean; last_login_at: unknown; created_at: unknown }>(
    "select id, email, full_name, role, is_active, last_login_at, created_at from admin_users order by is_active desc, full_name",
  );
  const roles = ROLES.map((r) => ({ value: r.value as string, label: r.label as string }));
  const error = typeof sp.error === "string" ? ERRORS[sp.error] : undefined;

  return (
    <>
      {sp.saved === "1" && <Notice>Team updated.</Notice>}
      {error && <Notice tone="red">{error}</Notice>}
      <PageHeader title="Team" description="Who can sign in to the admin, and what each person can do." />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-3">
          {users.map((u) => {
            const self = u.id === me.id;
            return (
              <Card key={u.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-charcoal">
                      {u.full_name} {self && <span className="text-xs text-muted">(you)</span>}
                    </p>
                    <p className="text-sm text-muted">{u.email}</p>
                    <p className="mt-1 text-xs text-muted">
                      Last sign-in {u.last_login_at ? timeAgo(String(u.last_login_at instanceof Date ? u.last_login_at.toISOString() : u.last_login_at)) : "never"} · added{" "}
                      {formatDate(String(u.created_at instanceof Date ? u.created_at.toISOString() : u.created_at))}
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <Badge tone="dark">{labelOf(ROLES, u.role)}</Badge>
                    {!u.is_active && <Badge tone="red">Deactivated</Badge>}
                  </div>
                </div>
                {!self && (
                  <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-[#f0ece4] pt-4">
                    <form action={updateUserAction} className="flex items-end gap-2">
                      <input type="hidden" name="id" value={u.id} />
                      <input type="hidden" name="op" value="role" />
                      <select name="role" defaultValue={u.role} className={`${inputClass} !w-auto !py-1.5 text-sm`} aria-label={`Role for ${u.full_name}`}>
                        {roles.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                      <SubmitButton size="sm" variant="secondary">
                        Change role
                      </SubmitButton>
                    </form>
                    <form action={updateUserAction} className="flex items-end gap-2">
                      <input type="hidden" name="id" value={u.id} />
                      <input type="hidden" name="op" value="password" />
                      <input name="password" placeholder="New temporary password" className={`${inputClass} !w-52 !py-1.5 text-sm`} aria-label={`New password for ${u.full_name}`} />
                      <SubmitButton size="sm" variant="secondary">
                        Reset password
                      </SubmitButton>
                    </form>
                    <form action={updateUserAction} className="ml-auto">
                      <input type="hidden" name="id" value={u.id} />
                      <input type="hidden" name="op" value="toggle" />
                      <SubmitButton size="sm" variant={u.is_active ? "danger" : "secondary"} confirm={u.is_active ? `Deactivate ${u.full_name}? They will be signed out.` : undefined}>
                        {u.is_active ? "Deactivate" : "Reactivate"}
                      </SubmitButton>
                    </form>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
        <div className="space-y-6">
          <Card title="Add a team member">
            <CreateUserForm roles={roles} />
          </Card>
          <Card title="Roles">
            <dl className="space-y-2.5 text-sm">
              {roles.map((r) => (
                <div key={r.value}>
                  <dt className="font-medium text-charcoal">{r.label}</dt>
                  <dd className="text-muted">{ROLE_HELP[r.value]}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      </div>
    </>
  );
}
