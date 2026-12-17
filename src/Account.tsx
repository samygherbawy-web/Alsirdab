import { useEffect, useState, type FormEvent } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User
} from 'firebase/auth'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from './firebase'

export default function Account() {
  const [user, setUser] = useState<User | null>(null)
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => onAuthStateChanged(auth, setUser), [])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      if (mode === 'register') {
        const result = await createUserWithEmailAndPassword(auth, email.trim(), password)
        await updateProfile(result.user, { displayName: name.trim() })
        await setDoc(doc(db, 'users', result.user.uid), {
          name: name.trim(),
          email: email.trim(),
          createdAt: serverTimestamp()
        })
        setMessage('تم إنشاء حسابك بنجاح')
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password)
        setMessage('تم تسجيل الدخول بنجاح')
      }
    } catch (error: any) {
      const messages: Record<string, string> = {
        'auth/email-already-in-use': 'هذا البريد مسجل بالفعل',
        'auth/invalid-email': 'البريد الإلكتروني غير صحيح',
        'auth/weak-password': 'كلمة المرور يجب أن تكون 6 أحرف على الأقل',
        'auth/invalid-credential': 'البريد أو كلمة المرور غير صحيحة',
        'auth/network-request-failed': 'تحقق من اتصال الإنترنت',
        'permission-denied': 'الحساب اتعمل، لكن صلاحيات قاعدة البيانات تحتاج إعدادًا'
      }
      setMessage(messages[error.code] || 'حدث خطأ، حاول مرة أخرى')
    } finally {
      setBusy(false)
    }
  }

  const field = {
    width: '100%', padding: '14px', margin: '8px 0',
    borderRadius: '10px', border: '1px solid #80652f',
    background: '#171717', color: '#fff', boxSizing: 'border-box' as const,
    fontSize: '16px'
  }

  return <section style={{ maxWidth: 460, margin: '35px auto', padding: 24, color: '#fff', textAlign: 'center', background: '#171717', border: '1px solid #80652f', borderRadius: 18 }}>
    <div style={{ fontSize: 42, color: '#d6ad55' }}>س</div>
    <h2 style={{ color: '#d6ad55' }}>حساب السرداب</h2>
    {user ? <>
      <h3>أهلًا {user.displayName || 'بك'} 👋</h3>
      <p>{user.email}</p>
      <p>أنت الآن مسجل الدخول إلى السرداب.</p>
      <button onClick={() => signOut(auth)} style={{ ...field, background: '#80652f', cursor: 'pointer' }}>تسجيل الخروج</button>
    </> : <>
      <p>{mode === 'login' ? 'سجّل الدخول لمتابعة قصصك المحفوظة' : 'أنشئ حسابك وانضم إلى مجتمع السرداب'}</p>
      <form onSubmit={submit}>
        {mode === 'register' && <input style={field} placeholder="الاسم" value={name} onChange={e => setName(e.target.value)} required />}
        <input style={field} type="email" placeholder="البريد الإلكتروني" value={email} onChange={e => setEmail(e.target.value)} required />
        <input style={field} type="password" placeholder="كلمة المرور (6 أحرف على الأقل)" value={password} onChange={e => setPassword(e.target.value)} minLength={6} required />
        <button disabled={busy} style={{ ...field, background: '#b18a3b', color: '#171717', fontWeight: 'bold', cursor: 'pointer' }}>
          {busy ? 'جارٍ التنفيذ...' : mode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب'}
        </button>
      </form>
      <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setMessage('') }} style={{ background: 'transparent', border: 0, color: '#e1bd70', padding: 12, cursor: 'pointer' }}>
        {mode === 'login' ? 'ليس لديك حساب؟ أنشئ حسابًا جديدًا' : 'لديك حساب بالفعل؟ سجّل الدخول'}
      </button>
    </>}
    {message && <p role="status" style={{ color: '#e1bd70' }}>{message}</p>}
  </section>
}
