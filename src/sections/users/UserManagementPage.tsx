'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  AlertCircle,
  Coins,
  Plus,
  Power,
  RefreshCcw,
  Save,
  Search,
  Shield,
  Trash2,
  UserCog,
  X
} from 'lucide-react'

import DashboardSidebar from '@/components/dashboard/DashboardSidebar'
import { ManagedUser, useUserManagementStore } from '@/store/useUserManagementStore'
import { useCreditStore, UserCredits } from '@/store/useCreditStore'
import { useModelStore } from '@/store/useModelStore'
import { useUserStore } from '@/store/useUserStore'

type CreditDraft = {
  balanceCredits: string
  totalToppedUpCredits: string
  totalSpentCredits: string
}

type ModelDraft = {
  modelName: string
  modelIdentifier: string
  modelProvider: string
  modelTier: string
  credit_multiplier: string
  minPlanLevel: string
}

const emptyModelDraft: ModelDraft = {
  modelName: '',
  modelProvider: '',
  modelIdentifier: '',
  modelTier: 'free',
  credit_multiplier: '1',
  minPlanLevel: '1'
}

function getUserId(user: ManagedUser) { return user.id }
function getUserName(user: ManagedUser) { return String(user.username || user.name || 'Unnamed') }
function getUserEmail(user: ManagedUser) { return String(user.email || 'No email') }
function getUserPlan(user: ManagedUser): 'free' | 'pro' { return user.userPlan === 'pro' ? 'pro' : 'free' }
function getUserEnabled(user: ManagedUser) { return user.enabled !== false }
function getUserAdmin(user: ManagedUser) { return user.admin === true }

function getCreditDraft(credits?: UserCredits): CreditDraft {
  return {
    balanceCredits: String(credits?.balanceCredits ?? 0),
    totalToppedUpCredits: String(credits?.totalToppedUpCredits ?? 0),
    totalSpentCredits: String(credits?.totalSpentCredits ?? 0)
  }
}

function toNumber(value: string) {
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : 0
}

export default function UserManagementPage() {
  const router = useRouter()
  const user = useUserStore((state) => state.user)
  const token = useUserStore((state) => state.token)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    if (useUserStore.persist.hasHydrated()) {
      setHydrated(true)
      return
    }
    const unsubscribe = useUserStore.persist.onFinishHydration(() => {
      setHydrated(true)
    })
    return unsubscribe
  }, [])

  useEffect(() => {
    if (!hydrated) return
    if (!token || !user?.admin) router.replace('/')
  }, [hydrated, token, user?.admin, router])

  const [tab, setTab] = useState<'users' | 'models'>('users')
  const [searchText, setSearchText] = useState('')
  const [creditDrafts, setCreditDrafts] = useState<Record<string, CreditDraft>>({})
  const [topUpAmounts, setTopUpAmounts] = useState<Record<string, string>>({})
  const [showCreateModel, setShowCreateModel] = useState(false)
  const [modelDraft, setModelDraft] = useState<ModelDraft>(emptyModelDraft)
  const [modelCreating, setModelCreating] = useState(false)

  const { users, isLoading: usersLoading, error: usersError, getAllUsers, updateUser, deleteUser } =
    useUserManagementStore()

  const { creditsByUserId, isLoading: creditsLoading, error: creditsError, getUserCredits, createUserCredits, updateUserCredits, topUpUserCredits, resetUserCredits } =
    useCreditStore()

  const { models, isLoading: modelsLoading, getModels, createModel, deleteModel } = useModelStore()

  useEffect(() => {
    if (!hydrated) return
    void getAllUsers()
  }, [hydrated, getAllUsers])

  useEffect(() => {
    if (!hydrated) return
    if (tab === 'models') void getModels()
  }, [hydrated, tab, getModels])

  const requestedCreditIds = useRef(new Set<string>())

  useEffect(() => {
    users.forEach((user) => {
      const id = getUserId(user)
      if (!id || requestedCreditIds.current.has(id)) return
      requestedCreditIds.current.add(id)
      void getUserCredits(id)
    })
  }, [users, getUserCredits])

  useEffect(() => {
    const next: Record<string, CreditDraft> = {}
    users.forEach((user) => {
      const id = getUserId(user)
      next[id] = creditDrafts[id] || getCreditDraft(creditsByUserId[id])
    })
    setCreditDrafts(next)
  }, [creditsByUserId, users])

  const filteredUsers = users.filter((user) => {
    const s = `${getUserName(user)} ${getUserEmail(user)} ${getUserPlan(user)}`.toLowerCase()
    return s.includes(searchText.trim().toLowerCase())
  })

  const handlePlanChange = (user: ManagedUser, userPlan: 'free' | 'pro') =>
    updateUser(getUserId(user), { userPlan })

  const handleStatusChange = (user: ManagedUser, enabled: boolean) =>
    updateUser(getUserId(user), { enabled })

  const handleAdminToggle = (user: ManagedUser) =>
    updateUser(getUserId(user), { admin: !getUserAdmin(user) })

  const handleDeleteUser = async (user: ManagedUser) => {
    if (!window.confirm(`Delete ${getUserEmail(user)}?`)) return
    await deleteUser(getUserId(user))
  }

  const handleCreditInput = (userId: string, field: keyof CreditDraft, value: string) => {
    setCreditDrafts((d) => ({
      ...d,
      [userId]: { ...getCreditDraft(), ...d[userId], [field]: value }
    }))
  }

  const hasCreditRecord = (userId: string) => {
    const credits = creditsByUserId[userId]
    return Boolean(credits) && !credits._notFound
  }

  const handleSaveCredits = async (user: ManagedUser) => {
    const userId = getUserId(user)
    const draft = creditDrafts[userId] || getCreditDraft()
    const payload = {
      balanceCredits: toNumber(draft.balanceCredits),
      totalToppedUpCredits: toNumber(draft.totalToppedUpCredits),
      totalSpentCredits: toNumber(draft.totalSpentCredits)
    }
    hasCreditRecord(userId)
      ? await updateUserCredits(userId, payload)
      : await createUserCredits(userId, payload)
  }

  const handleTopUpInput = (userId: string, value: string) => {
    setTopUpAmounts((d) => ({ ...d, [userId]: value }))
  }

  const handleTopUp = async (user: ManagedUser) => {
    const userId = getUserId(user)
    const amount = toNumber(topUpAmounts[userId] || '0')
    if (amount <= 0) return

    if (!hasCreditRecord(userId)) {
      await createUserCredits(userId, { balanceCredits: 0, totalToppedUpCredits: 0, totalSpentCredits: 0 })
    }
    await topUpUserCredits(userId, amount)
    setTopUpAmounts((d) => ({ ...d, [userId]: '' }))
  }

  const handleCreateModel = async () => {
    if (!modelDraft.modelName || !modelDraft.modelProvider) return
    setModelCreating(true)
    await createModel({
      modelName: modelDraft.modelName,
      modelIdentifier: modelDraft.modelIdentifier,
      modelProvider: modelDraft.modelProvider,
      modelTier: modelDraft.modelTier,
      credit_multiplier: toNumber(modelDraft.credit_multiplier),
      minPlanLevel: toNumber(modelDraft.minPlanLevel)
    })
    setModelDraft(emptyModelDraft)
    setShowCreateModel(false)
    setModelCreating(false)
  }

  const handleDeleteModel = async (modelId: string) => {
    if (!window.confirm('Delete this model?')) return
    await deleteModel(modelId)
  }

  return (
    <div className="h-screen overflow-hidden bg-[#111114] px-2 py-4">
      <div className="mx-auto flex h-full gap-4">
        <div className="min-h-0 basis-[18%] pb-4">
          <DashboardSidebar />
        </div>

        <div className="min-h-0 basis-[90%]">
          <main className="flex h-full flex-col overflow-hidden rounded-xl border border-[#29292C] bg-[#131316]">

            <div className="border-b border-[#29292C] px-5 py-4">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2b2b30] text-white">
                    <UserCog size={20} />
                  </span>
                  <div>
                    <h1 className="font-primary text-2xl font-bold text-white">Admin Dashboard</h1>
                    <p className="font-secondary text-xs text-[#8f8f9b]">Manage users, credits, and models.</p>
                  </div>
                </div>

                {tab === 'users' && (
                  <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a3a3ac]" size={17} />
                    <input
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      placeholder="Search users"
                      className="w-full rounded-lg border border-[#404048] bg-[#1A1A1E] py-2 pl-10 pr-3 font-secondary text-sm text-white outline-none placeholder:text-[#6f6f79] focus:border-[#6d5dfc]"
                    />
                  </div>
                )}
              </div>

              <div className="mt-4 flex gap-1">
                {(['users', 'models'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`rounded-lg px-4 py-1.5 font-secondary text-sm capitalize transition ${
                      tab === t ? 'bg-[#2b2b30] text-white' : 'text-[#8f8f9b] hover:text-white'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {(usersError || creditsError) && tab === 'users' && (
              <div className="mx-5 mt-3 flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-3 font-secondary text-sm text-red-100">
                <AlertCircle className="mt-0.5 shrink-0" size={17} />
                <p>{usersError || creditsError}</p>
              </div>
            )}

            {tab === 'users' && (
              <div className="min-h-0 flex-1 overflow-auto px-5 pb-5 pt-3">
                <table className="w-full min-w-[1280px] border-separate border-spacing-y-2">
                  <thead>
                    <tr className="font-secondary text-xs text-[#8f8f9b]">
                      <th className="px-3 py-2 text-left font-medium">User</th>
                      <th className="px-3 py-2 text-left font-medium">Status</th>
                      <th className="px-3 py-2 text-left font-medium">Plan</th>
                      <th className="px-3 py-2 text-left font-medium">Balance</th>
                      <th className="px-3 py-2 text-left font-medium">Top Up</th>
                      <th className="px-3 py-2 text-left font-medium">Spent</th>
                      <th className="px-3 py-2 text-right font-medium">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredUsers.map((user) => {
                      const userId = getUserId(user)
                      const enabled = getUserEnabled(user)
                      const isAdmin = getUserAdmin(user)
                      const draft = creditDrafts[userId] || getCreditDraft(creditsByUserId[userId])

                      return (
                        <tr key={userId} className="font-secondary text-sm">
                          <td className="rounded-l-lg border-y border-l border-[#29292C] bg-[#18181B] px-3 py-3">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2b2b30] text-sm font-semibold text-white">
                                {getUserName(user).charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <p className="truncate font-medium text-white">{getUserName(user)}</p>
                                  {isAdmin && (
                                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-400">Admin</span>
                                  )}
                                </div>
                                <p className="truncate text-xs text-[#8f8f9b]">{getUserEmail(user)}</p>
                              </div>
                            </div>
                          </td>

                          <td className="border-y border-[#29292C] bg-[#18181B] px-3 py-3">
                            <select
                              value={enabled ? 'enabled' : 'disabled'}
                              onChange={(e) => handleStatusChange(user, e.target.value === 'enabled')}
                              className="rounded-lg border border-[#34343a] bg-[#202026] px-2.5 py-2 text-xs text-white outline-none"
                            >
                              <option value="enabled" className="bg-[#18181B]">Enabled</option>
                              <option value="disabled" className="bg-[#18181B]">Disabled</option>
                            </select>
                          </td>

                          <td className="border-y border-[#29292C] bg-[#18181B] px-3 py-3">
                            <select
                              value={getUserPlan(user)}
                              onChange={(e) => handlePlanChange(user, e.target.value as 'free' | 'pro')}
                              className="rounded-lg border border-[#34343a] bg-[#202026] px-3 py-2 text-xs text-white outline-none focus:border-[#6d5dfc]"
                            >
                              <option value="free" className="bg-[#18181B]">Free</option>
                              <option value="pro" className="bg-[#18181B]">Pro</option>
                            </select>
                          </td>

                          <td className="border-y border-[#29292C] bg-[#18181B] px-3 py-3">
                            <input
                              type="number"
                              min="0"
                              value={draft.balanceCredits}
                              onChange={(e) => handleCreditInput(userId, 'balanceCredits', e.target.value)}
                              className="h-9 w-24 rounded-lg border border-[#34343a] bg-[#202026] px-3 text-xs text-white outline-none focus:border-[#6d5dfc]"
                            />
                          </td>

                          <td className="border-y border-[#29292C] bg-[#18181B] px-3 py-3">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                min="0"
                                placeholder="Amount"
                                value={topUpAmounts[userId] || ''}
                                onChange={(e) => handleTopUpInput(userId, e.target.value)}
                                className="h-9 w-20 rounded-lg border border-[#34343a] bg-[#202026] px-3 text-xs text-white outline-none focus:border-[#6d5dfc]"
                              />
                              <button
                                onClick={() => handleTopUp(user)}
                                title="Add to balance"
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#6d5dfc] text-white transition hover:bg-[#7b6cff]"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                            <p className="mt-1 text-[10px] text-[#8f8f9b]">
                              Total: {draft.totalToppedUpCredits}
                            </p>
                          </td>

                          <td className="border-y border-[#29292C] bg-[#18181B] px-3 py-3">
                            <input
                              type="number"
                              min="0"
                              value={draft.totalSpentCredits}
                              onChange={(e) => handleCreditInput(userId, 'totalSpentCredits', e.target.value)}
                              className="h-9 w-24 rounded-lg border border-[#34343a] bg-[#202026] px-3 text-xs text-white outline-none focus:border-[#6d5dfc]"
                            />
                          </td>

                          <td className="rounded-r-lg border-y border-r border-[#29292C] bg-[#18181B] px-3 py-3">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => handleSaveCredits(user)}
                                className="flex h-9 items-center gap-1.5 rounded-lg bg-[#6d5dfc] px-3 text-xs text-white transition hover:bg-[#7b6cff]"
                                title="Save credits"
                              >
                                <Save size={14} />
                                Save
                              </button>
                              <button
                                onClick={() => resetUserCredits(getUserId(user))}
                                className="flex h-9 items-center gap-1.5 rounded-lg border border-[#34343a] bg-[#202026] px-3 text-xs text-white transition hover:bg-[#2b2b30]"
                                title="Reset credits"
                              >
                                <RefreshCcw size={14} />
                                Reset
                              </button>
                              <button
                                onClick={() => handleStatusChange(user, !enabled)}
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#34343a] bg-[#202026] text-white transition hover:bg-[#2b2b30]"
                                title={enabled ? 'Disable' : 'Enable'}
                              >
                                <Power size={14} />
                              </button>
                              <button
                                onClick={() => handleAdminToggle(user)}
                                className={`flex h-9 w-9 items-center justify-center rounded-lg border transition ${
                                  isAdmin
                                    ? 'border-amber-500/40 bg-amber-500/20 text-amber-400 hover:bg-amber-500/30'
                                    : 'border-[#34343a] bg-[#202026] text-[#8f8f9b] hover:bg-[#2b2b30]'
                                }`}
                                title={isAdmin ? 'Remove admin' : 'Make admin'}
                              >
                                <Shield size={14} />
                              </button>
                              <button
                                onClick={() => handleDeleteUser(user)}
                                className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10 text-red-300 transition hover:bg-red-500/20"
                                title="Delete user"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>

                {!usersLoading && filteredUsers.length === 0 && (
                  <div className="mt-4 flex min-h-[220px] items-center justify-center rounded-xl border border-dashed border-[#404048] bg-[#151517]">
                    <div className="text-center">
                      <Coins className="mx-auto mb-3 text-[#8f8f9b]" size={24} />
                      <h2 className="font-secondary text-sm font-semibold text-white">No users found</h2>
                      <p className="mt-1 font-secondary text-xs text-[#8f8f9b]">Try a different search term.</p>
                    </div>
                  </div>
                )}

                {(usersLoading || creditsLoading) && (
                  <p className="mt-3 font-secondary text-xs text-[#8f8f9b]">Loading...</p>
                )}
              </div>
            )}

            {tab === 'models' && (
              <div className="min-h-0 flex-1 overflow-auto px-5 pb-5 pt-3">
                <div className="mb-4 flex items-center justify-between">
                  <p className="font-secondary text-sm text-[#8f8f9b]">
                    {models.length} model{models.length !== 1 ? 's' : ''}
                  </p>
                  <button
                    onClick={() => setShowCreateModel(!showCreateModel)}
                    className="flex items-center gap-1.5 rounded-lg bg-[#6d5dfc] px-3 py-2 font-secondary text-xs text-white transition hover:bg-[#7b6cff]"
                  >
                    {showCreateModel ? <X size={14} /> : <Plus size={14} />}
                    {showCreateModel ? 'Cancel' : 'New Model'}
                  </button>
                </div>

                {showCreateModel && (
                  <div className="mb-4 rounded-xl border border-[#29292C] bg-[#18181B] p-4">
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                      {[
                        { label: 'Model Name', key: 'modelName', placeholder: 'e.g. gpt-4o' },
                        { label: 'Model Identifier', key: 'modelIdentifier', placeholder: 'e.g. gpt-4o' },
                        { label: 'Provider', key: 'modelProvider', placeholder: 'e.g. OpenAI' }
                      ].map(({ label, key, placeholder }) => (
                        <div key={key}>
                          <label className="mb-1 block font-secondary text-xs text-[#8f8f9b]">{label}</label>
                          <input
                            value={modelDraft[key as keyof ModelDraft]}
                            onChange={(e) => setModelDraft((d) => ({ ...d, [key]: e.target.value }))}
                            placeholder={placeholder}
                            className="w-full rounded-lg border border-[#34343a] bg-[#202026] px-3 py-2 font-secondary text-xs text-white outline-none focus:border-[#6d5dfc]"
                          />
                        </div>
                      ))}

                      <div>
                        <label className="mb-1 block font-secondary text-xs text-[#8f8f9b]">Tier</label>
                        <select
                          value={modelDraft.modelTier}
                          onChange={(e) => setModelDraft((d) => ({ ...d, modelTier: e.target.value }))}
                          className="w-full rounded-lg border border-[#34343a] bg-[#202026] px-3 py-2 font-secondary text-xs text-white outline-none focus:border-[#6d5dfc]"
                        >
                          <option value="free" className="bg-[#18181B]">Free</option>
                          <option value="pro" className="bg-[#18181B]">Pro</option>
                        </select>
                      </div>

                      {[
                        { label: 'Credit Multiplier', key: 'credit_multiplier' },
                        { label: 'Min Plan Level', key: 'minPlanLevel' }
                      ].map(({ label, key }) => (
                        <div key={key}>
                          <label className="mb-1 block font-secondary text-xs text-[#8f8f9b]">{label}</label>
                          <input
                            type="number"
                            min="0"
                            value={modelDraft[key as keyof ModelDraft]}
                            onChange={(e) => setModelDraft((d) => ({ ...d, [key]: e.target.value }))}
                            className="w-full rounded-lg border border-[#34343a] bg-[#202026] px-3 py-2 font-secondary text-xs text-white outline-none focus:border-[#6d5dfc]"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex justify-end">
                      <button
                        onClick={handleCreateModel}
                        disabled={!modelDraft.modelName || !modelDraft.modelProvider || modelCreating}
                        className="rounded-lg bg-[#6d5dfc] px-4 py-2 font-secondary text-xs text-white transition hover:bg-[#7b6cff] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {modelCreating ? 'Creating...' : 'Create Model'}
                      </button>
                    </div>
                  </div>
                )}

                <table className="w-full border-separate border-spacing-y-2">
                  <thead>
                    <tr className="font-secondary text-xs text-[#8f8f9b]">
                      <th className="px-3 py-2 text-left font-medium">Model Name</th>
                      <th className="px-3 py-2 text-left font-medium">Model Identifier</th>
                      <th className="px-3 py-2 text-left font-medium">Provider</th>
                      <th className="px-3 py-2 text-left font-medium">Tier</th>
                      <th className="px-3 py-2 text-left font-medium">Multiplier</th>
                      <th className="px-3 py-2 text-left font-medium">Min Plan</th>
                      <th className="px-3 py-2 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {models.map((model) => (
                      <tr key={model.id} className="font-secondary text-sm">
                        <td className="rounded-l-lg border-y border-l border-[#29292C] bg-[#18181B] px-3 py-3 font-medium text-white">
                          {model.modelName}
                        </td>
                        <td className="border-y border-[#29292C] bg-[#18181B] px-3 py-3 text-[#8f8f9b]">
                          {model.modelIdentifier}
                        </td>
                        <td className="border-y border-[#29292C] bg-[#18181B] px-3 py-3 text-[#8f8f9b]">
                          {model.modelProvider}
                        </td>
                        <td className="border-y border-[#29292C] bg-[#18181B] px-3 py-3">
                          <span className={`rounded px-2 py-0.5 text-[11px] ${
                            model.modelTier === 'pro'
                              ? 'bg-purple-500/20 text-purple-400'
                              : 'bg-[#2b2b30] text-[#8f8f9b]'
                          }`}>
                            {model.modelTier}
                          </span>
                        </td>
                        <td className="border-y border-[#29292C] bg-[#18181B] px-3 py-3 text-[#8f8f9b]">
                          {model.credit_multiplier}x
                        </td>
                        <td className="border-y border-[#29292C] bg-[#18181B] px-3 py-3 text-[#8f8f9b]">
                          {model.minPlanLevel}
                        </td>
                        <td className="rounded-r-lg border-y border-r border-[#29292C] bg-[#18181B] px-3 py-3">
                          <div className="flex justify-end">
                            <button
                              onClick={() => model.id && handleDeleteModel(model.id)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10 text-red-300 transition hover:bg-red-500/20"
                              title="Delete model"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {!modelsLoading && models.length === 0 && !showCreateModel && (
                  <div className="mt-4 flex min-h-[200px] items-center justify-center rounded-xl border border-dashed border-[#404048] bg-[#151517]">
                    <div className="text-center">
                      <h2 className="font-secondary text-sm font-semibold text-white">No models yet</h2>
                      <p className="mt-1 font-secondary text-xs text-[#8f8f9b]">
                        Create your first model using the button above.
                      </p>
                    </div>
                  </div>
                )}

                {modelsLoading && (
                  <p className="mt-3 font-secondary text-xs text-[#8f8f9b]">Loading models...</p>
                )}
              </div>
            )}

          </main>
        </div>
      </div>
    </div>
  )
}
