import type { ReactNode } from 'react'
import { Box, Paper, Typography } from '@mui/material'
import { InboxOutlined } from '@mui/icons-material'

interface EmptyStateProps {
  title: string
  description?: string
  icon?: ReactNode
  action?: ReactNode
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <Paper
      sx={{
        p: { xs: 3, sm: 4 },
        border: 1,
        borderColor: 'divider',
        borderRadius: 3,
        textAlign: 'center',
      }}
    >
      <Box sx={{ color: 'text.secondary', mb: 1 }}>
        {icon ?? <InboxOutlined sx={{ fontSize: 44 }} />}
      </Box>
      <Typography variant="h4">{title}</Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, mb: action ? 2 : 0 }}>
          {description}
        </Typography>
      )}
      {action}
    </Paper>
  )
}