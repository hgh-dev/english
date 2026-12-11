import React,{useState} from 'react';
export default function Illustration({path,alt='',status='missing',className='',fallback='🌱'}){
 const [failed,setFailed]=useState(false);
 const src=path?`${import.meta.env.BASE_URL}${path.replace(/^\//,'')}`:null;
 return <div className={`illustration ${className}`} role="group" aria-label={alt||'학습 삽화'}>{src&&status==='ready'&&!failed?<img loading="lazy" decoding="async" src={src} alt={alt} onError={()=>setFailed(true)}/>:<div className="illustration-fallback"><span aria-hidden="true">{fallback}</span><small>삽화 준비 중</small></div>}</div>;
}
