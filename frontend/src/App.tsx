import { useState, useEffect } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Users, TrendingUp, Dumbbell, Plus, Trash2 } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

interface Client {
  id: string
  name: string
  email: string
  age?: number
  height?: number
  starting_weight?: number
  current_weight?: number
  goal?: string
  created_at: string
}

interface Workout {
  id: string
  client_id: string
  date: string
  exercise_name: string
  sets: number
  reps: number
  weight?: number
  notes?: string
  created_at: string
}

interface ProgressEntry {
  id: string
  client_id: string
  date: string
  weight?: number
  body_fat_percentage?: number
  measurements?: Record<string, number>
  notes?: string
  created_at: string
}

function App() {
  const [clients, setClients] = useState<Client[]>([])
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [workouts, setWorkouts] = useState<Workout[]>([])
  const [progressEntries, setProgressEntries] = useState<ProgressEntry[]>([])
  const [isAddClientOpen, setIsAddClientOpen] = useState(false)
  const [isAddWorkoutOpen, setIsAddWorkoutOpen] = useState(false)
  const [isAddProgressOpen, setIsAddProgressOpen] = useState(false)

  const [newClient, setNewClient] = useState({
    name: '',
    email: '',
    age: '',
    height: '',
    starting_weight: '',
    current_weight: '',
    goal: ''
  })

  const [newWorkout, setNewWorkout] = useState({
    date: new Date().toISOString().split('T')[0],
    exercise_name: '',
    sets: '',
    reps: '',
    weight: '',
    notes: ''
  })

  const [newProgress, setNewProgress] = useState({
    date: new Date().toISOString().split('T')[0],
    weight: '',
    body_fat_percentage: '',
    notes: ''
  })

  useEffect(() => {
    fetchClients()
  }, [])

  useEffect(() => {
    if (selectedClient) {
      fetchWorkouts(selectedClient.id)
      fetchProgress(selectedClient.id)
    }
  }, [selectedClient])

  const fetchClients = async () => {
    try {
      const response = await fetch(`${API_URL}/api/clients`)
      const data = await response.json()
      setClients(data)
    } catch (error) {
      console.error('Error fetching clients:', error)
    }
  }

  const fetchWorkouts = async (clientId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/workouts?client_id=${clientId}`)
      const data = await response.json()
      setWorkouts(data)
    } catch (error) {
      console.error('Error fetching workouts:', error)
    }
  }

  const fetchProgress = async (clientId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/progress?client_id=${clientId}`)
      const data = await response.json()
      setProgressEntries(data)
    } catch (error) {
      console.error('Error fetching progress:', error)
    }
  }

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const clientData = {
        name: newClient.name,
        email: newClient.email,
        age: newClient.age ? parseInt(newClient.age) : undefined,
        height: newClient.height ? parseFloat(newClient.height) : undefined,
        starting_weight: newClient.starting_weight ? parseFloat(newClient.starting_weight) : undefined,
        current_weight: newClient.current_weight ? parseFloat(newClient.current_weight) : undefined,
        goal: newClient.goal || undefined
      }
      const response = await fetch(`${API_URL}/api/clients`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(clientData)
      })
      if (response.ok) {
        await fetchClients()
        setIsAddClientOpen(false)
        setNewClient({ name: '', email: '', age: '', height: '', starting_weight: '', current_weight: '', goal: '' })
      }
    } catch (error) {
      console.error('Error adding client:', error)
    }
  }

  const handleAddWorkout = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedClient) return
    try {
      const workoutData = {
        client_id: selectedClient.id,
        date: newWorkout.date,
        exercise_name: newWorkout.exercise_name,
        sets: parseInt(newWorkout.sets),
        reps: parseInt(newWorkout.reps),
        weight: newWorkout.weight ? parseFloat(newWorkout.weight) : undefined,
        notes: newWorkout.notes || undefined
      }
      const response = await fetch(`${API_URL}/api/workouts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(workoutData)
      })
      if (response.ok) {
        await fetchWorkouts(selectedClient.id)
        setIsAddWorkoutOpen(false)
        setNewWorkout({ date: new Date().toISOString().split('T')[0], exercise_name: '', sets: '', reps: '', weight: '', notes: '' })
      }
    } catch (error) {
      console.error('Error adding workout:', error)
    }
  }

  const handleAddProgress = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedClient) return
    try {
      const progressData = {
        client_id: selectedClient.id,
        date: newProgress.date,
        weight: newProgress.weight ? parseFloat(newProgress.weight) : undefined,
        body_fat_percentage: newProgress.body_fat_percentage ? parseFloat(newProgress.body_fat_percentage) : undefined,
        notes: newProgress.notes || undefined
      }
      const response = await fetch(`${API_URL}/api/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(progressData)
      })
      if (response.ok) {
        await fetchProgress(selectedClient.id)
        setIsAddProgressOpen(false)
        setNewProgress({ date: new Date().toISOString().split('T')[0], weight: '', body_fat_percentage: '', notes: '' })
      }
    } catch (error) {
      console.error('Error adding progress:', error)
    }
  }

  const handleDeleteClient = async (clientId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/clients/${clientId}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        await fetchClients()
        if (selectedClient?.id === clientId) {
          setSelectedClient(null)
        }
      }
    } catch (error) {
      console.error('Error deleting client:', error)
    }
  }

  const handleDeleteWorkout = async (workoutId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/workouts/${workoutId}`, {
        method: 'DELETE'
      })
      if (response.ok && selectedClient) {
        await fetchWorkouts(selectedClient.id)
      }
    } catch (error) {
      console.error('Error deleting workout:', error)
    }
  }

  const handleDeleteProgress = async (progressId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/progress/${progressId}`, {
        method: 'DELETE'
      })
      if (response.ok && selectedClient) {
        await fetchProgress(selectedClient.id)
      }
    } catch (error) {
      console.error('Error deleting progress:', error)
    }
  }

  const getProgressChartData = () => {
    return progressEntries
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(entry => ({
        date: new Date(entry.date).toLocaleDateString(),
        weight: entry.weight || 0,
        bodyFat: entry.body_fat_percentage || 0
      }))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900">Fitness Coach Progress Tracker</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
              <Users className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{clients.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Workouts</CardTitle>
              <Dumbbell className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{workouts.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Progress Entries</CardTitle>
              <TrendingUp className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progressEntries.length}</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Clients</CardTitle>
                <Dialog open={isAddClientOpen} onOpenChange={setIsAddClientOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="h-4 w-4 mr-1" />
                      Add
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Client</DialogTitle>
                      <DialogDescription>Enter client information below</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleAddClient} className="space-y-4">
                      <div>
                        <Label htmlFor="name">Name *</Label>
                        <Input
                          id="name"
                          value={newClient.name}
                          onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">Email *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={newClient.email}
                          onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="age">Age</Label>
                        <Input
                          id="age"
                          type="number"
                          value={newClient.age}
                          onChange={(e) => setNewClient({ ...newClient, age: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="starting_weight">Starting Weight (lbs)</Label>
                        <Input
                          id="starting_weight"
                          type="number"
                          step="0.1"
                          value={newClient.starting_weight}
                          onChange={(e) => setNewClient({ ...newClient, starting_weight: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="goal">Goal</Label>
                        <Textarea
                          id="goal"
                          value={newClient.goal}
                          onChange={(e) => setNewClient({ ...newClient, goal: e.target.value })}
                        />
                      </div>
                      <Button type="submit" className="w-full">Add Client</Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {clients.map((client) => (
                  <div
                    key={client.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedClient?.id === client.id ? 'bg-blue-50 border-blue-300' : 'bg-white hover:bg-gray-50'
                    }`}
                    onClick={() => setSelectedClient(client)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{client.name}</p>
                        <p className="text-sm text-gray-500">{client.email}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDeleteClient(client.id)
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                ))}
                {clients.length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">No clients yet</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            {selectedClient ? (
              <>
                <CardHeader>
                  <CardTitle>{selectedClient.name}</CardTitle>
                  <CardDescription>
                    {selectedClient.goal && <span className="block">Goal: {selectedClient.goal}</span>}
                    {selectedClient.starting_weight && (
                      <span className="block">Starting Weight: {selectedClient.starting_weight} lbs</span>
                    )}
                    {selectedClient.current_weight && (
                      <span className="block">Current Weight: {selectedClient.current_weight} lbs</span>
                    )}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="progress">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="progress">Progress</TabsTrigger>
                      <TabsTrigger value="workouts">Workouts</TabsTrigger>
                    </TabsList>

                    <TabsContent value="progress" className="space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold">Weight Progress</h3>
                        <Dialog open={isAddProgressOpen} onOpenChange={setIsAddProgressOpen}>
                          <DialogTrigger asChild>
                            <Button size="sm">
                              <Plus className="h-4 w-4 mr-1" />
                              Add Entry
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Add Progress Entry</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleAddProgress} className="space-y-4">
                              <div>
                                <Label htmlFor="progress_date">Date *</Label>
                                <Input
                                  id="progress_date"
                                  type="date"
                                  value={newProgress.date}
                                  onChange={(e) => setNewProgress({ ...newProgress, date: e.target.value })}
                                  required
                                />
                              </div>
                              <div>
                                <Label htmlFor="weight">Weight (lbs)</Label>
                                <Input
                                  id="weight"
                                  type="number"
                                  step="0.1"
                                  value={newProgress.weight}
                                  onChange={(e) => setNewProgress({ ...newProgress, weight: e.target.value })}
                                />
                              </div>
                              <div>
                                <Label htmlFor="body_fat">Body Fat %</Label>
                                <Input
                                  id="body_fat"
                                  type="number"
                                  step="0.1"
                                  value={newProgress.body_fat_percentage}
                                  onChange={(e) => setNewProgress({ ...newProgress, body_fat_percentage: e.target.value })}
                                />
                              </div>
                              <div>
                                <Label htmlFor="progress_notes">Notes</Label>
                                <Textarea
                                  id="progress_notes"
                                  value={newProgress.notes}
                                  onChange={(e) => setNewProgress({ ...newProgress, notes: e.target.value })}
                                />
                              </div>
                              <Button type="submit" className="w-full">Add Entry</Button>
                            </form>
                          </DialogContent>
                        </Dialog>
                      </div>

                      {progressEntries.length > 0 && (
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={getProgressChartData()}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="date" />
                              <YAxis />
                              <Tooltip />
                              <Legend />
                              <Line type="monotone" dataKey="weight" stroke="#3b82f6" name="Weight (lbs)" />
                              <Line type="monotone" dataKey="bodyFat" stroke="#10b981" name="Body Fat %" />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      )}

                      <div className="space-y-2">
                        {progressEntries
                          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                          .map((entry) => (
                            <div key={entry.id} className="p-3 bg-white rounded-lg border">
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="font-medium">{new Date(entry.date).toLocaleDateString()}</p>
                                  <div className="text-sm text-gray-600">
                                    {entry.weight && <span className="mr-3">Weight: {entry.weight} lbs</span>}
                                    {entry.body_fat_percentage && <span>Body Fat: {entry.body_fat_percentage}%</span>}
                                  </div>
                                  {entry.notes && <p className="text-sm text-gray-500 mt-1">{entry.notes}</p>}
                                </div>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleDeleteProgress(entry.id)}
                                >
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        {progressEntries.length === 0 && (
                          <p className="text-sm text-gray-500 text-center py-4">No progress entries yet</p>
                        )}
                      </div>
                    </TabsContent>

                    <TabsContent value="workouts" className="space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold">Workout History</h3>
                        <Dialog open={isAddWorkoutOpen} onOpenChange={setIsAddWorkoutOpen}>
                          <DialogTrigger asChild>
                            <Button size="sm">
                              <Plus className="h-4 w-4 mr-1" />
                              Add Workout
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Add Workout</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleAddWorkout} className="space-y-4">
                              <div>
                                <Label htmlFor="workout_date">Date *</Label>
                                <Input
                                  id="workout_date"
                                  type="date"
                                  value={newWorkout.date}
                                  onChange={(e) => setNewWorkout({ ...newWorkout, date: e.target.value })}
                                  required
                                />
                              </div>
                              <div>
                                <Label htmlFor="exercise">Exercise Name *</Label>
                                <Input
                                  id="exercise"
                                  value={newWorkout.exercise_name}
                                  onChange={(e) => setNewWorkout({ ...newWorkout, exercise_name: e.target.value })}
                                  required
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label htmlFor="sets">Sets *</Label>
                                  <Input
                                    id="sets"
                                    type="number"
                                    value={newWorkout.sets}
                                    onChange={(e) => setNewWorkout({ ...newWorkout, sets: e.target.value })}
                                    required
                                  />
                                </div>
                                <div>
                                  <Label htmlFor="reps">Reps *</Label>
                                  <Input
                                    id="reps"
                                    type="number"
                                    value={newWorkout.reps}
                                    onChange={(e) => setNewWorkout({ ...newWorkout, reps: e.target.value })}
                                    required
                                  />
                                </div>
                              </div>
                              <div>
                                <Label htmlFor="workout_weight">Weight (lbs)</Label>
                                <Input
                                  id="workout_weight"
                                  type="number"
                                  step="0.1"
                                  value={newWorkout.weight}
                                  onChange={(e) => setNewWorkout({ ...newWorkout, weight: e.target.value })}
                                />
                              </div>
                              <div>
                                <Label htmlFor="workout_notes">Notes</Label>
                                <Textarea
                                  id="workout_notes"
                                  value={newWorkout.notes}
                                  onChange={(e) => setNewWorkout({ ...newWorkout, notes: e.target.value })}
                                />
                              </div>
                              <Button type="submit" className="w-full">Add Workout</Button>
                            </form>
                          </DialogContent>
                        </Dialog>
                      </div>

                      <div className="space-y-2">
                        {workouts
                          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                          .map((workout) => (
                            <div key={workout.id} className="p-3 bg-white rounded-lg border">
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="font-medium">{workout.exercise_name}</p>
                                  <p className="text-sm text-gray-600">
                                    {new Date(workout.date).toLocaleDateString()} - {workout.sets} sets × {workout.reps} reps
                                    {workout.weight && ` @ ${workout.weight} lbs`}
                                  </p>
                                  {workout.notes && <p className="text-sm text-gray-500 mt-1">{workout.notes}</p>}
                                </div>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleDeleteWorkout(workout.id)}
                                >
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        {workouts.length === 0 && (
                          <p className="text-sm text-gray-500 text-center py-4">No workouts yet</p>
                        )}
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </>
            ) : (
              <CardContent className="flex items-center justify-center h-96">
                <p className="text-gray-500">Select a client to view details</p>
              </CardContent>
            )}
          </Card>
        </div>
      </main>
    </div>
  )
}

export default App
