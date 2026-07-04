import { prisma } from '@/lib/prisma';
export const dynamic='force-dynamic';
export default async function AdminUsers(){
  const users = await prisma.user.findMany({ orderBy:{createdAt:'desc'}, take:100 });
  return <div><h1 className="text-2xl font-bold mb-6">کاربران</h1><div className="card overflow-auto"><table className="w-full text-sm"><thead><tr><th className="p-3 text-right">نام</th><th>موبایل</th><th>نقش</th><th>وضعیت</th></tr></thead><tbody>{users.map(u=><tr key={u.id} className="border-t"><td className="p-3">{u.fullName}</td><td className="p-3" dir="ltr">{u.phone}</td><td className="p-3">{u.role}</td><td className="p-3">{u.isBlocked?'مسدود':'فعال'}</td></tr>)}</tbody></table></div></div>
}
