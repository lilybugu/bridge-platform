import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

export default function TestUI() {
  return (
    <div className="flex min-h-screen items-center justify-center gap-4 p-4 bg-slate-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>UI组件测试</CardTitle>
          <CardDescription>shadcn/ui 组件库已成功安装</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">输入框测试</label>
            <Input placeholder="请输入内容..." />
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Button>默认按钮</Button>
            <Button variant="outline">轮廓按钮</Button>
            <Button variant="secondary">次要按钮</Button>
            <Button variant="destructive">危险按钮</Button>
            <Button variant="ghost">幽灵按钮</Button>
            <Button variant="link">链接按钮</Button>
          </div>

          <div className="flex gap-2">
            <Button size="sm">小按钮</Button>
            <Button size="default">默认按钮</Button>
            <Button size="lg">大按钮</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

