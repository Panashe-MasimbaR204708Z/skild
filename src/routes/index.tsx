import { createFileRoute, Link } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { Terminal } from 'lucide-react'
import SkillCard from '#/components/SkillCard'
import { getSkills } from '#/dataconnect-generated'
import { dataConnect } from '#/lib/firebase'

const getSkillsFn = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    const { data } = await getSkills(dataConnect, {
      searchTerm: '',
      limit: 10,
    })
    return data.skills
  } catch (error) {
    console.error(error)
    return []
  }
})

export const Route = createFileRoute('/')({
  component: Home,
  loader: () => getSkillsFn(),
})

function Home() {
  const skills = Route.useLoaderData()

  return (
    <div id="home">
      <section className="hero">
        <div className="copy">
          <h1>
            The Registry for <br />
            <span className="text-gradient">Agentic Intelligence</span>
          </h1>
          <p>
            A high-performance registry for procedural agent skills. Discover,
            publish, and operate reusable agent capabilities from a
            route-driven workspace.
          </p>
        </div>

        <div className="actions">
          <Link to="/skills" className="btn-primary">
            <Terminal size={18} />
            <span>Browse Registry</span>
          </Link>
          <Link to="/skills/new" className="btn-secondary relative z-10">
            <Terminal size={18} />
            <span>Publish Skill</span>
          </Link>
        </div>
      </section>

      <section className="latest">
        <div className="space-y-2">
          <h2>
            Recently created <span className="text-gradient">Skills</span>
          </h2>
          <p>Discover the newest procedural skills published to the registry.</p>
        </div>

        <div className="skills-grid">
          {skills.length === 0 ? (
            <p>No skills have been published yet.</p>
          ) : (
            skills.map((skill) => <SkillCard key={skill.id} {...skill} />)
          )}
        </div>
      </section>
    </div>
  )
}
