import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { profileApi } from '../../api/profileApi'
import Button from '../ui/Button'
import Input from '../ui/Input'

interface Identity {
  firstName: string
  lastName: string
  email: string
  phoneNumber: string
  twoFactorEnabled: boolean
}

interface Props {
  identity: Identity
}

export default function PersonalInfo({ identity }: Props) {
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    firstName: identity.firstName,
    lastName: identity.lastName,
    phoneNumber: identity.phoneNumber,
  })
  const [errors, setErrors] = useState<string[]>([])

  const mutation = useMutation({
    mutationFn: () => profileApi.updateProfile(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] })
      setEditing(false)
      setErrors([])
    },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { message?: string; details?: unknown } } }
      const details = e.response?.data?.details
      if (details) {
        if (Array.isArray(details)) {
          setErrors(details.map((d) => (typeof d === 'string' ? d : String(d))))
        } else {
          setErrors(
            Object.entries(details as Record<string, string[]>).flatMap(([f, msgs]) =>
              msgs.map((m) => `${f}: ${m}`)
            )
          )
        }
      } else {
        setErrors([e.response?.data?.message ?? 'Failed to update profile'])
      }
    },
  })

  return (
    <div className="bg-white rounded-[12px] border border-[#E5E7EB] p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-[#111827]">Personal Information</h2>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="text-sm text-[#6366F1] hover:underline"
          >
            Edit
          </button>
        )}
      </div>

      {editing ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">First Name</label>
              <Input
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">Last Name</label>
              <Input
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#6B7280] mb-1">Phone Number</label>
            <Input
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
            />
          </div>
          {errors.length > 0 && (
            <ul className="text-sm text-red-500 space-y-1">
              {errors.map((e, i) => <li key={i}>{e}</li>)}
            </ul>
          )}
          <div className="flex gap-2 pt-1">
            <Button onClick={() => mutation.mutate()} loading={mutation.isPending} size="sm">
              Save
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setEditing(false)
                setErrors([])
                setForm({
                  firstName: identity.firstName,
                  lastName: identity.lastName,
                  phoneNumber: identity.phoneNumber,
                })
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <dl className="space-y-3">
          {[
            { label: 'First Name', value: identity.firstName },
            { label: 'Last Name', value: identity.lastName },
            { label: 'Email', value: identity.email },
            { label: 'Phone Number', value: identity.phoneNumber || '—' },
          ].map(({ label, value }) => (
            <div key={label}>
              <dt className="text-xs font-medium text-[#6B7280]">{label}</dt>
              <dd className="text-sm text-[#111827] mt-0.5">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}
