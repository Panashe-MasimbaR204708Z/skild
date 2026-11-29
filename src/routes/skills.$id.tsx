import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { ArrowLeft, Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { getSkillById } from '#/dataconnect-generated'
import { dataConnect } from '#/lib/firebase'

const getSkillByIdFn = createServerFn({ method: 'GET' })
  .validator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    try {
      const { data: result } = await getSkillById(dataConnect, { id: data.id })
      return result.skill ?? null
    } catch (error) {
      console.error(error)
      return null
    }
  })

export const Route = createFileRoute('/skills/$id')({
  component: SkillDetail,
  loader: async ({ params }) => {
    const skill = await getSkillByIdFn({ data: { id: params.id } })
    if (!skill) throw notFound()
    return skill
  },
  notFoundComponent: () => (
    <section id='new-skill'>
      <Link to='/skills' className='back'>
        <ArrowLeft size={16} />
        <span>Back to registry</span>
      </Link>
      <div className='intro'>
        <h1>Skill not found</h1>
        <p>This skill does not exist or has been removed.</p>
      </div>
    </section>
  ),
})

type CopyStatus = 'idle' | 'copied' | 'error'

function useCopyToClipboard(text: string) {
  const [status, setStatus] = useState<CopyStatus>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('copied')
      timer.current = setTimeout(() => setStatus('idle'), 1500)
    } catch {
      setStatus('error')
    }
  }

  return { status, copy }
}

function SkillDetail() {
  const skill = Route.useLoaderData()
  const installCopy = useCopyToClipboard(skill.installCommand)
  const promptCopy = useCopyToClipboard(skill.promptConfig)

  const authorName =
    skill.author.username ?? skill.author.email.split('@')[0]
  const publishedDate = new Date(skill.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  })

  return (
    <section id='new-skill'>
      <Link to='/skills' className='back'>
        <ArrowLeft size={16} />
        <span>Back to registry</span>
      </Link>

      <div className='intro'>
        <h1>{skill.title}</h1>
        <p>{skill.description}</p>
      </div>

      {/* Meta */}
      <div className='card'>
        <div className='flex flex-col gap-6'>

          {/* Author + date */}
          <div className='flex items-center gap-3'>
            <img
              src={skill.author.imageUrl ?? '/author-avatar.svg'}
              alt={`${authorName}'s avatar`}
              className='h-9 w-9 rounded-md object-cover'
            />
            <div>
              <p className='text-sm font-semibold text-white'>{authorName}</p>
              <p className='text-xs text-text-muted'>{publishedDate}</p>
            </div>
          </div>

          {/* Tags */}
          {skill.tags.length > 0 && (
            <div className='flex flex-wrap gap-2'>
              {skill.tags.map((tag) => (
                <span
                  key={tag}
                  className='rounded-md bg-elevated px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-text-muted'
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Install command */}
          <div>
            <p className='form-label mb-2'>Install command</p>
            <div className='flex items-center justify-between gap-3 rounded-md border border-border-subtle bg-base p-3.5 font-mono text-xs text-text-muted'>
              <div className='flex items-center gap-3 overflow-hidden'>
                <span className='shrink-0 text-text-muted/50'>&gt;</span>
                <p className='truncate'>{skill.installCommand}</p>
              </div>
              <button
                type='button'
                className='shrink-0 p-1 text-text-muted transition-colors hover:text-accent-primary'
                onClick={installCopy.copy}
                aria-label='Copy install command'
              >
                {installCopy.status === 'copied' ? (
                  <Check size={14} />
                ) : (
                  <Copy size={14} />
                )}
              </button>
            </div>
            {installCopy.status === 'error' && (
              <p className='mt-1 text-xs text-destructive'>Could not copy.</p>
            )}
          </div>
        </div>
      </div>

      {/* Prompt config */}
      <div className='card'>
        <div className='flex items-center justify-between mb-4'>
          <div>
            <p className='form-label'>Prompt configuration</p>
            <p className='form-description text-xs text-text-muted mt-1'>
              The agent prompt installed when you run the install command.
            </p>
          </div>
          <button
            type='button'
            className='btn-secondary text-xs px-3! py-2!'
            onClick={promptCopy.copy}
            aria-label='Copy prompt'
          >
            {promptCopy.status === 'copied' ? (
              <>
                <Check size={14} />
                Copied
              </>
            ) : (
              <>
                <Copy size={14} />
                Copy
              </>
            )}
          </button>
        </div>
        <pre className='whitespace-pre-wrap break-words rounded-md border border-border-subtle bg-base p-4 font-mono text-xs leading-relaxed text-text-muted'>
          {skill.promptConfig}
        </pre>
      </div>

      {/* Usage example */}
      <div className='card'>
        <p className='form-label mb-2'>Usage example</p>
        <p className='form-description text-xs text-text-muted mb-4'>
          How to invoke the skill once installed.
        </p>
        <pre className='whitespace-pre-wrap break-words rounded-md border border-border-subtle bg-base p-4 text-sm leading-relaxed text-text-muted'>
          {skill.usageExample}
        </pre>
      </div>
    </section>
  )
}
