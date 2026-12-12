import { useEffect, useState } from 'react'
import PageHero from '../components/page/PageHero.jsx'
import PostCard from '../components/blog/PostCard.jsx'
import Button from '../components/ui/Button.jsx'
import { RevealGroup } from '../components/ui/Reveal.jsx'
import CtaSection from '../components/sections/CtaSection.jsx'
import { blogHub } from '../data/blogData.js'
import { getPosts } from '../services/api.js'

/** /blog/ — newest first, revealed in pages with "Load more". */
export default function BlogPage() {
  const [posts, setPosts] = useState(null)
  const [visible, setVisible] = useState(blogHub.pageSize)
  useEffect(() => { getPosts().then(setPosts) }, [])

  return (
    <>
      <PageHero current="Blog" eyebrow={blogHub.eyebrow} title={blogHub.title} body={blogHub.intro} compact />
      <section className="section" aria-label="Articles">
        <div className="container-page">
          {!posts ? <div className="min-h-[40vh]" aria-busy="true" aria-label="Loading articles" /> : (
            <>
              <RevealGroup key={visible} className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
                {posts.slice(0, visible).map((p) => <PostCard key={p.slug} {...p} />)}
              </RevealGroup>
              <div className="mt-14 flex flex-col items-center gap-3">
                <p className="text-sm text-muted-foreground" aria-live="polite">Showing {Math.min(visible, posts.length)} of {posts.length} articles</p>
                {visible < posts.length && <Button variant="ghost" arrow={false} onClick={() => setVisible((v) => v + blogHub.pageSize)}>Load more articles</Button>}
              </div>
            </>
          )}
        </div>
      </section>
      <CtaSection />
    </>
  )
}
