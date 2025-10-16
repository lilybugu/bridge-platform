import { Card } from '@/components/ui/card'
import { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  trend?: {
    value: number
    label: string
  }
  iconColor?: string
  iconBgColor?: string
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  iconColor = 'text-purple-600',
  iconBgColor = 'bg-purple-100',
}: StatCardProps) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
          {trend && (
            <div className="mt-2 flex items-center gap-1">
              {trend.value > 0 ? (
                <span className="text-sm font-medium text-green-600">
                  ↑ {trend.value}%
                </span>
              ) : trend.value < 0 ? (
                <span className="text-sm font-medium text-red-600">
                  ↓ {Math.abs(trend.value)}%
                </span>
              ) : (
                <span className="text-sm font-medium text-gray-600">
                  → {trend.value}%
                </span>
              )}
              <span className="text-sm text-gray-500">{trend.label}</span>
            </div>
          )}
        </div>
        <div className={`rounded-full p-3 ${iconBgColor}`}>
          <Icon className={`h-6 w-6 ${iconColor}`} />
        </div>
      </div>
    </Card>
  )
}

