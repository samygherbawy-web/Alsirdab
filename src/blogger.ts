export type BloggerPost = {
  id: string
  title: string
  excerpt: string
  content: string
  url: string
  published: string
  image: string
  category: string
}

type BloggerEntry = {
  id?: { $t?: string }
  title?: { $t?: string }
  content?: { $t?: string }
  summary?: { $t?: string }
  published?: { $t?: string }
  link?: Array<{ rel?: string; type?: string; href?: string }>
  category?: Array<{ term?: string }>
}

type BloggerFeed = {
  feed?: { entry?: BloggerEntry[] }
}

const BLOG_URL = 'https://alsirdab-eg.blogspot.com'
const FEED_URL = `${BLOG_URL}/feeds/posts/default?alt=json-in-script&max-results=30`

function plainText(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

function findImage(html: string) {
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i)
  return match?.[1] || ''
}

function mapEntry(entry: BloggerEntry, index: number): BloggerPost {
  const html = entry.content?.$t || entry.summary?.$t || ''
  const title = entry.title?.$t || 'قصة من السرداب'
  const links = entry.link || []
  const url = links.find(link => link.rel === 'alternate' && link.href)?.href || BLOG_URL
  const labels = (entry.category || []).map(item => item.term || '').filter(Boolean)
  const content = html
  return {
    id: entry.id?.$t || `${index}-${title}`,
    title,
    excerpt: plainText(html).slice(0, 165) || 'اقرأ الحكاية كاملة على مدونة السرداب.',
    content,
    url,
    published: entry.published?.$t || '',
    image: findImage(html) || 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1000&q=85',
    category: labels[0] || 'قصص'
  }
}

// Blogger JSONP keeps this public-feed integration independent of browser CORS settings.
export function loadBloggerPosts(): Promise<BloggerPost[]> {
  return new Promise((resolve, reject) => {
    const callbackName = `alsirdabBlogger_${Date.now()}_${Math.floor(Math.random() * 100000)}`
    const script = document.createElement('script')
    const timeout = window.setTimeout(() => {
      cleanup()
      reject(new Error('انتهت مهلة الاتصال بمدونة السرداب.'))
    }, 12000)

    const cleanup = () => {
      window.clearTimeout(timeout)
      script.remove()
      delete (window as unknown as Record<string, unknown>)[callbackName]
    }

    ;(window as unknown as Record<string, unknown>)[callbackName] = (data: BloggerFeed) => {
      cleanup()
      resolve((data.feed?.entry || []).map(mapEntry))
    }

    script.src = `${FEED_URL}&callback=${callbackName}`
    script.onerror = () => {
      cleanup()
      reject(new Error('تعذر تحميل مقالات مدونة السرداب.'))
    }
    document.head.appendChild(script)
  })
}
