"""The localStorage seed both browser scripts install before loading the app.

Without it the app opens on its first-run screen, so a check that expects Home's
lab cards has to write the vault the app writes once a learner exists. Keeping
one copy means the storage key and schema cannot drift between the scripts.
"""

SEED = """localStorage.setItem('aethera-academy/v5', JSON.stringify({
  version: 5,
  learners: [{ id: 'l1', profile: { explorer: 'Sam', ageBand: '9-12', stateCode: 'US', createdAt: 1 } }],
  activeId: 'l1',
  voice: { autoRead: false },
}))"""

# Two learners on one device, for the checks that promise separate records.
SEED_TWO = """localStorage.setItem('aethera-academy/v5', JSON.stringify({
  version: 5,
  learners: [
    { id: 'l1', profile: { explorer: 'Sam', ageBand: '9-12', stateCode: 'US', createdAt: 1 } },
    { id: 'l2', profile: { explorer: 'Ada', ageBand: '9-12', stateCode: 'US', createdAt: 2 } }
  ],
  activeId: 'l1',
  voice: { autoRead: false },
}))"""

# A learner who opened every lab this week, so Today's Three has no lab that is
# a week away: the second task must be the lab with the fewest answers this
# week (music, with one), and its copy must say that. Two more learners sit in
# the same vault so the checks that promise separate records still hold.
SEED_THREE = """(() => {
  const at = Date.now() - 2 * 86400000
  const labs = ['math', 'reading', 'science', 'social', 'health', 'money', 'cyber', 'ai', 'debate', 'music', 'engineering', 'trades', 'construction', 'logistics']
  const answers = labs.flatMap((subject) =>
    Array.from({ length: subject === 'music' ? 1 : 3 }, (_, index) => ({
      id: `${subject}-seed-${index}`,
      subject,
      standard: 'Seed',
      prompt: 'Seed answer',
      correct: subject !== 'music',
      xp: 0,
      at,
    })),
  )
  localStorage.setItem('aethera-academy/v5', JSON.stringify({
    version: 5,
    learners: [
      { id: 'l1', profile: { explorer: 'Sam', ageBand: '9-12', stateCode: 'US', createdAt: 1 } },
      { id: 'l2', profile: { explorer: 'Ada', ageBand: '9-12', stateCode: 'US', createdAt: 2 } },
      { id: 'l3', profile: { explorer: 'Kai', ageBand: '9-12', stateCode: 'US', createdAt: 3 }, answers },
    ],
    activeId: 'l1',
    voice: { autoRead: false },
  }))
})()"""

# The youngest band, for the checks that promise a five-year-old readable work.
SEED_K2 = """localStorage.setItem('aethera-academy/v5', JSON.stringify({
  version: 5,
  learners: [{ id: 'l1', profile: { explorer: 'Sam', ageBand: 'K-2', stateCode: 'US', createdAt: 1 } }],
  activeId: 'l1',
  voice: { autoRead: false },
}))"""
