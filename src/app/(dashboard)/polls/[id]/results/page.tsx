import { getPollResults, getPollWithOptions } from '@/app/actions/polls'
import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { ResultsClient } from './ResultsClient'

export default async function PollResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const pollData = await getPollWithOptions(id)
  if (!pollData) notFound()

  const resultsData = await getPollResults(id)

  return (
    <ResultsClient
      poll={pollData.poll}
      results={resultsData?.results ?? []}
      totalVotes={resultsData?.totalVotes ?? 0}
    />
  )
}
