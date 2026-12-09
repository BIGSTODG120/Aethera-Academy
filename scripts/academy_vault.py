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

# The youngest band, for the checks that promise a five-year-old readable work.
SEED_K2 = """localStorage.setItem('aethera-academy/v5', JSON.stringify({
  version: 5,
  learners: [{ id: 'l1', profile: { explorer: 'Sam', ageBand: 'K-2', stateCode: 'US', createdAt: 1 } }],
  activeId: 'l1',
  voice: { autoRead: false },
}))"""
