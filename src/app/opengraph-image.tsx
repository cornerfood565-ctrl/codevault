import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'CodeVault private developer login — a titanium black workspace with a globe and Google sign-in.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{width:'100%',height:'100%',display:'flex',position:'relative',overflow:'hidden',background:'#080a0d',color:'#f5f6f8',fontFamily:'Arial, sans-serif'}}>
        <div style={{position:'absolute',left:0,top:0,width:'100%',height:'100%',background:'radial-gradient(ellipse at 27% 52%, rgba(107,123,145,.20), transparent 42%),radial-gradient(ellipse at 85% 30%, rgba(255,255,255,.055), transparent 38%)'}}/>
        <div style={{position:'absolute',left:0,top:0,width:7,height:'100%',background:'#dce1e8'}}/>
        <div style={{position:'absolute',left:62,top:48,display:'flex',alignItems:'center',gap:14}}>
          <div style={{width:42,height:42,borderRadius:13,background:'linear-gradient(145deg,#fff,#aeb6c1)',display:'flex',alignItems:'center',justifyContent:'center',color:'#101318',fontSize:23,fontWeight:800}}>C</div>
          <div style={{fontSize:27,fontWeight:700,letterSpacing:-1}}>CodeVault</div>
          <div style={{marginLeft:18,color:'#aeb5bf',fontSize:11,letterSpacing:3}}>PRIVATE DEVELOPER SPACE</div>
        </div>
        <div style={{position:'absolute',left:78,top:158,width:530,height:390,display:'flex',alignItems:'center',justifyContent:'center'}}>
          <div style={{position:'absolute',width:345,height:345,borderRadius:180,border:'1px solid rgba(220,228,238,.30)',background:'radial-gradient(circle at 32% 26%,#697584 0%,#333d49 30%,#151b23 67%,#090c11 100%)',boxShadow:'0 0 75px rgba(160,180,205,.18), inset -28px -20px 55px rgba(0,0,0,.75)',display:'flex',alignItems:'center',justifyContent:'center'}}>
            <div style={{position:'absolute',width:320,height:320,borderRadius:180,border:'1px solid rgba(230,235,242,.18)'}}/>
            <div style={{position:'absolute',width:270,height:345,borderRadius:'50%',border:'1px solid rgba(230,235,242,.20)'}}/>
            <div style={{position:'absolute',width:345,height:115,borderRadius:'50%',border:'1px solid rgba(230,235,242,.20)'}}/>
            <div style={{position:'absolute',width:345,height:230,borderRadius:'50%',border:'1px solid rgba(230,235,242,.16)'}}/>
            <svg width="300" height="300" viewBox="0 0 300 300" style={{position:'absolute'}}>
              <path d="M64 63 L91 45 119 54 128 75 113 91 119 111 101 125 92 151 72 143 59 119 42 105 47 82Z" fill="#aeb8c5" opacity=".72"/>
              <path d="M127 143 L151 151 164 176 157 205 143 239 128 222 121 194 109 174Z" fill="#9da9b8" opacity=".66"/>
              <path d="M174 69 L205 55 236 70 250 95 230 111 214 106 200 126 180 115 164 91Z" fill="#aeb8c5" opacity=".68"/>
              <path d="M193 143 L224 132 251 151 246 181 220 195 197 181 184 159Z" fill="#9da9b8" opacity=".7"/>
            </svg>
          </div>
          <div style={{position:'absolute',left:8,top:88,padding:'13px 17px',borderRadius:14,border:'1px solid #48515d',background:'#1a2028',display:'flex',gap:12,alignItems:'center',boxShadow:'0 12px 30px rgba(0,0,0,.4)'}}>
            <div style={{width:30,height:30,borderRadius:9,background:'#303945',display:'flex',alignItems:'center',justifyContent:'center'}}>▱</div>
            <div style={{display:'flex',flexDirection:'column',gap:4}}><span style={{fontSize:13,fontWeight:700}}>Projects</span><span style={{fontSize:10,color:'#a7b0bc'}}>Everything in one place</span></div>
          </div>
          <div style={{position:'absolute',right:0,top:132,padding:'13px 17px',borderRadius:14,border:'1px solid #48515d',background:'#1a2028',display:'flex',gap:12,alignItems:'center',boxShadow:'0 12px 30px rgba(0,0,0,.4)'}}>
            <div style={{width:30,height:30,borderRadius:9,background:'#303945',display:'flex',alignItems:'center',justifyContent:'center'}}>⌘</div>
            <div style={{display:'flex',flexDirection:'column',gap:4}}><span style={{fontSize:13,fontWeight:700}}>source.ts</span><span style={{fontSize:10,color:'#a7b0bc'}}>TypeScript · 2.4 KB</span></div>
          </div>
          <div style={{position:'absolute',left:24,bottom:60,padding:'13px 17px',borderRadius:14,border:'1px solid #48515d',background:'#1a2028',display:'flex',gap:12,alignItems:'center',boxShadow:'0 12px 30px rgba(0,0,0,.4)'}}>
            <div style={{width:30,height:30,borderRadius:9,background:'#303945',display:'flex',alignItems:'center',justifyContent:'center'}}>◷</div>
            <div style={{display:'flex',flexDirection:'column',gap:4}}><span style={{fontSize:13,fontWeight:700}}>Version 04</span><span style={{fontSize:10,color:'#a7b0bc'}}>Latest upload saved</span></div>
          </div>
          <div style={{position:'absolute',right:2,bottom:38,padding:'13px 17px',borderRadius:14,border:'1px solid #48515d',background:'#1a2028',display:'flex',gap:12,alignItems:'center',boxShadow:'0 12px 30px rgba(0,0,0,.4)'}}>
            <div style={{width:30,height:30,borderRadius:9,background:'#303945',display:'flex',alignItems:'center',justifyContent:'center'}}>▣</div>
            <div style={{display:'flex',flexDirection:'column',gap:4}}><span style={{fontSize:13,fontWeight:700}}>Private storage</span><span style={{fontSize:10,color:'#a7b0bc'}}>Your workspace, protected</span></div>
          </div>
        </div>
        <div style={{position:'absolute',left:690,top:0,width:1,height:'100%',background:'rgba(255,255,255,.10)'}}/>
        <div style={{position:'absolute',left:755,top:160,width:375,display:'flex',flexDirection:'column'}}>
          <div style={{width:48,height:48,borderRadius:14,background:'linear-gradient(145deg,#fff,#aeb6c1)',display:'flex',alignItems:'center',justifyContent:'center',color:'#11151a',fontSize:25,fontWeight:800}}>C</div>
          <div style={{marginTop:29,fontSize:11,letterSpacing:3,color:'#c0c6cf'}}>•  INVITE-ONLY ACCESS</div>
          <div style={{marginTop:18,fontSize:43,lineHeight:1.08,fontWeight:750,letterSpacing:-2}}>Your work deserves a vault.</div>
          <div style={{marginTop:18,fontSize:17,lineHeight:1.55,color:'#aab1bb'}}>One private home for your source code, project files and every important version.</div>
          <div style={{marginTop:30,height:57,borderRadius:12,background:'#f3f4f6',color:'#171a1f,',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,fontWeight:700}}>G&nbsp;&nbsp; Continue with Google</div>
          <div style={{marginTop:17,fontSize:11,color:'#9da5af',textAlign:'center'}}>♙  Secure sign-in · Approved accounts only</div>
        </div>
        <div style={{position:'absolute',left:62,bottom:35,fontSize:10,letterSpacing:3,color:'#77818e'}}>ORGANIZE. PRESERVE. BUILD.</div>
        <div style={{position:'absolute',right:62,bottom:35,fontSize:10,letterSpacing:2,color:'#77818e'}}>CODEVAULT © 2026</div>
      </div>
    ),
    { ...size }
  );
}
