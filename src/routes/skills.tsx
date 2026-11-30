import { createFileRoute, Link } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { ArrowUpRight, Search, X } from 'lucide-react'
import { useRef, useState, useTransition } from 'react'
import SkillCard from '#/components/SkillCard'
import { getSkills } from '#/dataconnect-generated'
import { dataConnect } from '#/lib/firebase'

const getSkillsFn = createServerFn({ method: 'GET' })
  .validator((data: { searchTerm?: string; limit?: number }) => data)
  .handler(async ({ data }) => {
    try {
      const { data: result } = await getSkills(dataConnect, {
        searchTerm: data.searchTerm ?? '',
        limit: data.limit ?? 20,
      })
      return result.skills
    } catch (error) {
      console.error(error)
      return []
    }
  })

export const Route = createFileRoute('/skills')({
  component: Skills,
  loader: () => getSkillsFn({ data: { searchTerm: '', limit: 20 } }),
})

function Skills() {
  const loaderData = Route.useLoaderData()
  const [skills, setSkills] = useState(loaderData)
  const [searchTerm, setSearchTerm] = useState('')
  const [isPending, startTransition] = useTransition()
  const inputRef = useRef<HTMLInputElement>(null)

  const runSearch = (term: string) => {
    startTransition(async () => {
      const results = await getSkillsFn({ data: { searchTerm: term, limit: 20 } })
      setSkills(results)
    })
  }

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setSearchTerm(val)
    runSearch(val)
  }

  const clearSearch = () => {
    setSearchTerm('')
    runSearch('')
    inputRef.current?.focus()
  }

  return (
    <section id='skills-page'>
      <div className='intro'>
        <header>
          <h1>Skill registry</h1>
          <p>Discover and install reusable agent capabilities.</p>
        </header>
        <Link to='/skills/new' className='btn-primary relative z-10'>
          Publish a skill
          <ArrowUpRight size={16} />
        </Link>
        <form
          onSubmit={(e) => e.preventDefault()}
          role='search'
          aria-label='Search skills'
        >
          <div className='search-bar'>
            <div className='row'>
              <div className='field'>
                <Search size={16} className='icon' aria-hidden='true' />
                <input
                  ref={inputRef}
                  type='search'
                  className='input-field search-input'
                  placeholder='Search skills…'
                  value={searchTerm}
                  onChange={handleInput}
                  aria-label='Search skills'
                />
                {searchTerm && (
                  <button
                    type='button'
                    className='search-clear btn-secondary'
                    onClick={clearSearch}
                    aria-label='Clear search'
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
            <p className='status' aria-live='polite'>
              {isPending
                ? 'Searching…'
                : skills.length === 0
                  ? 'No skills found.'
                  : `${skills.length} skill${skills.length === 1 ? '' : 's'}`}
            </p>
          </div>
        </form>
      </div>

      <div className='results'>
        {skills.length === 0 && !isPending ? (
          <p>
            {searchTerm
              ? `No skills match "${searchTerm}".`
              : 'No skills have been published yet.'}
          </p>
        ) : (
          <div className='skills-grid' aria-busy={isPending}>
            {skills.map((skill) => (
              <SkillCard key={skill.id} {...skill} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
