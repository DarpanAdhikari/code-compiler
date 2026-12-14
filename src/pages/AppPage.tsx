import { lazy, Suspense } from 'react'
import { Seo } from '../components/seo/Seo'
import { WorkspaceSkeleton } from '../features/workspace/WorkspaceSkeleton'

const Workspace = lazy(() => import('../features/workspace/Workspace'))
const isBrowser = typeof window !== 'undefined'

export function AppPage() {
  return (
    <>
      <Seo page="home" />
      {isBrowser ? (
        <Suspense fallback={<WorkspaceSkeleton />}>
          <Workspace />
        </Suspense>
      ) : (
        <WorkspaceSkeleton />
      )}
    </>
  )
}
