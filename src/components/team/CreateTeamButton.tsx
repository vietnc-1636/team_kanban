'use client'

import { useState } from 'react'
import { PlusIcon } from '@heroicons/react/24/outline'
import { Button } from '@/components/ui/Button'
import { CreateTeamModal } from './CreateTeamModal'

export function CreateTeamButton() {
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <>
      <Button
        variant="primary"
        onClick={() => setIsModalOpen(true)}
        className="flex items-center gap-2"
      >
        <PlusIcon className="h-5 w-5" />
        Tạo Team Mới
      </Button>

      <CreateTeamModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  )
}
