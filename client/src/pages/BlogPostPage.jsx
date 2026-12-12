import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import PageHero from '../components/page/PageHero.jsx'
import PostBody from '../components/blog/PostBody.jsx'
import PostCard from '../components/blog/PostCard.jsx'
import SectionHeading from '../components/ui/SectionHeading.jsx'
import { RevealGroup } from '../components/ui/Reveal.jsx'
import CtaSection from '../components/sections/CtaSection.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import { formatDate } from '../lib/format.js'
import { usePost } from '../hooks/usePost.js'
import { getPosts } from '../services/api.js'

const DEFAULT_TITLE = 'HA Technologies | Software House & IT Company in Islamabad'

/** /tech-news/:slug/ — one article, then two more to keep reading. */
export default function BlogPostPage() {
  const { slug } = useParams()
  const { post, status } = usePost(slug)
  const [all, setAll] = useState([])
  useEffect(() => { getPosts().then(setAll) }, [])

  useEffect(() => {
    if (!post) return undefined
    document.title = post.metaTitle ? `${post.title} | HA Technologies` : DEFAULT_TITLE
    return () => { document.title = DEFAULT_TITLE }
  }, [post])

  if (status === 'error') return <NotFoundPage />
  if (status === 'loading') return <div className="min-h-[60vh]" aria-busy="true" aria-label="Loading article" />

  const more = all.filter((p) => p.slug !== post.slug).slice(0, 3)
  return (
    <>
      <PageHero
        current="Article"
        trail={[{ label: 'Blog', href: '/blog/' }]}
        eyebrow={`${post.category} · ${formatDate(post.date)}`}
        title={post.title}
        body={post.excerpt}
        compact
      />
      <PostBody post={post} />
      {more.length > 0 && (
        <section className="section bg-muted" aria-label="More articles">
          <div className="container-page">
            <SectionHeading eyebrow="Keep reading" title="More from the blog." />
            <RevealGroup className="mt-[58px] grid gap-x-8 gap-y-14 md:grid-cols-3">
              {more.map((p) => <PostCard key={p.slug} {...p} />)}
            </RevealGroup>
          </div>
        </section>
      )}
      <CtaSection />
    </>
  )
}
