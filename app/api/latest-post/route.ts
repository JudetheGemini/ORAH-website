import { NextResponse } from "next/server"

export const revalidate = 3600

const SANITY_QUERY_URL = "https://pumy0rm8.apicdn.sanity.io/v2024-12-08/data/query/production"

const QUERY = `*[_type == "post" && defined(slug.current) && !(_id in path("drafts.**"))]
  | order(coalesce(date, _createdAt) desc)[0]{
    title, titleFr, excerpt, excerptFr,
    "slug": slug.current,
    "date": coalesce(date, _createdAt),
    "image": mainImage.asset->url
  }`

export async function GET() {
  try {
    const res = await fetch(`${SANITY_QUERY_URL}?query=${encodeURIComponent(QUERY)}`, {
      next: { revalidate },
    })
    if (!res.ok) return NextResponse.json({ post: null })
    const { result } = await res.json()
    return NextResponse.json({ post: result ?? null })
  } catch {
    return NextResponse.json({ post: null })
  }
}
