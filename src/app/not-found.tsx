import Link from 'next/link';
export default function NotFound() { return <main style={{minHeight:'100vh',display:'grid',placeItems:'center',background:'#09090b',color:'#f4f4f5',fontFamily:'system-ui'}}><div style={{textAlign:'center'}}><p style={{color:'#a78bfa'}}>404</p><h1>Page not found</h1><Link href="/" style={{color:'#c4b5fd'}}>Back to CodeVault</Link></div></main>; }
