import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { ObjectId } from "mongodb"
import { auth, db } from "@/app/lib/auth"

async function currentUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
    query: { disableCookieCache: true },
  })
  if (!session) redirect("/login")
  return session.user
}

async function approveManager(data: FormData) {
  "use server"
  const admin = await currentUser()
  if (admin.role !== "Admin") throw new Error("Admin access required")
  const id = String(data.get("customer"))
  if (!ObjectId.isValid(id)) throw new Error("Invalid customer")
  const result = await db
    .collection("user")
    .updateOne(
      { _id: new ObjectId(id), role: "Customer" },
      { $set: { role: "Catering Manager", updatedAt: new Date() } }
    )
  redirect(
    result.modifiedCount ? "/dashboard?approved=yes" : "/dashboard?approved=no"
  )
}

export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ approved?: string; welcome?: string }>
}) {
  const user = await currentUser()
  const { approved, welcome } = await searchParams
  const customers =
    user.role === "Admin"
      ? await db
          .collection("user")
          .find({ role: "Customer" }, { projection: { name: 1, email: 1 } })
          .sort({ name: 1 })
          .toArray()
      : []
  return (
    <section className="mx-auto max-w-3xl px-5 py-16">
      {welcome && (
        <p role="status" className="mb-4 text-green-700">
          {welcome === "registered"
            ? "Account created successfully."
            : "Signed in successfully."}
        </p>
      )}
      <h1 className="text-3xl font-bold">Welcome, {user.name}</h1>
      <p className="mt-3">
        {user.email} · {user.role}
      </p>
      {user.role === "Admin" && (
        <div className="mt-10">
          <h2 className="text-xl font-semibold">Approve a Catering Manager</h2>
          {approved && (
            <p role="status">
              {approved === "yes"
                ? "Manager approved."
                : "Customer no longer available."}
            </p>
          )}
          {customers.length ? (
            <form action={approveManager} className="mt-4 grid gap-4">
              <select
                className="min-w-0 rounded-lg border bg-background p-3"
                required
                name="customer"
                aria-label="Choose customer"
                defaultValue=""
              >
                <option disabled value="">
                  Choose a customer
                </option>
                {customers.map((c) => (
                  <option key={String(c._id)} value={String(c._id)}>
                    {c.name} ({c.email})
                  </option>
                ))}
              </select>
              <button className="rounded-lg bg-orange-700 p-3 text-white">
                Approve as Catering Manager
              </button>
            </form>
          ) : (
            <p>No customers available.</p>
          )}
        </div>
      )}
    </section>
  )
}
