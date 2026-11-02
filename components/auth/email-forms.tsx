"use client";
import Link from "next/link";
import {useActionState,useRef} from "react";
import {authClient} from "@/lib/auth-client";
import {safeNext} from "@/lib/safe-next";
type Result={error?:string;message?:string;done?:boolean};
type Props={mode:"forgot"|"reset"|"verify";email?:string;token?:string;next?:string};
export function EmailForm({mode,email,token,next}:Props){
  const locked=useRef(false);const destination=safeNext(next,"");const loginHref="/login"+(destination?"?next="+encodeURIComponent(destination):"");const forgotHref="/forgot-password"+(destination?"?next="+encodeURIComponent(destination):"");
  const[state,action,pending]=useActionState<Result,FormData>(async(_previous,form)=>{try{
    if(mode==="forgot"){
      const redirectTo="/reset-password"+(destination?"?next="+encodeURIComponent(destination):"");
      const result=await authClient.requestPasswordReset({email:String(form.get("email")).trim(),redirectTo});
      if(result.error)return {error:"We couldn't complete that request. Check your connection and try again."};
      return {message:"If an account exists with that email, we've sent a password reset link. Check your inbox."};
    }
    if(mode==="verify"){const result=await authClient.sendVerificationEmail({email:String(form.get("email")||email||"").trim(),callbackURL:"/verify-email"});return result.error?{error:"Could not send the verification email. Please try again."}:{message:"Verification email sent. Open the new link in your inbox to verify your address.",done:true};}
    const password=String(form.get("password"));
    if(password!==String(form.get("confirmPassword")))return {error:"The passwords do not match."};
    if(!token)return {error:"This password reset link is invalid or has expired."};
    const result=await authClient.resetPassword({newPassword:password,token});
    return result.error?{error:"This password reset link is invalid or has expired."}:{message:"Your password has been changed successfully. You can now sign in with your new password.",done:true};
  }catch{return {error:"We couldn't complete that request. Check your connection and try again."};}finally{locked.current=false;}},{});
  return <form action={action} className="grid gap-4" onReset={event=>event.preventDefault()} onSubmit={event=>{if(locked.current||pending)event.preventDefault();else locked.current=true;}}>
    {mode==="forgot"&&<label><span className="label">Email address</span><input className="input" type="email" name="email" autoComplete="email" required disabled={pending}/></label>}
    {mode==="verify"&&<label><span className="label">Email address</span><input className="input" type="email" name="email" defaultValue={email} autoComplete="email" required disabled={pending}/></label>}
    {mode==="reset"&&!state.done&&<><label><span className="label">New password</span><input className="input" type="password" name="password" minLength={8} maxLength={128} autoComplete="new-password" required disabled={pending}/></label><label><span className="label">Confirm new password</span><input className="input" type="password" name="confirmPassword" minLength={8} maxLength={128} autoComplete="new-password" required disabled={pending}/></label></>}
    {state.error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{state.error}</p>}{state.message&&<p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-900">{state.message}</p>}
    {!state.done&&<button className="btn btn-dark" disabled={pending}>{pending?"Please wait...":mode==="forgot"?"Send reset link":mode==="verify"?"Resend verification email":"Reset password"}</button>}
    {state.done&&mode==="reset"?<Link className="btn btn-dark w-full" href={loginHref}>Sign in</Link>:<Link className="text-sm font-bold text-[#245c47]" href={loginHref}>Back to sign in</Link>}
    {mode==="reset"&&state.error&&<Link className="text-sm font-bold text-[#245c47]" href={forgotHref}>Request a new reset link</Link>}
  </form>;
}