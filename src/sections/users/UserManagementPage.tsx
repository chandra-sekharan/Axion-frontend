'use client'

import { useEffect, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Coins,
  Power,
  RefreshCcw,
  Save,
  Search,
  Trash2,
  UserCog,
  XCircle
} from 'lucide-react'

import DashboardSidebar from '@/components/dashboard/DashboardSidebar'
import { ManagedUser, useUserManagementStore } from '@/store/useUserManagementStore'
import { useCreditStore, UserCredits } from '@/store/useCreditStore'

type CreditDraft = {
  balanceCredits: string
  totalToppedUpCredits: string
  totalSpentCredits: string
}

function getUserId(user: ManagedUser) {
  return user.id
}

function getUserName(user: ManagedUser) {
  return String(user.username || user.name || 'Unnamed user')
}

function getUserEmail(user: ManagedUser) {
  return String(user.email || 'No email')
}

function getUserPlan(user: ManagedUser) {
  return user.userPlan === 'pro' ? 'pro' : 'free'
}

function getUserEnabled(user: ManagedUser) {
  return user.enabled !== false
}

function getCreditDraft(credits?: UserCredits): CreditDraft {
  return {
    balanceCredits: String(credits?.balanceCredits ?? 0),
    totalToppedUpCredits: String(credits?.totalToppedUpCredits ?? 0),
    totalSpentCredits: String(credits?.totalSpentCredits ?? 0)
  }
}

function toNumber(value: string) {
  const numberValue = Number(value)
  return Number.isFinite(numberValue) && numberValue >= 0 ? numberValue : 0
}

export default function UserManagementPage() {
  const [searchText, setSearchText] = useState('')
  const [creditDrafts, setCreditDrafts] = useState<Record<string, CreditDraft>>({})
  const [actionMessage, setActionMessage] = useState('')

  const {
    users,
    isLoading: usersLoading,
    error: usersError,
    getAllUsers,
    updateUser,
    deleteUser
  } = useUserManagementStore()

  const {
    creditsByUserId,
    isLoading: creditsLoading,
    error: creditsError,
    getUserCredits,
    createUserCredits,
    updateUserCredits,
    resetUserCredits
  } = useCreditStore()

  useEffect(() => {
    void getAllUsers()
  }, [getAllUsers])

  useEffect(() => {
    users.forEach((user) => {
      const userId = getUserId(user)

      if (!userId || creditsByUserId[userId]) {
        return
      }

      void getUserCredits(userId)
    })
  }, [creditsByUserId, getUserCredits, users])

  useEffect(() => {
    const nextDrafts: Record<string, CreditDraft> = {}

    users.forEach((user) => {
      const userId = getUserId(user)
      nextDrafts[userId] = creditDrafts[userId] || getCreditDraft(creditsByUserId[userId])
    })

    setCreditDrafts(nextDrafts)
  }, [creditsByUserId, users])

  const filteredUsers = users.filter((user) => {
    const searchValue = `${getUserName(user)} ${getUserEmail(user)} ${getUserPlan(user)}`.toLowerCase()
    return searchValue.includes(searchText.trim().toLowerCase())
  })

  const handlePlanChange = async (user: ManagedUser, userPlan: 'free' | 'pro') => {
    const result = await updateUser(getUserId(user), { userPlan })
    setActionMessage(result.message)
  }

  const handleStatusChange = async (user: ManagedUser, enabled: boolean) => {
    const result = await updateUser(getUserId(user), { enabled })
    setActionMessage(result.message)
  }

  const handleDeleteUser = async (user: ManagedUser) => {
    const confirmed = window.confirm(`Delete ${getUserEmail(user)}?`)

    if (!confirmed) {
      return
    }

    const result = await deleteUser(getUserId(user))
    setActionMessage(result.message)
  }

  const handleCreditInput = (userId: string, field: keyof CreditDraft, value: string) => {
    setCreditDrafts((currentDrafts) => ({
      ...currentDrafts,
      [userId]: {
        ...getCreditDraft(),
        ...currentDrafts[userId],
        [field]: value
      }
    }))
  }

  const handleSaveCredits = async (user: ManagedUser) => {
    const userId = getUserId(user)
    const draft = creditDrafts[userId] || getCreditDraft()
    const payload = {
      balanceCredits: toNumber(draft.balanceCredits),
      totalToppedUpCredits: toNumber(draft.totalToppedUpCredits),
      totalSpentCredits: toNumber(draft.totalSpentCredits)
    }

    const hasCredits = Boolean(creditsByUserId[userId])
    const result = hasCredits
      ? await updateUserCredits(userId, payload)
      : await createUserCredits(userId, payload)

    setActionMessage(result.message)
  }

  const handleResetCredits = async (user: ManagedUser) => {
    const result = await resetUserCredits(getUserId(user))
    setActionMessage(result.message)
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
                <div>
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2b2b30] text-white">
                      <UserCog size={20} />
                    </span>
                    <div>
                      <h1 className="font-primary text-2xl font-bold text-white">User Management</h1>
                      <p className="font-secondary text-xs text-[#8f8f9b]">
                        Manage user access, plans, account status and credits.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="relative w-full max-w-sm">
                  <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a3a3ac]"
                    size={17}
                  />
                  <input
                    value={searchText}
                    onChange={(event) => setSearchText(event.target.value)}
                    placeholder="Search users"
                    className="w-full rounded-lg border border-[#404048] bg-[#1A1A1E] py-2 pl-10 pr-3 font-secondary text-sm text-white outline-none placeholder:text-[#6f6f79] focus:border-[#6d5dfc]"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 px-5 py-4">
              {actionMessage ? (
                <div className="flex items-center gap-2 rounded-lg border border-[#34343a] bg-[#1A1A1E] px-3 py-2 font-secondary text-xs text-[#c7c7d2]">
                  <CheckCircle2 size={15} className="text-[#4ade80]" />
                  <span>{actionMessage}</span>
                </div>
              ) : null}

              {usersError || creditsError ? (
                <div className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-3 font-secondary text-sm text-red-100">
                  <AlertCircle className="mt-0.5 shrink-0" size={17} />
                  <div>
                    <p className="font-medium">Something failed</p>
                    <p className="text-red-100/80">{usersError || creditsError}</p>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="min-h-0 flex-1 overflow-auto px-5 pb-5">
              <table className="w-full min-w-[1180px] border-separate border-spacing-y-2">
                <thead>
                  <tr className="font-secondary text-xs text-[#8f8f9b]">
                    <th className="px-3 py-2 text-left font-medium">User</th>
                    <th className="px-3 py-2 text-left font-medium">Status</th>
                    <th className="px-3 py-2 text-left font-medium">Plan</th>
                    <th className="px-3 py-2 text-left font-medium">Credits</th>
                    <th className="px-3 py-2 text-left font-medium">Top Up</th>
                    <th className="px-3 py-2 text-left font-medium">Spent</th>
                    <th className="px-3 py-2 text-right font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => {
                    const userId = getUserId(user)
                    const enabled = getUserEnabled(user)
                    const draft = creditDrafts[userId] || getCreditDraft(creditsByUserId[userId])

                    return (
                      <tr key={userId} className="font-secondary text-sm">
                        <td className="rounded-l-lg border-y border-l border-[#29292C] bg-[#18181B] px-3 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2b2b30] text-sm font-semibold text-white">
                              {getUserName(user).charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-white">{getUserName(user)}</p>
                              <p className="truncate text-xs text-[#8f8f9b]">{getUserEmail(user)}</p>
                              <p className="truncate text-[11px] text-[#696975]">{userId}</p>
                            </div>
                          </div>
                        </td>

                        <td className="border-y border-[#29292C] bg-[#18181B] px-3 py-3">
                          <label className="inline-flex items-center gap-2 rounded-lg border border-[#34343a] bg-[#202026] px-2.5 py-2 text-xs text-white">
                            {enabled ? (
                              <CheckCircle2 size={14} className="text-[#4ade80]" />
                            ) : (
                              <XCircle size={14} className="text-red-400" />
                            )}
                            <select
                              value={enabled ? 'enabled' : 'disabled'}
                              onChange={(event) =>
                                handleStatusChange(user, event.target.value === 'enabled')
                              }
                              className="bg-transparent text-xs text-white outline-none"
                            >
                              <option value="enabled" className="bg-[#18181B]">
                                Enabled
                              </option>
                              <option value="disabled" className="bg-[#18181B]">
                                Disabled
                              </option>
                            </select>
                          </label>
                        </td>

                        <td className="border-y border-[#29292C] bg-[#18181B] px-3 py-3">
                          <select
                            value={getUserPlan(user)}
                            onChange={(event) =>
                              handlePlanChange(user, event.target.value as 'free' | 'pro')
                            }
                            className="rounded-lg border border-[#34343a] bg-[#202026] px-3 py-2 text-xs text-white outline-none focus:border-[#6d5dfc]"
                          >
                            <option value="free" className="bg-[#18181B]">
                              Free
                            </option>
                            <option value="pro" className="bg-[#18181B]">
                              Pro
                            </option>
                          </select>
                        </td>

                        <td className="border-y border-[#29292C] bg-[#18181B] px-3 py-3">
                          <input
                            type="number"
                            min="0"
                            value={draft.balanceCredits}
                            onChange={(event) =>
                              handleCreditInput(userId, 'balanceCredits', event.target.value)
                            }
                            className="h-9 w-24 rounded-lg border border-[#34343a] bg-[#202026] px-3 text-xs text-white outline-none focus:border-[#6d5dfc]"
                          />
                        </td>

                        <td className="border-y border-[#29292C] bg-[#18181B] px-3 py-3">
                          <input
                            type="number"
                            min="0"
                            value={draft.totalToppedUpCredits}
                            onChange={(event) =>
                              handleCreditInput(userId, 'totalToppedUpCredits', event.target.value)
                            }
                            className="h-9 w-24 rounded-lg border border-[#34343a] bg-[#202026] px-3 text-xs text-white outline-none focus:border-[#6d5dfc]"
                          />
                        </td>

                        <td className="border-y border-[#29292C] bg-[#18181B] px-3 py-3">
                          <input
                            type="number"
                            min="0"
                            value={draft.totalSpentCredits}
                            onChange={(event) =>
                              handleCreditInput(userId, 'totalSpentCredits', event.target.value)
                            }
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
                              onClick={() => handleResetCredits(user)}
                              className="flex h-9 items-center gap-1.5 rounded-lg border border-[#34343a] bg-[#202026] px-3 text-xs text-white transition hover:bg-[#2b2b30]"
                              title="Reset credits"
                            >
                              <RefreshCcw size={14} />
                              Reset
                            </button>
                            <button
                              onClick={() => handleStatusChange(user, !enabled)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#34343a] bg-[#202026] text-white transition hover:bg-[#2b2b30]"
                              title={enabled ? 'Disable user' : 'Enable user'}
                            >
                              <Power size={14} />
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

              {!usersLoading && filteredUsers.length === 0 ? (
                <div className="mt-4 flex min-h-[220px] items-center justify-center rounded-xl border border-dashed border-[#404048] bg-[#151517]">
                  <div className="text-center">
                    <Coins className="mx-auto mb-3 text-[#8f8f9b]" size={24} />
                    <h2 className="font-secondary text-sm font-semibold text-white">No users found</h2>
                    <p className="mt-1 font-secondary text-xs text-[#8f8f9b]">
                      Try a different search term or reload the page.
                    </p>
                  </div>
                </div>
              ) : null}

              {usersLoading || creditsLoading ? (
                <p className="mt-3 font-secondary text-xs text-[#8f8f9b]">Loading users and credits...</p>
              ) : null}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
