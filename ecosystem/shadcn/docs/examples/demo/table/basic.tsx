import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@actview/shadcn'
import './basic.scoped.css'

const members = [
  { name: 'Ada Lovelace', role: '维护者', status: '在线' },
  { name: 'Grace Hopper', role: '贡献者', status: '离开' },
  { name: 'Alan Turing', role: '贡献者', status: '离线' },
]

export default function TableBasic() {
  return (
    <Table>
      <TableCaption>当前工作区的成员列表。</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>姓名</TableHead>
          <TableHead>角色</TableHead>
          <TableHead>状态</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {members.map((member) => (
          <TableRow key={member.name}>
            <TableCell>{member.name}</TableCell>
            <TableCell>{member.role}</TableCell>
            <TableCell>{member.status}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
