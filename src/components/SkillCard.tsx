import type { GetSkillsData } from '#/dataconnect-generated'
import { Link } from '@tanstack/react-router'
import { usePostHog } from '@posthog/react'
import {
  ArrowBigUp,
  ArrowUpRight,
  Bookmark,
  Check,
  Copy,
  MessageSquare,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

type SkillCardProps = GetSkillsData['skills'][number]

const SkillCard = ({
  id,
  title,
  description,
  tags,
  createdAt,
  installCommand,
  author,
}: SkillCardProps) => {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const copyStatusTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const posthog = usePostHog()
  const posthogLogger = posthog?.logger

  useEffect(
    () => () => {
      if (copyStatusTimer.current) clearTimeout(copyStatusTimer.current)
    },
    [],
  )

  const copyCommand = async () => {
    try {
      await navigator.clipboard.writeText(installCommand)
      posthog?.capture('skill_install_command_copied', {
        skill_id: id,
        skill_category: tags[0],
      })
      posthogLogger?.info('skill install command copied', {
        skill_id: id,
        skill_category: tags[0],
      })
      setCopyStatus('copied')
      if (copyStatusTimer.current) clearTimeout(copyStatusTimer.current)
      copyStatusTimer.current = setTimeout(() => setCopyStatus('idle'), 1500)
    } catch (error) {
      console.error('Failed to copy install command:', error)
      posthogLogger?.warn('skill install command copy failed', {
        skill_id: id,
        skill_category: tags[0],
      })
      setCopyStatus('error')
    }
  }

  return (
    <article className='skill-card'>
      <Link
        to='/skills/$id'
        params={{ id }}
        tabIndex={-1}
        aria-label={`View ${title}`}
        className='overlay'
      />

      <div className='chrome'>
        <div className='chrome-bar'>
          <div className='lights'>
            <div className='light red' />
            <div className='light amber' />
            <div className='light green' />
          </div>
        </div>
      </div>

      <div className='body'>
        <div className='meta'>
          <div className='author'>
            <img
              src={author.imageUrl ?? '/logo512.png'}
              alt={`${author.username} avatar`}
              className='avatar'
            />
            <div className='author-copy'>
              <p>{(author.username ?? author.email).split('@')[0]}</p>
              <p>
                {new Date(createdAt).toLocaleDateString('en-US', {
                  timeZone: 'UTC',
                })}
              </p>
            </div>
          </div>
          <p className='category'>{tags[0] ?? 'general'}</p>
        </div>

        <div className='summary'>
          <Link
            to='/skills/$id'
            params={{ id }}
            className='title-link'
            aria-label={`View ${title}`}
          >
            <h3>{title}</h3>
          </Link>
          <p>{description}</p>
        </div>

        <div className='command'>
          <div className='command-copy'>
            <span>&gt;</span>
            <p>{installCommand}</p>
          </div>
          <button
            type='button'
            className='copy'
            onClick={copyCommand}
            aria-label='Copy install command'
            title={
              copyStatus === 'copied'
                ? 'Copied'
                : copyStatus === 'error'
                  ? 'Copy failed'
                  : 'Copy command'
            }
          >
            {copyStatus === 'copied' ? <Check size={16} /> : <Copy size={16} />}
          </button>
          {copyStatus === 'error' && (
            <span className='copy-error'>Could not copy command.</span>
          )}
          <span className='sr-only' aria-live='polite'>
            {copyStatus === 'copied'
              ? 'Install command copied.'
              : copyStatus === 'error'
                ? 'Could not copy install command.'
                : ''}
          </span>
        </div>

        <div className='footer'>
          <div className='stats'>
            <button type='button' className='upvote' aria-label='Upvote skill' disabled>
              <ArrowBigUp size={16} fill='currentColor' />
            </button>
            <div className='comments'>
              <MessageSquare size={14} />
            </div>
          </div>
          <div className='actions'>
            <Link
              to='/skills/$id'
              params={{ id }}
              className='open'
              title='View skill'
            >
              <span>View</span>
              <ArrowUpRight size={14} />
            </Link>
            <button type='button' className='save' aria-label='Save skill' disabled>
              <Bookmark size={16} />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

export default SkillCard
