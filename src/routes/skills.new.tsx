import { auth, clerkClient } from '@clerk/tanstack-react-start/server'
import { useAuth } from '@clerk/tanstack-react-start'
import { createFileRoute, Link, useRouter, useNavigate } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { ArrowLeft, ArrowUpRight, Loader2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createSkill, upsertUser } from '#/dataconnect-generated'
import { dataConnect } from '#/lib/firebase'

// ─── Server functions ─────────────────────────────────────────────────────────

interface PublishPayload {
  title: string
  description: string
  tags: string[]
  installCommand: string
  promptConfig: string
  usageExample: string
}

const publishSkillFn = createServerFn({ method: 'POST' })
  .validator((data: PublishPayload) => data)
  .handler(async ({ data }) => {
    const { userId } = await auth()
    if (!userId) throw new Error('Unauthenticated')

    const client = await clerkClient()
    const user = await client.users.getUser(userId)

    // Sync user record
    await upsertUser(dataConnect, {
      clerkid: userId,
      email: user.emailAddresses[0]?.emailAddress ?? '',
      username: user.username ?? null,
      imageUrl: user.imageUrl ?? null,
    })

    const result = await createSkill(dataConnect, {
      authorId: userId,
      title: data.title,
      description: data.description,
      tags: data.tags,
      installCommand: data.installCommand,
      promptConfig: data.promptConfig,
      usageExample: data.usageExample,
    })

    return result.data?.skill_insert?.id ?? null
  })

// ─── Route ────────────────────────────────────────────────────────────────────

export const Route = createFileRoute('/skills/new')({
  component: NewSkill,
})

// ─── Form helpers ─────────────────────────────────────────────────────────────

type FormState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'success'; skillId: string }
  | { status: 'error'; message: string }

function fieldError(
  errors: Partial<Record<string, string>>,
  field: string,
) {
  return errors[field] ? (
    <span className='form-message' role='alert'>
      {errors[field]}
    </span>
  ) : null
}

function validate(fields: {
  title: string
  description: string
  tags: string
  installCommand: string
  promptConfig: string
  usageExample: string
}) {
  const errors: Partial<Record<string, string>> = {}
  if (!fields.title.trim()) errors.title = 'Title is required.'
  else if (fields.title.length > 80)
    errors.title = 'Title must be 80 characters or fewer.'
  if (!fields.description.trim()) errors.description = 'Description is required.'
  else if (fields.description.length > 400)
    errors.description = 'Description must be 400 characters or fewer.'
  if (!fields.tags.trim()) errors.tags = 'At least one tag is required.'
  if (!fields.installCommand.trim())
    errors.installCommand = 'Install command is required.'
  if (!fields.promptConfig.trim())
    errors.promptConfig = 'Prompt configuration is required.'
  if (!fields.usageExample.trim())
    errors.usageExample = 'Usage example is required.'
  return errors
}

// ─── Component ────────────────────────────────────────────────────────────────

function NewSkill() {
  const router = useRouter()
  const navigate = useNavigate()
  const { isLoaded, isSignedIn } = useAuth()

  const [formState, setFormState] = useState<FormState>({ status: 'idle' })
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<string, string>>>({})

  const titleRef = useRef<HTMLInputElement>(null)
  const descriptionRef = useRef<HTMLTextAreaElement>(null)
  const tagsRef = useRef<HTMLInputElement>(null)
  const installCommandRef = useRef<HTMLInputElement>(null)
  const promptConfigRef = useRef<HTMLTextAreaElement>(null)
  const usageExampleRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      navigate({ to: '/sign-in/$', params: { _splat: '' } })
    }
  }, [isLoaded, isSignedIn, navigate])

  if (!isLoaded || !isSignedIn) {
    return (
      <section id='new-skill' className='loading'>
        <p>Loading…</p>
      </section>
    )
  }

  const isSubmitting = formState.status === 'submitting'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting) return

    const rawFields = {
      title: titleRef.current?.value ?? '',
      description: descriptionRef.current?.value ?? '',
      tags: tagsRef.current?.value ?? '',
      installCommand: installCommandRef.current?.value ?? '',
      promptConfig: promptConfigRef.current?.value ?? '',
      usageExample: usageExampleRef.current?.value ?? '',
    }

    const errors = validate(rawFields)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      const firstErrorKey = Object.keys(errors)[0]
      const refMap: Record<string, React.RefObject<HTMLElement | null>> = {
        title: titleRef,
        description: descriptionRef,
        tags: tagsRef,
        installCommand: installCommandRef,
        promptConfig: promptConfigRef,
        usageExample: usageExampleRef,
      }
      refMap[firstErrorKey]?.current?.focus()
      return
    }

    setFieldErrors({})
    setFormState({ status: 'submitting' })

    const tags = rawFields.tags
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)

    try {
      const skillId = await publishSkillFn({
        data: {
          title: rawFields.title.trim(),
          description: rawFields.description.trim(),
          tags,
          installCommand: rawFields.installCommand.trim(),
          promptConfig: rawFields.promptConfig.trim(),
          usageExample: rawFields.usageExample.trim(),
        },
      })
      setFormState({ status: 'success', skillId: skillId ?? '' })
      router.invalidate()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong. Try again.'
      setFormState({ status: 'error', message })
    }
  }

  if (formState.status === 'success') {
    return (
      <section id='new-skill'>
        <Link to='/skills' className='back'>
          <ArrowLeft size={16} />
          <span>Back to registry</span>
        </Link>
        <div className='intro'>
          <h1>Skill published</h1>
          <p>Your skill is now live in the registry.</p>
        </div>
        <div className='card'>
          <div className='alert success'>
            <p>
              Skill ID:{' '}
              <span>{formState.skillId}</span>
            </p>
          </div>
          <div className='card-actions'>
            <Link to='/skills' className='btn-primary'>
              Browse registry
              <ArrowUpRight size={16} />
            </Link>
            <button
              type='button'
              className='btn-secondary'
              onClick={() => {
                setFormState({ status: 'idle' })
                setTimeout(() => titleRef.current?.focus(), 50)
              }}
            >
              Publish another
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id='new-skill'>
      <Link to='/skills' className='back'>
        <ArrowLeft size={16} />
        <span>Back to registry</span>
      </Link>

      <div className='intro'>
        <h1>Publish a skill</h1>
        <p>Share a reusable agent capability with the community.</p>
      </div>

      {formState.status === 'error' && (
        <div className='alert error' role='alert'>
          {formState.message}
        </div>
      )}

      <div className='card'>
        <form onSubmit={handleSubmit} noValidate>
          <div className='content'>
            <div className='block'>

              {/* Title */}
              <div className='form-item'>
                <label htmlFor='skill-title' className='form-label'>
                  Title
                </label>
                <span className='form-description'>
                  A short, descriptive name for your skill (max 80 chars).
                </span>
                <input
                  id='skill-title'
                  ref={titleRef}
                  type='text'
                  className='input-field input-field-lg'
                  placeholder='e.g. Code Review Assistant'
                  maxLength={80}
                  aria-describedby='skill-title-error'
                  aria-invalid={!!fieldErrors.title}
                  disabled={isSubmitting}
                />
                <span id='skill-title-error'>
                  {fieldError(fieldErrors, 'title')}
                </span>
              </div>

              {/* Description */}
              <div className='form-item'>
                <label htmlFor='skill-description' className='form-label'>
                  Description
                </label>
                <span className='form-description'>
                  What does this skill do? Shown in the registry (max 400 chars).
                </span>
                <textarea
                  id='skill-description'
                  ref={descriptionRef}
                  className='input-field input-field-sm input-field-textarea input-field-description'
                  placeholder="Describe the skill's purpose, capabilities, and best use cases…"
                  maxLength={400}
                  aria-describedby='skill-description-error'
                  aria-invalid={!!fieldErrors.description}
                  disabled={isSubmitting}
                />
                <span id='skill-description-error'>
                  {fieldError(fieldErrors, 'description')}
                </span>
              </div>

              {/* Tags */}
              <div className='form-item'>
                <label htmlFor='skill-tags' className='form-label'>
                  Tags
                </label>
                <span className='form-description'>
                  Comma-separated list of tags (e.g. code-review, typescript, refactoring).
                </span>
                <input
                  id='skill-tags'
                  ref={tagsRef}
                  type='text'
                  className='input-field input-field-sm input-field-mono'
                  placeholder='code-review, typescript, refactoring'
                  aria-describedby='skill-tags-error'
                  aria-invalid={!!fieldErrors.tags}
                  disabled={isSubmitting}
                />
                <span id='skill-tags-error'>
                  {fieldError(fieldErrors, 'tags')}
                </span>
              </div>

              <div className='divider' />

              {/* Install command */}
              <div className='form-item'>
                <label htmlFor='skill-install' className='form-label'>
                  Install command
                </label>
                <span className='form-description'>
                  The command users run to install this skill (shown on the card).
                </span>
                <input
                  id='skill-install'
                  ref={installCommandRef}
                  type='text'
                  className='input-field input-field-sm input-field-mono'
                  placeholder='kiro skill install code-review-assistant'
                  aria-describedby='skill-install-error'
                  aria-invalid={!!fieldErrors.installCommand}
                  disabled={isSubmitting}
                />
                <span id='skill-install-error'>
                  {fieldError(fieldErrors, 'installCommand')}
                </span>
              </div>

              <div className='divider' />

              {/* Prompt config */}
              <div className='form-item'>
                <label htmlFor='skill-prompt' className='form-label'>
                  Prompt configuration
                </label>
                <span className='form-description'>
                  The agent prompt that defines this skill's behaviour. This is what gets installed.
                </span>
                <textarea
                  id='skill-prompt'
                  ref={promptConfigRef}
                  className='input-field input-field-sm input-field-mono input-field-textarea input-field-prompt'
                  placeholder='You are a code review assistant. When reviewing code, you…'
                  aria-describedby='skill-prompt-error'
                  aria-invalid={!!fieldErrors.promptConfig}
                  disabled={isSubmitting}
                />
                <span id='skill-prompt-error'>
                  {fieldError(fieldErrors, 'promptConfig')}
                </span>
              </div>

              {/* Usage example */}
              <div className='form-item'>
                <label htmlFor='skill-usage' className='form-label'>
                  Usage example
                </label>
                <span className='form-description'>
                  Show how to invoke the skill once installed — a sample prompt or workflow.
                </span>
                <textarea
                  id='skill-usage'
                  ref={usageExampleRef}
                  className='input-field input-field-sm input-field-textarea input-field-usage'
                  placeholder='"Review this PR diff for potential bugs and suggest improvements."'
                  aria-describedby='skill-usage-error'
                  aria-invalid={!!fieldErrors.usageExample}
                  disabled={isSubmitting}
                />
                <span id='skill-usage-error'>
                  {fieldError(fieldErrors, 'usageExample')}
                </span>
              </div>

            </div>
          </div>

          <div className='actions'>
            <button
              type='submit'
              className='btn-primary'
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className='animate-spin' />
                  Publishing…
                </>
              ) : (
                <>
                  Publish skill
                  <ArrowUpRight size={16} />
                </>
              )}
            </button>
            <Link to='/skills' className='btn-secondary'>
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </section>
  )
}
