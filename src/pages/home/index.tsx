import { Alert } from '@mui/material'
import { useEffect, useState } from 'react'
import InfoTable from '../../components/InfoTable'
import { GlobalStore } from '../../store/store'
import { ApiError, listPeople } from '../../api'

const updateLoadingStatus = (status: boolean) => {
  GlobalStore.update((state) => {
    state.isDataFetching = status
  })
}

type Row = {
  id: number
  name: string
  dateOfBirth: string
  age: string
}

function Home() {
  const session = GlobalStore.useState((s) => s.session)
  const [rows, setRows] = useState<Row[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!session) return
    updateLoadingStatus(true)
    setError('')
    listPeople(session)
      .then((people) => {
        setRows(
          people.map((i) => ({
            name: i.name,
            dateOfBirth: new Date(i.date_of_birth).toLocaleDateString('en-GB'),
            age: `${i.age.years} Years ${i.age.months} Months ${i.age.days} Days`,
            id: i.id,
          })),
        )
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Unable to reach the server')
      })
      .finally(() => {
        updateLoadingStatus(false)
      })
  }, [session])

  return (
    <div className='home'>
      {error && <Alert severity='error'>{error}</Alert>}
      <InfoTable rows={rows} />
    </div>
  )
}

export default Home
