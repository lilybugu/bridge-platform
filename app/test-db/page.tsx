'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function TestDB() {
  const [status, setStatus] = useState('测试中...')
  const [tables, setTables] = useState<string[]>([])

  useEffect(() => {
    async function testConnection() {
      try {
        const supabase = createClient()

        // 测试连接并获取表列表
        const { data, error } = await supabase
          .from('users')
          .select('count')
          .limit(0)

        if (error && error.code !== '42P01') {
          setStatus('❌ 错误: ' + error.message)
          return
        }

        // 获取所有表名
        const tableNames = ['users', 'jobseeker_profiles', 'employer_profiles', 'jobs', 'applications']
        const existingTables: string[] = []

        for (const tableName of tableNames) {
          const { error } = await supabase.from(tableName).select('count').limit(0)
          if (!error) {
            existingTables.push(tableName)
          }
        }

        setTables(existingTables)
        setStatus('✅ Supabase连接成功！')
      } catch (err) {
        setStatus('❌ 连接失败: ' + err)
      }
    }
    testConnection()
  }, [])

  return (
    <div className="flex min-h-screen items-center justify-center p-8">
      <div className="max-w-2xl w-full space-y-6">
        <div className="text-3xl font-bold text-center">{status}</div>

        {tables.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">数据库表 ({tables.length}/5)</h2>
            <ul className="space-y-2">
              {tables.map((table) => (
                <li key={table} className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  <span className="font-mono">{table}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

