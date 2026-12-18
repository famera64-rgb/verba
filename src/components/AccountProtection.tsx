"use client";
import { useEffect, useRef, useState } from "react";
import type { AuthUserInfo } from "./AuthGate";
import { apiFetch } from "@/lib/api";
import styles from "./AccountProtection.module.css";

export function AccountProtection({user, leaving, close, logout, update}: {
  user: AuthUserInfo; leaving:boolean; close:()=>void; logout:()=>void;
  update:(patch:Partial<NonNullable<AuthUserInfo["firstUse"]>>)=>void;
}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [code,setCode]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [saved,setSaved]=useState(false);
  const profile=user.firstUse!;
  useEffect(()=>{
    const node=dialog.current!;
    node.showModal();
    return ()=>node.close();
  },[]);
  async function submit(action:"code"|"password", values:FormData) {
    if(busy)return;
    const password=values.get("password");
    if(action==="password" && password!==values.get("confirm")){setError("两次输入的密码不一致");return}
    setBusy(true);setError("");
    try{
      const response=await apiFetch("/api/auth/protect",{method:"POST",headers:{"Content-Type":"application/json","X-Verba-Form":"1"},
        body:JSON.stringify({action,password})});
      const result=await response.json();
      if(!response.ok){setError(result.error||"未能保存，请重试");return}
      if(action==="code"){setCode(result.code);update({hasRecovery:true})}
      else {setSaved(true);update({passwordSet:true})}
    }catch{setError("连接中断，请刷新确认设置结果。")}
    finally{setBusy(false)}
  }
  return <dialog className={styles.panel} ref={dialog} aria-labelledby="protectionTitle"
    onCancel={e=>{e.preventDefault();if(!busy&&!code)close()}}>
    <h2 id="protectionTitle">{code?"请单独保存恢复码":saved?"密码已设置":leaving?"退出前，先保护学习进度":"保护你的学习进度"}</h2>
    <p>Verba ID　<strong>{user.username}</strong></p>
    {code?<><code>{code}</code>
      <p>只展示这一次。请保存到密码管理器，不要发给他人。用它找回账号后请重新生成。</p>
      <button className="btn btn-accent" onClick={close}>我已保存</button></>:<>
      <p>{profile.passwordSet?"请记下 Verba ID，使用它和密码登录。验证当前密码后还可以生成一次性恢复码。":
        "登录会过期。清除浏览器数据或换设备后，需要密码或恢复码才能继续学习。"}</p>
      <form key={String(profile.passwordSet)} onSubmit={e=>{e.preventDefault();void submit(profile.passwordSet?"code":"password",new FormData(e.currentTarget))}}>
        <input hidden readOnly autoComplete="username" value={user.username}/>
        <label>{profile.passwordSet?"当前密码":"设置密码 · 8–128 位"}
          <input className="input" name="password" type="password" autoComplete={profile.passwordSet?"current-password":"new-password"} minLength={8} maxLength={128} required/>
        </label>
        {!profile.passwordSet&&<label>确认密码<input className="input" name="confirm" type="password" autoComplete="new-password" required maxLength={128}/></label>}
        {profile.hasRecovery&&<p>已生成恢复码。重新生成后原码立即失效。</p>}
        <button className="btn btn-accent" disabled={busy}>{profile.passwordSet?"验证并生成恢复码":"保存密码"}</button>
        {!profile.passwordSet&&<button type="button" className="btn btn-secondary" disabled={busy} onClick={()=>void submit("code",new FormData())}>先保存恢复码</button>}
      </form>
      {error&&<p role="alert">{error}</p>}
      <div><button className="btn btn-ghost" disabled={busy} onClick={close}>{saved?"完成":leaving?"取消退出":"稍后再说"}</button>
      {leaving&&!saved&&<button className="btn btn-ghost" disabled={busy} onClick={logout}>仍然退出</button>}</div>
    </>}
  </dialog>
}
