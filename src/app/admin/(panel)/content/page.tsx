import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { listArticlesAdmin } from "@/lib/content/articles";
import { listTeam, listTestimonials } from "@/lib/content/people";
import { ARTICLES } from "@/content/insights";
import { formatDate } from "@/lib/format";
import { Badge, Card, EmptyState, Field, Notice, PageHeader, adminButton, inputClass } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { deleteTeamMemberAction, deleteTestimonialAction, saveTeamMemberAction, saveTestimonialAction } from "./actions";

export const metadata: Metadata = { title: "Website content" };
type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function ContentPage({ searchParams }: { searchParams: SP }) {
  await requireUser("content:edit");
  const sp = await searchParams;
  const [articles, testimonials, team] = await Promise.all([listArticlesAdmin(), listTestimonials(), listTeam()]);
  const editT = testimonials.find((x) => x.id === sp.t);
  const editM = team.find((x) => x.id === sp.m);

  return (
    <>
      {sp.saved === "testimonial" && <Notice>Testimonial saved.</Notice>}
      {sp.consent === "0" && <Notice tone="amber">Saved as a draft: tick “The client agreed to be quoted” before publishing a testimonial.</Notice>}
      {sp.saved === "team" && <Notice>Team member saved.</Notice>}
      {typeof sp.deleted === "string" && <Notice>Deleted.</Notice>}
      {sp.t_error === "1" && <Notice tone="red">Add the client&rsquo;s name and their words (at least 20 characters).</Notice>}
      {sp.m_error && <Notice tone="red">{sp.m_error === "size" ? "Photos must be 8 MB or smaller." : sp.m_error === "type" ? "Use a JPG, PNG or WebP photo." : sp.m_error === "upload" ? "The photo couldn't be saved. Check image storage in Integrations." : "Add a name and a role."}</Notice>}

      <PageHeader
        title="Website content"
        description="Articles, client testimonials and the team — everything here appears on the website as soon as it is published. Contact details, social links and analytics are under Settings."
      />

      <div className="space-y-6">
        <Card
          title={`Insights articles (${articles.length} written here · ${ARTICLES.length} built-in)`}
          action={
            <Link href="/admin/content/articles/new/" className={adminButton("primary", "sm")}>
              New article
            </Link>
          }
        >
          <p className="mb-4 text-sm text-muted">
            Practical guides bring in visitors from Google and AI assistants. One clear question per article works best — e.g. a locality comparison, a document checklist or a
            renting guide.
          </p>
          {articles.length ? (
            <ul className="divide-y divide-[#f0ece4]">
              {articles.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link href={`/admin/content/articles/${a.id}/`} className="font-medium text-forest hover:underline">
                      {a.title}
                    </Link>
                    <p className="text-xs text-muted">
                      {a.category} · updated {formatDate(a.updatedAt)}
                      {a.status === "published" && (
                        <>
                          {" · "}
                          <a href={`/insights/${a.slug}/`} target="_blank" rel="noopener noreferrer" className="hover:underline">
                            view on website ↗
                          </a>
                        </>
                      )}
                    </p>
                  </div>
                  <Badge tone={a.status === "published" ? "green" : "neutral"}>{a.status === "published" ? "Published" : "Draft"}</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No articles written here yet" body="The built-in guides stay on the website. New articles appear alongside them." />
          )}
        </Card>

        <div id="testimonials" className="grid scroll-mt-24 gap-6 xl:grid-cols-2">
          <Card title={`Client testimonials (${testimonials.length})`}>
            <p className="mb-4 text-sm text-muted">Only real clients, in their own words, with their permission. The home page shows a testimonials section once at least one is published.</p>
            {testimonials.length ? (
              <ul className="space-y-3">
                {testimonials.map((x) => (
                  <li key={x.id} className="rounded-xl border border-[#f0ece4] p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-charcoal">{x.name}</p>
                        {x.context && <p className="text-xs text-muted">{x.context}</p>}
                      </div>
                      <Badge tone={x.status === "published" ? "green" : "neutral"}>{x.status === "published" ? "Published" : "Draft"}</Badge>
                    </div>
                    <p className="mt-2 line-clamp-3 text-sm text-muted">&ldquo;{x.quote}&rdquo;</p>
                    <div className="mt-2 flex gap-2">
                      <Link href={`/admin/content/?t=${x.id}#testimonials`} className={adminButton("secondary", "sm")}>
                        Edit
                      </Link>
                      <form action={deleteTestimonialAction}>
                        <input type="hidden" name="id" value={x.id} />
                        <SubmitButton size="sm" variant="ghost" confirm={`Delete the testimonial from ${x.name}?`}>
                          Delete
                        </SubmitButton>
                      </form>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">None yet.</p>
            )}
          </Card>

          <Card title={editT ? `Edit testimonial — ${editT.name}` : "Add a testimonial"}>
            <form action={saveTestimonialAction} className="space-y-4" key={editT?.id ?? "new"}>
              {editT && <input type="hidden" name="id" value={editT.id} />}
              <Field label="Client name *" htmlFor="t_name" hint="As they agreed to be named, e.g. “Ritika S.”">
                <input id="t_name" name="name" defaultValue={editT?.name} required className={inputClass} />
              </Field>
              <Field label="Context" htmlFor="t_ctx" hint="e.g. “Bought a builder floor in Green Park, 2026”">
                <input id="t_ctx" name="context" defaultValue={editT?.context ?? ""} className={inputClass} />
              </Field>
              <Field label="Their words *" htmlFor="t_quote">
                <textarea id="t_quote" name="quote" rows={4} defaultValue={editT?.quote} required className={inputClass} />
              </Field>
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" name="consent" defaultChecked={editT?.consentConfirmed} className="mt-0.5 h-4 w-4 accent-[#153B2F]" />
                The client agreed to be quoted on the website.
              </label>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Status" htmlFor="t_status">
                  <select id="t_status" name="status" defaultValue={editT?.status ?? "draft"} className={inputClass}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </Field>
                <Field label="Order" htmlFor="t_order" hint="Lower shows first.">
                  <input id="t_order" name="sort_order" type="number" defaultValue={editT?.sortOrder ?? 0} className={inputClass} />
                </Field>
              </div>
              <div className="flex gap-2">
                <SubmitButton>{editT ? "Save changes" : "Add testimonial"}</SubmitButton>
                {editT && (
                  <Link href="/admin/content/#testimonials" className={adminButton("ghost")}>
                    Cancel
                  </Link>
                )}
              </div>
            </form>
          </Card>
        </div>

        <div id="team" className="grid scroll-mt-24 gap-6 xl:grid-cols-2">
          <Card title={`Team (${team.length})`}>
            <p className="mb-4 text-sm text-muted">Shown on the About page once at least one person is published. Use real names, roles and photos only.</p>
            {team.length ? (
              <ul className="space-y-3">
                {team.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#f0ece4] p-3">
                    <div className="flex items-center gap-3">
                      {m.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={m.photoUrl} alt="" className="h-11 w-11 rounded-full object-cover" />
                      ) : (
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f1eee8] text-sm font-medium text-forest">{m.name.slice(0, 1)}</span>
                      )}
                      <div>
                        <p className="text-sm font-medium text-charcoal">{m.name}</p>
                        <p className="text-xs text-muted">{m.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={m.status === "published" ? "green" : "neutral"}>{m.status === "published" ? "Published" : "Draft"}</Badge>
                      <Link href={`/admin/content/?m=${m.id}#team`} className={adminButton("secondary", "sm")}>
                        Edit
                      </Link>
                      <form action={deleteTeamMemberAction}>
                        <input type="hidden" name="id" value={m.id} />
                        <SubmitButton size="sm" variant="ghost" confirm={`Remove ${m.name} from the team page?`}>
                          Delete
                        </SubmitButton>
                      </form>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No one added yet.</p>
            )}
          </Card>

          <Card title={editM ? `Edit — ${editM.name}` : "Add a team member"}>
            <form action={saveTeamMemberAction} className="space-y-4" key={editM?.id ?? "new"}>
              {editM && <input type="hidden" name="id" value={editM.id} />}
              <Field label="Name *" htmlFor="m_name">
                <input id="m_name" name="name" defaultValue={editM?.name} required className={inputClass} />
              </Field>
              <Field label="Role *" htmlFor="m_role" hint="e.g. “Founder & Principal Consultant”">
                <input id="m_role" name="role" defaultValue={editM?.role} required className={inputClass} />
              </Field>
              <Field label="Short bio" htmlFor="m_bio">
                <textarea id="m_bio" name="bio" rows={3} defaultValue={editM?.bio ?? ""} className={inputClass} />
              </Field>
              <Field label={editM?.photoUrl ? "Replace photo" : "Photo"} htmlFor="m_photo" hint="Square works best. Location and camera data are removed automatically.">
                <input id="m_photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm" />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Status" htmlFor="m_status">
                  <select id="m_status" name="status" defaultValue={editM?.status ?? "draft"} className={inputClass}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </Field>
                <Field label="Order" htmlFor="m_order" hint="Lower shows first.">
                  <input id="m_order" name="sort_order" type="number" defaultValue={editM?.sortOrder ?? 0} className={inputClass} />
                </Field>
              </div>
              <div className="flex gap-2">
                <SubmitButton>{editM ? "Save changes" : "Add to team"}</SubmitButton>
                {editM && (
                  <Link href="/admin/content/#team" className={adminButton("ghost")}>
                    Cancel
                  </Link>
                )}
              </div>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
