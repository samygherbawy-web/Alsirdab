import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, doc, getDoc, getDocs } from 'firebase/firestore'
import { auth, db } from './firebase'

type UserRecord = {
  id: string
  name?: string
  email?: string
  createdAt?: { toDate?: () => Date }
}

export default function Admin() {
  const [status, setStatus] = useState('loading')
  const [users, setUsers] = useState<UserRecord[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async user => {
      if (!user) {
        setStatus('denied')
        return
      }

      try {
        const adminDoc = await getDoc(doc(db, 'admins', user.uid))
        if (!adminDoc.exists() || adminDoc.data().role !== 'admin') {
          setStatus('denied')
          return
        }

        const snapshot = await getDocs(collection(db, 'users'))
        setUsers(snapshot.docs.map(item => ({
          id: item.id,
          ...item.data()
        } as UserRecord)))
        setStatus('ready')
      } catch {
        setError('تعذّر تحميل البيانات. تأكد من اتصال Firebase وقواعد Firestore.')
        setStatus('error')
      }
    })

    return () => unsubscribe()
  }, [])

  const panel: React.CSSProperties = {
    background: '#171717',
    color: '#f5f0e6',
    border: '1px solid #51401e',
    borderRadius: 16,
    padding: 20,
    margin: '20px 0',
    direction: 'rtl'
  }

  if (status === 'loading') return <section style={panel}>جارٍ التحقق من صلاحيات الإدارة...</section>
  if (status === 'denied') return <section style={panel}><h2>غير مصرح بالدخول</h2><p>هذه الصفحة مخصصة لمدير التطبيق فقط.</p></section>
  if (status === 'error') return <section style={panel}><h2>حدث خطأ</h2><p>{error}</p></section>

  return (
    <section style={{ ...panel, minHeight: 400 }}>
      <span style={{ color: '#d5ad58' }}>AL SIRDAB • ADMIN</span>
      <h1 style={{ margin: '10px 0 22px' }}>لوحة إدارة السرداب</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 12 }}>
        <div style={panel}><small>إجمالي المستخدمين</small><h2 style={{ color: '#d5ad58' }}>{users.length}</h2></div>
        <div style={panel}><small>حالة النظام</small><h2 style={{ color: '#d5ad58' }}>متصل</h2></div>
      </div>

      <h2 style={{ marginTop: 28 }}>المستخدمون المسجلون</h2>
      {users.length === 0 ? <p>لا يوجد مستخدمون مسجلون حتى الآن.</p> : users.map(user => (
        <div key={user.id} style={{ borderBottom: '1px solid #403722', padding: '13px 4px' }}>
          <strong>{user.name || 'مستخدم السرداب'}</strong>
          <p style={{ color: '#b8b1a4', margin: '5px 0' }}>{user.email || 'لا يوجد بريد إلكتروني'}</p>
        </div>
      ))}
    </section>
  )
}
