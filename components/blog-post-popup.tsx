"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, ExternalLink, Newspaper } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"

const BLOG_URL = "https://blog.responsibleaiottawa.ca"
const SEEN_KEY = "orah_lastSeenBlogPost"
const MAX_AGE_DAYS = 30
const DELAY_MS = 2000

interface LatestPost {
  title: string
  titleFr?: string
  excerpt?: string
  excerptFr?: string
  slug: string
  date: string
  image?: string
}

export default function BlogPostPopup() {
  const t = useTranslations("blogPopup")
  const locale = useLocale()
  const [post, setPost] = useState<LatestPost | null>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let cancelled = false

    fetch("/api/latest-post")
      .then((res) => res.json())
      .then(({ post }: { post: LatestPost | null }) => {
        if (cancelled || !post) return
        const ageDays = (Date.now() - new Date(post.date).getTime()) / 86_400_000
        if (ageDays > MAX_AGE_DAYS) return
        try {
          if (localStorage.getItem(SEEN_KEY) === post.slug) return
        } catch {}
        setPost(post)
        timer = setTimeout(() => setIsVisible(true), DELAY_MS)
      })
      .catch(() => {})

    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [])

  if (!post) return null

  const isFr = locale === "fr"
  const title = (isFr && post.titleFr) || post.title
  const excerpt = (isFr && post.excerptFr) || post.excerpt
  const blogBase = isFr ? `${BLOG_URL}/fr` : BLOG_URL
  const postUrl = `${blogBase}/post/${post.slug}`
  const date = new Date(post.date).toLocaleDateString(isFr ? "fr-CA" : "en-CA", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  })

  const markSeen = () => {
    setIsVisible(false)
    try {
      localStorage.setItem(SEEN_KEY, post.slug)
    } catch {}
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={markSeen}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="blog-popup-title"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="fixed inset-4 sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:inset-auto z-50 w-auto sm:w-full sm:max-w-md max-h-[calc(100vh-2rem)] overflow-y-auto flex items-center sm:block"
          >
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200 w-full max-w-sm mx-auto sm:max-w-none">
              <div className="relative">
                {post.image ? (
                  <img
                    src={`${post.image}?w=800&h=420&fit=crop&auto=format`}
                    alt=""
                    className="w-full h-40 sm:h-48 object-cover"
                  />
                ) : (
                  <div className="w-full h-24 bg-gradient-to-r from-[#00C4A7] to-[#003366]" />
                )}
                <button
                  onClick={markSeen}
                  aria-label={t("close")}
                  className="absolute top-3 right-3 w-8 h-8 bg-black/40 backdrop-blur-sm text-white rounded-full flex items-center justify-center hover:bg-black/60 transition-colors touch-manipulation"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 sm:p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#00C4A7]">
                  <Newspaper className="w-4 h-4" />
                  <span>{t("badge")}</span>
                  <span className="text-gray-400 font-normal">· {date}</span>
                </div>

                <h3 id="blog-popup-title" className="text-lg sm:text-xl font-bold text-[#003366] leading-tight">
                  {title}
                </h3>

                {excerpt && <p className="text-sm text-gray-600 leading-relaxed line-clamp-4">{excerpt}</p>}

                <div className="flex flex-col gap-3 pt-2">
                  <a
                    href={postUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={markSeen}
                    className="w-full text-white font-semibold py-3 px-3 rounded-lg bg-gradient-to-r from-[#00C4A7] to-[#003366] hover:shadow-lg transition-all duration-300 text-sm inline-flex items-center justify-center gap-2 min-h-[44px]"
                  >
                    {t("read")}
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <a
                    href={blogBase}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={markSeen}
                    className="w-full border-2 border-[#00C4A7] text-[#003366] font-semibold py-3 px-3 rounded-lg hover:bg-[#00C4A7]/10 transition-all duration-300 text-sm inline-flex items-center justify-center min-h-[44px]"
                  >
                    {t("allPosts")}
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
